"""Performance tools for the Station 79 sessions.

The conductor's ruler is in bars. A 6/8 score divides a bar into twelve
sixteenths. A 4/4 score divides it into sixteen. Offsets and rests in written
parts are ruler divisions. Delays for individual players are in seconds.
"""
from band import Band, reed, velvet, seconds, norm, TAU
from studio import (SR, ROOT, ONE_SHOT, frames, hz, pitch, shape, gain_curve,
                    filt, lufs, master, encode, load)
from functools import lru_cache
import numpy as np
import soundfile as sf
from scipy import signal


@lru_cache(108)
def felt(note, forte):
    """Soft-pedal upright, heard from the bench.

    Each stretched partial splits into the hammer's strong, fast vertical
    decay and the slower coupled string modes. Phase offsets vary with
    bridge position and frequency. A filtered mechanical knock and a brief
    band of hammer noise are generated independently for each key.
    """
    rng = np.random.default_rng(7900+note)
    f = hz(note)
    t = seconds(min(5.8, 3.25+560/f))
    wave = np.zeros((len(t),2))
    stiffness = .000091 + .000132*(f/440)**1.4 + .00008*(90/f)**2
    width = rng.uniform(.00072,.00146)
    for i in range(1, min(18, int(11800/f)+1)):
        fi = f*i*np.sqrt(1 + (i*i-1)*stiffness)
        strike = np.sin(np.pi*i/7.38)/.41
        # Pedal felt rolls away the higher modes on the soft layer.
        power = strike*i**(-1.14 if forte else -1.38)*np.exp(-fi/(5800 if forte else 3400))
        if f<138 and i==1:
            power *= .69
        z = TAU*fi*t+rng.uniform(-.54,.54)
        damping = .31+.00054*fi+.18*(i-1)
        x = power*np.sin(z)*np.exp(-t*damping*1.43)
        tail = power*np.exp(-t*damping*.68)
        for ch,detune in enumerate((-width,.83*width)):
            y = np.sin(z*(1+detune)+.14*ch)+.28*np.sin(z*(1-.57*detune)+.87)
            wave[:,ch] += x + .46*y*tail
    u = seconds(.193)
    felt_noise = filt(rng.normal(size=(len(u),2)),183,2190 if forte else 1240)
    key = np.sin(TAU*(117+note*.87)*u)*np.exp(-u*38)
    hammer = felt_noise*np.exp(-u[:,None]*138)*1.29+.12*key[:,None]
    wave[:len(u)] += hammer
    # The bridge excites the cabinet most strongly during the first 70 ms.
    soundboard = filt(wave,183,721)*.218
    return norm(shape(filt(wave+soundboard,35,8700),.0028,.33))


def notes(text):
    return [pitch(n) for n in text.split()]


# Fundamental, left hand pick-up, open fifths, upper three lines.
# Individual charts can invert and omit voices without rebuilding a chord.
VOICINGS = {name:notes(s) for name,s in {
    'D':'D2 A2 D3 F#3 A3 E4',
    'D9':'D2 A2 F#3 A3 C#4 E4',
    'DF':'F#2 A2 D3 A3 D4 E4',
    'DA':'A1 A2 D3 F#3 A3 E4',
    'DC':'C2 A2 D3 F#3 A3 D4',
    'Ds':'D2 A2 E3 A3 D4 G4',
    'G':'G2 D3 G3 B3 D4 A4',
    'G9':'G2 D3 F#3 B3 D4 A4',
    'GB':'B1 D3 G3 A3 B3 D4',
    'GD':'D2 G2 D3 G3 B3 F#4',
    'A':'A1 E2 A2 E3 C#4 F#4',
    'A9':'A1 E2 B2 G3 C#4 E4',
    'As':'A1 E2 B2 G3 B3 D4',
    'AC':'C#2 A2 E3 A3 C#4 E4',
    'AE':'E2 A2 C#3 G3 B3 E4',
    'b':'B1 F#2 B2 F#3 D4 A4',
    'b9':'B1 F#2 D3 A3 C#4 F#4',
    'bA':'A1 F#2 B2 F#3 D4 A4',
    'bF':'F#2 B2 D3 A3 B3 F#4',
    'F#':'F#2 C#3 F#3 A#3 C#4 E4',
    'Fs':'F#2 C#3 E3 G3 B3 F#4',
    'f':'F#2 C#3 E3 A3 C#4 F#4',
    'e':'E2 B2 E3 G3 B3 F#4',
    'e7':'E2 B2 D3 G3 B3 E4',
    'E':'E2 B2 D3 G#3 B3 F#4',
    'C':'C2 G2 E3 G3 B3 D4',
    'CG':'G2 C3 E3 G3 B3 D4',
    'a':'A1 E2 A2 G3 C4 E4',
    'aC':'C2 E2 A2 G3 C4 E4',
    'Bb':'Bb1 F2 D3 A3 C4 F4',
    'F':'F2 C3 E3 A3 C4 G4',
    'FA':'A1 F2 C3 A3 C4 E4',
    'g':'G2 D3 F3 Bb3 D4 A4',
    'gm':'G2 D3 G3 Bb3 D4 E4',
    'gd':'D2 G2 D3 G3 Bb3 E4',
    'd':'D2 A2 D3 F3 A3 E4',
    'd7':'D2 A2 F3 A3 C4 E4',
    'dC':'C2 A2 D3 F3 A3 E4',
    'dA':'A1 D2 A2 F3 C4 E4',
    'Eb':'Eb2 Bb2 G3 Bb3 D4 F4',
    'x':'A1 E2 A2 G3 C#4 Bb4',
    'X':'A1 E2 A2 G3 C#4 F4',
}.items()}


