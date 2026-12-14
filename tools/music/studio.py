"""The offline sample player, mixer, room simulator and mastering path.

Score note names use scientific notation, middle C = C4. All times in this module
are seconds. The composition layer handles meter and internal tempo changes.
"""
from collections import defaultdict
from functools import lru_cache
import math
import random
import re
import subprocess

import imageio_ffmpeg
import numpy as np
import soundfile as sf
from scipy import ndimage, signal
from library import ROOT, index, where

SR = 44100
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
OUT = ROOT/'public/audio'
OUT.mkdir(exist_ok=True, parents=True)

def frames(seconds):
    return round(seconds*SR)

def pitch(note):
    if not isinstance(note, str):
        return note
    i = 'C D EF G A B'.index(note[0]) + {'#':1,'b':-1,'':0}[note[1:-1]]
    return 12*(int(note[-1])+1)+i

def hz(note):
    return 440 * 2**((pitch(note)-69)/12)

def rms(x):
    return float(np.sqrt(np.mean(x*x)))

def filt(x, lo=None, hi=None, order=2):
    if lo:
        x = signal.sosfilt(signal.butter(order,lo,'high',fs=SR,output='sos'),x,axis=0)
    if hi:
        x = signal.sosfilt(signal.butter(order,hi,'low',fs=SR,output='sos'),x,axis=0)
    return x.astype(np.float32, copy=False)

def gain_curve(x, ts, gains):
    a = np.interp(np.arange(len(x)),np.asarray(ts)*SR,gains).astype(np.float32)
    return x*a.reshape((-1,)+(1,)*(x.ndim-1))

def shape(x, fade_in, fade_out):
    for y,t in [(x,fade_in),(x[::-1],fade_out)]:
        n = min(len(y),frames(t))
        if n:
            y[:n] *= (np.sin(np.linspace(0,np.pi/2,n))**2).reshape((-1,)+(1,)*(x.ndim-1))
    return x

