"""48 kHz stereo cue assembly shared by the landscape and portrait edits."""
from pathlib import Path
import re
import subprocess
from collections import defaultdict
import numpy as np
import soundfile as sf
from scipy import signal
import imageio_ffmpeg

BASE=Path(__file__).resolve().parents[2]
HZ=48000
FF=imageio_ffmpeg.get_ffmpeg_exe()
db=lambda a: 10.**(a/20.)
at=lambda t: round(t*HZ)
def meter(x):
    run=subprocess.run([FF,'-v','info','-nostats','-f','f32le','-ar',str(HZ),'-ac','2','-i','pipe:0','-af','ebur128=peak=true:framelog=verbose','-f','null','-'],input=x.astype('<f4').tobytes(),capture_output=True,check=True)
    out=run.stderr.decode()
    return tuple(float(re.findall(label+r':\s*([-0-9.]+)',out)[-1]) for label in ('I','LRA','Peak'))
def decode(source):
    out=subprocess.check_output([FF,'-v','error','-i',str(source),'-f','f32le','-ar',str(HZ),'-ac','2','pipe:1'])
    return np.frombuffer(out,dtype='<f4').reshape(-1,2)
def smooth(t):
    x=np.clip(t,0.,1.)
    return (3.-2.*x)*x*x
def stereo(bus,t,clip,db_level,pan=0.):
    i=at(t);last=min(i+len(clip),len(bus));n=last-i
    if n<=0:return
    pan=np.asarray(pan)
    if pan.ndim:pan=pan[:n]
    angle=(1+np.clip(pan,-.98,.98))*np.pi/4
    gain=np.sqrt(2)*np.stack([np.cos(angle),np.sin(angle)],axis=-1)*db(db_level)
    bus[i:last]+=clip[:n]*gain
def foley(notes,cfg,seconds):
    sounds=decode(BASE/'public/audio/sfx.mp3')
    accents,rate=sf.read(str(BASE/'film/accents.wav'),dtype='float32')
    assert rate==HZ and len(accents)==at(max(a+b for a,b in cfg['ACCENTS'].values())+.14) and abs(len(sounds)/HZ-78.041)<.01
    index={**cfg['SFX'],**cfg['ACCENTS']}
    tally=defaultdict(int)
    fx=np.zeros((at(seconds),2),dtype='f')
    decay=0.;last=0
    for e in sorted(notes,key=lambda e:e['t']):
        t=e['t'];name=e['name']
        a,b=index[name];accent=name in cfg['ACCENTS']
        pcm=accents if accent else sounds
        clip=pcm[at(a):at(a+b)].copy()
        assert abs(len(clip)-at(b))<3
        speed=e['rate']
        # The last exchange opens out into a slower beat before the brass coda.
        if 79.5<=t<82.9 and name in ('heavy','heavy2','rush','rush2','shield','glass','major','hit2','death'):speed*=.845
        if 26.85<=t<30.1 and name in ('gold','triple'):speed*=.93
        if abs(speed-1)>.005:clip=signal.resample_poly(clip,100,round(speed*100),axis=0)
        interval=max(0,t-last)
        decay*=np.exp(-interval/.092)
        strength=e.get('vol',1)
        level=20*np.log10(max(.035,strength))-.6-10*np.log10(1+.46*decay)
        level+=e.get('trim',0)
        if accent:level+=1.7
        if name in ('buy','coin','buff','deal','hover','open','click'):level-=1.8
        if name in ('light','light2','hit','hit2','hit3','heavy','heavy2','major','shield','rebirth'):level+=1.35
        if name=='cat':level+=.85
        if name=='watch':level+=1
        # Narrow the pan for the accelerating whip pans.
        pos=e.get('pan',0.)*(.56 if t>=31.5 else .76)
        if name in ('train','whale','fox','eclipse','orbit','lion') and 60<=t<64:
            # Slide from one live model to the next. Cross-dissolve the room tone
            # underneath the pan instead of letting all six long tails overlap.
            n=at((1.34 if t<62 else .79)+(t>63.4)*.35)
            clip=clip[:n];level-=2.5
            pos=np.linspace(.56,-.31,len(clip))
            clip*=smooth((np.arange(len(clip))[::-1])/at(.32))[:,None]
        if t>91.6 and name in ('portal','wings','rail','hover'):level-=3.1
        if name=='cat' and t>91:level-=2
        if name in ('thud','heavy','heavy2','hero') and t>=64:level+=.63
        if name=='glass':level+=1.55
        u=np.arange(len(clip))/HZ
        clip*=np.minimum(smooth(u/.0015),smooth((u[-1]-u)/.04))[:,None]
        stereo(fx,t,clip,level,pos)
        decay+=strength;last=t;tally[name]+=1
    print('Foley',sum(tally.values()),'events',len(tally),'timbres')
    return fx
def air(bus,t,length,gain,direction):
    tt=np.arange(at(length))/HZ
    env=smooth(tt/(length*.60))*smooth((length-tt)/(length*.49))
    rnd=np.random.default_rng(int(128+t*1000))
    x=rnd.normal(size=(len(tt),2))
    mid=np.mean(x,axis=1)
    x=.4*x+.75*mid[:,None]
    lo=signal.sosfilt(signal.butter(3,[76,670],fs=HZ,output='sos',btype='band'),x,axis=0)
    hi=signal.sosfilt(signal.butter(3,[825,5900],fs=HZ,output='sos',btype='band'),x,axis=0)
    y=(lo+hi*(.12+.18*env[:,None]))*env[:,None]
    stereo(bus,t,y/np.std(y),gain,direction*.75*(tt/(length*.5)-1))
def thump(bus,t,gain,base=43):
    tt=np.arange(at(.83))/HZ
    f=base*tt+2.35*(1-np.exp(-tt*29))
    env=np.exp(-tt*6)*smooth(tt/.007)*smooth((.83-tt)/.17)
    x=env*(np.sin(2*np.pi*f)+.28*np.sin(2*np.pi*2*f-.6))
    stereo(bus,t,np.stack([x,x],axis=1),gain,0)
def room(bus):
    # A few reflected taps inside the station give the wings, receiver and
    # broken glass a shared acoustic. Keep the body of every impact centered.
    output=np.zeros_like(bus)
    taps=[(.046,.11,-.15),(.087,.087,.21),(.126,.07,-.11),(.243,.05,.31),(.391,.032,-.28)]
    filtered=signal.sosfilt(signal.butter(2,[256,4200],fs=HZ,btype='band',output='sos'),bus,axis=0).astype('f')
    for d,level,cross in taps:
        n=at(d)
        tail=filtered[:-n,::-1]
        output[n:]+=tail*np.array([level*(1+cross),level*(1-cross)],dtype='f')
    bus+=output