class Session(Band):
    def __init__(self, chart, bpm, seed, loop, meter=16, rubato=None):
        # bpm is the quarter note in 4/4 and the dotted quarter in 6/8.
        self.chords = chart.split()
        self.meter = meter
        super().__init__(len(self.chords), bpm*(2 if meter==12 else 1), seed, loop)
        self.unit = self.length/self.bars/meter
        self.barline = np.linspace(0,self.length,self.bars+1)
        if rubato:
            for i,v in rubato.items():
                self.barline[i] += v
        assert self.barline[0]==0 and self.barline[-1]==self.length
        assert np.min(np.diff(self.barline))>1.44
        self.voices = [VOICINGS[k] for k in self.chords]

    def at(self, b, step=0):
        pos = b+step/self.meter
        if pos<0 or pos>self.bars:
            return pos*self.meter*self.unit
        return float(np.interp(pos,np.arange(self.bars+1),self.barline))

    def play(self, i, b, step, n, d, g, pan=None, *, v=1, wet=.65, spread=0, swell=0,
             attack=None, release=None):
        if g<=0:
            return
        n = pitch(n)
        t = self.at(b, step)
        dur = self.at(b,step+d)-t
        t += spread + self.rnd.uniform(-.007,.008)
        if i in ('piano','box','sub','keys','pad'):
            g *= self.rnd.uniform(.925,1.06)
            if pan is None:
                pan = np.clip((n-60)*.014,-.44,.46)
            if i=='piano':
                x = felt(n,v>=2)
                rel = .19 if d<=3 else .42
                y = x[:frames(dur+rel)].copy()
                self.put(t,shape(y,0,rel),g,pan,wet)
            elif i=='box':
                self.tone('glock',t,n+12,dur,g*.31,pan,.91,tight=True)
                y = felt(n,False)[:frames(dur+.37)].copy()
                self.put(t+.008,shape(y,0,.37),g*.76,pan,.81)
                self.put(t+.36,y,g*.093,-pan,.93)
            elif i=='sub':
                u = seconds(dur+.093)
                phase = TAU*hz(n)*(u+.0026*(1-np.exp(-u/.029)))
                wave = np.sin(phase)+.28*np.sin(2*phase)+.11*np.sin(3*phase+.33)
                wave = np.tanh(wave*1.26)*np.exp(-u*.32)
                self.put(t,shape(wave,attack or .017,.114),g,0,.046)
            elif i=='keys':
                x=reed(n,v*.47)[:frames(dur+.14)].copy()
                self.put(t,shape(x,0,.14),g,pan,.46)
            else:
                x=velvet(n)[:frames(dur+.68)].copy()
                self.put(t-.12,shape(x,0,.67),g,pan,.82)
            return
        # Cross the bow at phrase boundaries. Notes within the phrase
        # connect with short overlaps, preserving the recorded attack.
        if i not in ONE_SHOT:
            if not attack:
                attack = min(.091,dur*.094) if i in ('violin','viola','cello','horn') else .024
            if not release:
                release = min(.246,dur*.21)
        if i=='oboe':
            g *= .79  # Close reed mic peaks through the violins around 2 kHz.
        self.tone(i,t,n,dur,g,pan,wet,v=v,swell=swell,attack=attack,release=release)

    def phrase(self,b,i,part,g,pan=None,transpose=0,v=1):
        """Entries are note:length in sixteenths, with - for a rest.

        A final ! leans into a note, a comma lifts it and a dot shortens it.
        Assert total length to catch changes to a written bar or pickup.
        """
        for offset,line in enumerate(part.split('|')):
            step = 0
            for item in line.split():
                mark = item[-1]
                n,d = item.rstrip('!,.').split(':')
                d = float(d)
                if n!='-':
                    accent = 1.15 if mark=='!' else .76 if mark==',' else 1
                    curve = 1+.049*np.sin(np.pi*step/self.meter)
                    gate = .55 if mark=='.' else .91 if mark==',' else 1.01
                    volume = g if np.isscalar(g) else g[offset]
                    self.play(i,b+offset,step,pitch(n)+transpose,d*gate,
                              volume*accent*curve,pan,v=v,swell=.16 if d>=5 else 0)
                step += d
            assert step==self.meter,(b+offset,line,step)

    def chord(self,i,b,step,d,g,parts=(2,3,4,5),roll=.017,**kwargs):
        for j,k in enumerate(parts):
            n = self.voices[b][k]
            self.play(i,b,step,n,d,g*(1.08 if j==0 else .91),spread=j*roll,**kwargs)

    def sustain(self,b,inst,parts,g,v=1,attack=.184,swell=.38):
        # Choose the nearest inversion for each desk. Carry common tones
        # across the barline and re-bow long notes at the two-bar boundary.
        volumes = list(g)
        for (voice,lo,hi,pan),k in zip(inst,parts,strict=True):
            line = []
            prev = None
            for index in range(len(volumes)):
                n = self.voices[b+index][k]
                options = [z for z in range(n-36,n+37,12) if lo<=z<=hi]
                close = prev if prev else (lo+hi)/2
                prev = min(options,key=lambda z: abs(z-close)+.21*abs(z-.5*(hi+lo)))
                line.append(prev)
            j = 0
            while j<len(volumes):
                tie = (j+1<len(volumes) and line[j]==line[j+1] and
                       min(volumes[j:j+2])>0 and abs(volumes[j]-volumes[j+1])<.036)
                bars = 2 if tie else 1
                self.play(voice,b+j,0,line[j],self.meter*bars,volumes[j],pan,v=v,
                          wet=.77,attack=attack,release=.31,swell=swell)
                j += bars

    def rise(self,b,span,g):
        t=self.at(b)
        self.whoosh(t-span,span+.28,g*.64,94,5620,-.14,at=span/(span+.28))
        self.hit('susCymb1-hit_mp',t-span,g,-.49,.86,.84,span,reverse=True,release=.037)
        self.hit('gongscrape_pp',t-span,g*.38,.39,.77,.81,span,reverse=True,release=.07)

    def crash(self,b,step,g):
        t = self.at(b,step)
        self.hit('cymbal-crash1_mp',t,g,-.51,.8,.96,2.82)
        self.hit('susCymb1-hit_mp',t+.012,g*.72,.53,.71,1.17,2.38)

    def print_score(self,name,rides,wet=.64,rt=3.71,target=-17.5):
        # Millisecond loop ramps protect decoders which skip MP3 gapless
        # metadata. The reverberation itself wraps over the loop.
        y = self.finish(wet,rt)
        if name in ('story','dawn'):
            # Narrow the distant hall return for headphone and mono playback.
            y = y*.852 + y[:,::-1]*.148
            air = signal.butter(2,5730,'high',fs=SR,output='sos')
            y += signal.sosfiltfilt(air,y,axis=0)*.33
        y = np.tanh(y*.186)/.186
        if not self.loop:
            shape(y,.003,1.53)
        y = master(y,target,self.loop,rides)
        if name=='film':
            print48 = signal.resample_poly(y,160,147,axis=0)
            assert print48.shape==(96*48000,2)
            # Keep one second of sample-accurate silence before the logo.
            print48[83*48000:84*48000]=0
            shape(print48[84*48000:],.0018,0)
            dest=ROOT/'film/midnight-score.wav'
            dest.parent.mkdir(exist_ok=True,parents=True)
            sf.write(dest,print48,48000,subtype='PCM_24')
        else:
            encode(y,name,'224k' if name=='story' else '256k')
        print(name,len(y)/SR,'seconds. I %.1f LUFS, LRA %.1f LU, peak %.1f dBTP'%lufs(y))
        load.cache_clear()
        felt.cache_clear()
        return y


# Desks are given lower and upper bounds and seating, audience perspective.
BASS = ('bassbow',28,42,.1)
CELLO = ('cello',41,57,.37)
VIOLA = ('viola',55,70,.19)
SECOND = ('violin',57,74,-.25)
FIRST = ('violin',65,81,-.52)
HORN = ('horn',44,62,-.34)
HIGH_HORN = ('horn',54,70,-.17)