def level(x, window=.06):
    n = min(len(x),frames(window))
    bins = x[:len(x)//n*n].reshape(len(x)//n,-1)
    return max(1e-6, float(np.max(np.mean(bins*bins,axis=1))**.5))

def speed(x, ratio, length):
    # Low-pass before large upward pitch shifts. Stereo channels share the clock.
    if ratio > 1.1:
        x = filt(x,hi=18900/ratio,order=5)
    n = min(frames(length),int((len(x)-1)/ratio))
    t = np.arange(n)*ratio
    pos = np.arange(math.ceil(t[-1])+1)
    return np.stack([np.interp(t,pos,y[:len(pos)]) for y in x.T],axis=1).astype(np.float32)

# Instrument-specific correction for library tuning, nominal velocity and seating.
PAN = {'violin':-.36, 'vshort':-.43, 'viola':.17, 'cello':.34, 'cshort':.36,
       'bpizz':.10, 'stacc':-.18, 'mute':.035, 'brass':.27, 'blast':.26,
       'trumpet':.17, 'flute':-.14, 'harp':-.44, 'bell':.36, 'glock':.48}
PAN.update(trem=-.46,vpizz=-.38,cpizz=.33,bassbow=.17,
           clarinet=-.12,oboe=.14,horn=-.25,hornstab=-.31)
ONE_SHOT = {'vpizz','cpizz','hornstab','glock','bell','harp','vshort','cshort','stacc','blast','bpizz'}
NOTES = defaultdict(list)
DRUM = {}
for section,row in index():
    path = where(row)
    name = path.stem
    if section == 'drum':
        DRUM[name] = path
        continue
    m = re.search(r'_([A-G]#?\d)',name)
    root = pitch(m[1]) + (0 if section=='harp' else 12)
    match = re.search(r'_v(\d)',name)
    velocity = int(match[1]) if match else 1
    NOTES[section].append((root,velocity,path))
# Retain the original forte library layer for legacy mezzo-forte cello cues.
NOTES['cello'].sort(key=lambda r:-r[1])

@lru_cache(250)
def load(path,section):
    x,rate = sf.read(path, frames=10*SR, always_2d=True, dtype='float32')
    if rate != SR:
        g=math.gcd(rate,SR)
        x=signal.resample_poly(x,SR//g,rate//g,axis=0)
    if x.shape[1] == 1:
        x = x.repeat(2,axis=1)
    x = filt(x,lo=25 if section in ('drum','bpizz') else 40)
    # Remove pre-attack silence, keeping finger/bow noise. Estimate timing by
    # the arrival of body resonance, so attacks don't drift across the beat.
    n = SR//200
    levels = np.mean(x[:len(x)//n*n].reshape(len(x)//n,-1)**2,axis=1)**.5
    levels /= levels.max()
    trim = 0
    if section=='drum':
        trim = max(0,np.argmax(levels>.075)-1)
    else:
        trim = max(0,np.argmax(levels>.065)-3)
        if section not in ONE_SHOT:
            trim = max(trim,min(90,np.argmax(levels>.26))-24)
    x = x[trim*n:]
    arrival = max(0,np.argmax(levels[trim:]>.38))*.005
    if section in ONE_SHOT:
        arrival = min(.09,arrival)*.81
    else:
        arrival = min(.12,arrival)*.78
    if section not in ONE_SHOT and section!='drum':
        # Preserve natural timbre and dynamics, but compensate excessive swells.
        local = levels[trim:]
        env = ndimage.gaussian_filter1d(local,sigma=32)
        x = gain_curve(x,np.arange(len(env))*.005,1/(.24+env)**.76)
    if section == 'mute':
        x=filt(x,hi=4700)
    x /= level(x,.045 if section in ONE_SHOT or section=='drum' else .28)
    return x,arrival

@lru_cache(8)
def room(rt,seed):
    rnd = np.random.default_rng(seed)
    t = np.arange(frames(rt))/SR
    ir = []
    for _ in range(2):
        early = np.zeros_like(t)
        for dt in (.015,.026,.037,.051,.066,.081,.097):
            early[frames(dt+rnd.uniform(-.004,.004))] = rnd.choice([-1,1])*.18
        h = rnd.normal(size=t.size) * np.exp(-6.9*t/rt)
        h *= np.clip((t-.027)/.035,0,1)
        late = filt(h,lo=95,hi=7200) + filt(h,lo=125,hi=1650)*np.minimum(1,t*1.7)
        ir.append(early + late*(1/np.linalg.norm(h)))
    return np.array(ir,dtype=np.float32).T

def reverb(x,rt=3.45,width=.75):
    mono = np.mean(x,axis=1)
    stereo = (x-mono[:,None])*width + mono[:,None]
    ir = room(rt,65)
    return signal.oaconvolve(stereo,ir,axes=0)[:len(x)]

class Mix:
    def __init__(self,length,seed=1,loop=False):
        self.length = length
        self.span = frames(length)
        self.loop = loop
        self.pad_frames = frames(5) if loop else 0
        n = self.span + (frames(15) if loop else 0)
        self.track = np.zeros((n,2),np.float32)
        self.send = np.zeros_like(self.track)
        self.rnd = random.Random(seed)
        self.noise = np.random.default_rng(seed)
        self.count = defaultdict(int)

    def put(self,t,x,gain=1,pan=0,send=.5):
        if t >= self.length and not self.loop:
            return
        start = self.pad_frames+frames(t)
        if start<0:
            x=x[-start:]
            start=0
        x=x[:len(self.track)-start]
        if not len(x):
            return
        if x.ndim==1:
            x = x[:,None]
        pair = np.sqrt(np.maximum(0,[1.-pan,1.+pan])).astype('f')*gain
        out = x*pair
        self.track[start:start+len(out)] += out
        if send:
            self.send[start:start+len(out)] += out*send

    def tone(self,i,t,n,dur,gain,pan=None,wet=.55,*,v=2,attack=None,release=None,
             swell=0,delay=0,tune=0,tight=False):
        if gain<=0 or n is None:
            return
        n = pitch(n)
        rows = NOTES[i]
        target = min(rows,key=lambda r: abs(r[0]-n)+abs(r[1]-v)*.76)
        names = [path for root,vel,path in rows if (root,vel)==target[:2]]
        path = names[self.count[i,n]%len(names)]
        self.count[i,n]+=1
        x,lead = load(path,i)
        one = i in ONE_SHOT
        if not tight:
            # Small changes of hand position between repeated notes.
            tune += self.rnd.uniform(-2.8,2.8) if not one else self.rnd.uniform(-4.7,4.7)
            delay += self.rnd.uniform(-.013,.012)
            gain *= self.rnd.uniform(.94,1.05)
        tune += {'harp':7,'glock':-6}.get(i,0)
        # Measured average pitch deviations of specific instruments in cents.
        tune += {'bpizz':{30:9,36:24,42:14,44:32,45:-34,59:10},
                 'stacc':{53:23}, 'violin':{62:-9}}.get(i,{}).get(target[0],0)
        step = 2**((n-target[0]+tune/100)/12)
        if pan is None:
            pan = PAN[i]+self.rnd.uniform(-.05,.05)
        lag = lead/step
        if attack is None:
            attack = .001 if one else min(.085,max(.024,dur*.12))
        if release is None:
            release = min(.29,max(.11,dur*.22))
        length = lag + dur + (0 if one else release*.72)
        if not one and lag>.08 and dur<.46:
            x=x[frames((lag-.058)*step):]
            lag=.058
        if i in ('violin','viola','cello') and dur<.8:
            # Slurred notes start on a bow already in motion.
            x=x[frames(self.rnd.uniform(.62,1.87)):]
        y = speed(x,step,length)
        if swell:
            secs = len(y)/SR
            y = gain_curve(y,[0,.2*secs,.65*secs,secs],[1-swell,1-.72*swell,1,1-.15*swell])
        shape(y,attack,release)
        self.put(t+delay-lag,y,gain,pan,wet)

    def hit(self,name,t,gain=1,pan=0,wet=.55,rate=1,dur=3,*,start=0,attack=.001,
            release=None,reverse=False,lo=None,hi=None):
        if gain<=0:
            return
        if name in DRUM:
            path = DRUM[name]
        else:
            pool = [p for k,p in DRUM.items() if k.startswith(name)]
            if not pool:
                raise KeyError(name)
            path = pool[self.count[name]%len(pool)]
            self.count[name]+=1
        x,_ = load(path,'drum')
        x = speed(x[frames(start):],rate,dur)
        if reverse:
            x=x[::-1]
        if lo or hi:
            x = filt(x,lo,hi)
        shape(x,attack,release if release is not None else min(.8,len(x)/SR*.47))
        self.put(t,x,gain,pan,wet)

    def whoosh(self,t,dur,gain,low=120,high=1750,pan=0,*,at=.65,wet=.5):
        # Pitch falls away after a rush of air, as an object passes the listener.
        n=frames(dur)
        pos=np.linspace(0,1,n)
        body=np.interp(pos,[0,at*.7,at,at+(1-at)*.35,1],[0,.25,1,.58,0])**1.6
        cloud=np.zeros((n,2),dtype=np.float32)
        for i in range(5):
            center=low*(high/low)**(i/4)
            y=filt(self.noise.standard_normal((n,2)),lo=center*.59,hi=center*1.67)
            band_freq=np.interp(pos,[0,at*.84,at,1],[.15,.88,1,-.25])
            size=np.exp(-((band_freq-i/4)*2.7)**2)
            cloud+=y/(rms(y)+1e-5)*size[:,None]
        cloud*=np.sqrt(np.stack([np.linspace(1.6,.4,n),np.linspace(.4,1.6,n)],axis=1))
        self.put(t,cloud*body[:,None],gain*.69,pan,wet)

    def boom(self,t,gain,dur=1.5,n='D1',drop=1.25,pan=0):
        s=np.arange(frames(dur))/SR
        f=hz(n)
        phase=np.pi*2*f*(s+drop*.047*(1-np.exp(-s/.047)))
        core=np.sin(phase)+.28*np.sin(phase*2.006+.24)+.13*np.sin(phase*2.996+.6)
        x=np.tanh(1.23*core)*np.exp(-4.3*s/dur)*(1-np.exp(-s/.006))
        self.put(t,shape(x,0,.04),gain,pan,.05)

    def finish(self,wet=.55,rt=3.4):
        y = self.track + reverb(self.send,rt)*wet
        y = filt(y,lo=26,hi=17500)
        if self.loop:
            a,b=self.pad_frames,self.pad_frames+self.span
            tail=y[b:]
            x=y[a:b].copy()
            x[:len(tail)] += tail
            x[-a:] += y[:a]
            return x
        return y

def lufs(x):
    run = subprocess.run([FFMPEG,'-v','info','-nostats','-f','f32le','-ar',str(SR),'-ac','2',
        '-i','pipe:0','-af','ebur128=peak=true:framelog=verbose','-f','null','-'],
        input=x.astype('<f4').tobytes(),capture_output=True,check=True)
    out = run.stderr.decode()
    return tuple(float(re.findall(label+r':\s*([-0-9.]+)',out)[-1]) for label in ('I','LRA','Peak'))

def master(y,target,loop=False,rides=None):
    # Centre the subs, keep the bass drum from masking fundamental pitches.
    side = (y[:,0]-y[:,1])*.5
    sub = signal.sosfiltfilt(signal.butter(2,140,'low',fs=SR,output='sos'),side)
    y[:,0]-=sub*.88
    y[:,1]+=sub*.88
    y[:,0]+=side*.132
    y[:,1]-=side*.132
    for band,db,kind in [(108,-1.4,'low'),([260,630],-1.3,'bandpass'),(2650,1.28,'high')]:
        eq=signal.butter(2,band,kind,fs=SR,output='sos')
        y+=signal.sosfiltfilt(eq,y,axis=0)*(10**(db/20)-1)
    # Wide-band, stereo-linked compression. Symmetric filters across loop edges.
    n=SR//100
    q=np.pad(y,((0,(-len(y))%n),(0,0)),mode='wrap' if loop else 'edge')
    env=np.sqrt(np.mean(q.reshape(len(q)//n,-1)**2,axis=1))
    mode='wrap' if loop else 'nearest'
    avg=ndimage.gaussian_filter1d(env,11,mode=mode)
    strength=(np.percentile(avg,42)/np.maximum(avg,1e-5))**.38
    strength=np.minimum(1.4,strength)
    y=gain_curve(y,np.arange(len(avg))*n/SR,strength)
    # Long phrase rides after compression, before true-peak management.
    if rides:
        y=gain_curve(y,[t for t,g in rides],[10**(g/20) for t,g in rides])
    y/=rms(y)*7
    i,_,_=lufs(y)
    y*=10**((target-i)/20)
    # Look-ahead reduction for very short drum transients. Preserve stereo image.
    peak=np.max(np.abs(y),axis=1)
    peak=ndimage.maximum_filter1d(peak,frames(.038),mode=mode)
    lim=ndimage.gaussian_filter1d(np.minimum(1,.779/np.maximum(peak[::32],.001)),12,mode=mode)
    y=gain_curve(y,np.arange(len(lim))*32/SR,lim)
    y=np.clip(y,-.83,.83)
    if loop:
        # Tiny safety ramps also keep non-gapless MP3 decoders click-free.
        shape(y,.002,.002)
    return y

def encode(y,name,rate='256k',hz=44100):
    dest=OUT/(name+'.mp3')
    args=[FFMPEG,'-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','pipe:0',
         '-map_metadata','-1','-ar',str(hz),'-c:a','libmp3lame','-b:a',rate,'-compression_level','0',str(dest)]
    subprocess.run(args,input=y.astype('<f4').tobytes(),check=True)
    print(dest.name, dest.stat().st_size, 'bytes')

