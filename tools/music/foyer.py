"""The card thief. Original stereo effects for the counter and film."""
import json
import re
import subprocess

import numpy as np
from scipy import signal

if __package__:
    from . import accents as a
else:
    import accents as a


class Counter(a.Station):
    def throat(self, t, d, g, p=0):
        # A fluttering valve drives the chest and nose. The air follows the
        # same uneven pulses through both halves of a single breath.
        u = a.times(d)
        v = u/d
        rate = np.interp(v, [0,.18,.51,.59,.81,1], [24,27,26,22,24,23])
        rate += np.interp(v, np.linspace(0,1,round(26*d)), self.rng.normal(0,.87,round(26*d)))
        phase = np.cumsum(rate)/a.SR
        valve = np.exp(-((phase % 1-.26)/.126)**2)
        pressure = np.interp(v, [0,.08,.35,.51,.56,.72,.9,1], [0,1,.93,.24,.28,.76,.61,0])
        for i, (f, width, amount) in enumerate([(119,67,.77), (229,96,.68), (505,183,.38),
                                                 (1024,450,.25), (1730,890,.115)]):
            hiss = self.rng.normal(size=len(u))
            y = a.band(valve + (.21+.068*i)*hiss*(.17+valve), f-width/2, f+width/2)
            self.lay(t, y/a.rms(y)*pressure, amount*g, p+self.rand(-.11,.11))
        self.bed(t,d,.14*g,p,118,410,[0,1,.46,.21,.36,.23,0])

    def cups(self, t, d, count, f, g, left, right, peel=False):
        # Each cup changes volume as it seals or lets go. Scatter small
        # high frequency snaps just behind the damped pressure wave.
        for k in range(count):
            u = (k+self.rand(0,.93))/count
            at = t+d*u**(.77 if peel else 1.28)
            pan = left+(right-left)*u+self.rand(-.1,.1)
            size = 2**self.rand(-.92,1.22)
            hz = f/size
            gain = g*self.rand(.42,1.2)*(.4+.6*np.sin(np.pi*u))
            v = a.times(.055*size)/size
            slope = 1.16-.83*np.exp(-v/.009) if peel else .63+1.09*np.exp(-v/.007)
            phase = a.TAU*hz*size*np.cumsum(slope)/a.SR
            pressure = np.sin(phase) + .31*np.sin(1.89*phase)
            self.lay(at,pressure*(1-np.exp(-v/.001))*np.exp(-v/.008),gain*1.67,pan)
            self.dust(at, .028*size, .27*gain, pan, .7*hz, min(13000,4*hz), .001)
            self.dust(at+.003, .012*size, .102*gain, pan, 2130, 9500)
            if k%4 == 0:
                self.ring(at+.008, hz*1.33, .046*size, .48*gain, pan, (1,2), -.47)

    def stretch(self,t,d,g,p):
        # Fibres gripping and slipping in bunches under increasing load.
        self.bed(t,d,.31*g,p,104,532,[0,.81,1,.56,.86,.31,0])
        for side in [-1,1]:
            at = 0
            while at < d:
                u = at/d
                gain = self.rand(.31,.96)*g*np.sin(np.pi*u)**.55
                hz = self.rand(156,223)*(1+.32*side+u)
                pan = p+.17*side
                self.ring(t+at,hz,.049,gain,pan,a.SKIN,.34)
                self.dust(t+at,.019,gain*.27,pan,512,4810)
                at += self.rand(.008,.033)*(1-.61*u)

    def card(self,t,g,p):
        self.ring(t,238,.095,g,p,(1,2.36,3.65,5.89),.67)
        self.dust(t,.033,g*.55,p,540,5650)
        self.dust(t+.009,.064,g*.31,p,1530,10790,.006)
        self.ring(t+.016,473,.058,g*.54,p,(1,1.79,3.21),.23)


def thief():
    m = Counter('purr',1.18)
    m.throat(0,1.06,1)
    m.tone(.018,.283,[259,380,426,303,238],.65,.08,.051,.185,(1,.29,.16,.068))
    m.print(.073,.078)

    m = Counter('part',.84)
    m.dust(0,.163,.29,0,330,1950,.028)
    m.stretch(.012,.234,.37,.04)
    m.bed(.093,.548,.4,0,82,361,[0,.3,.41,1,.56,.51,0])
    # The split opens in two directions, fine filaments before thicker folds.
    for side in [-1,1]:
        m.cups(.117,.308,12,1430,.44,0,.33*side,True)
        m.cups(.26,.385,10,526,.66,.16*side,.49*side,True)
    m.ring(.314,88,.34,.72,-.07,a.SKIN,.74)
    m.print(.084,.112)

    m = Counter('unfurl',1.06)
    m.bed(0,.93,.71,.05,58,177,[0,.63,.48,1,.63,.72,.58,.23,0])
    m.air(0,.865,.17,95,1110,.51,-.48,.43)
    for at, pan, f in [(0,.31,92),(.169,-.16,76),(.356,.14,67)]:
        m.ring(at,f,.486,.94,pan,a.SKIN,.81,.021)
        m.bed(at,.51,.28,pan,156,446,[0,1,.63,.71,.21,0])
        m.cups(at,.41,10,268,.57,pan,pan-.38,True)
        m.cups(at+.039,.334,9,837,.31,pan,pan-.29)
    m.print(.104,.136)

    m = Counter('snare',.66)
    m.card(.006,.64,-.11)
    m.ring(.012,94,.32,1.61,-.07,a.SKIN,1.05)
    m.air(0,.318,.17,210,2300,-.45,.36,.36)
    # Two passes of the same arm, then a soft last pad.
    m.cups(.009,.204,9,544,.772,-.46,.42)
    m.cups(.153,.182,9,419,.71,.43,-.28)
    m.stretch(.143,.206,.53,-.04)
    m.ring(.332,122,.217,1.03,-.11,a.SKIN,.84)
    m.dust(.336,.074,.28,-.11,389,1440)
    m.print(.096,.117)

    m = Counter('strain',.53)
    m.card(.001,.46,.07)
    m.stretch(0,.288,.56,-.09)
    m.tone(.046,.28,[116,143,137,191,163],.52,.04,.068,.092)
    m.cups(.04,.239,7,528,.46,.18,-.26)
    m.ring(.286,149,.136,1,-.19,a.SKIN,-.46)
    m.print(.077,.089)

    m = Counter('fold',.77)
    m.dust(0,.096,.37,-.25,180,1540,.008)
    m.cups(.003,.194,12,517,.75,-.46,.13,True)
    m.cups(.082,.256,11,278,.63,-.33,.32,True)
    m.air(.04,.411,.244,95,2340,-.5,.38,.33)
    m.ring(.272,79,.231,1.26,.26,a.SKIN,.58,.012)
    m.throat(.271,.395,.329,.29)
    m.bed(.305,.224,.152,.33,486,3520,[0,.42,.49,1,.28,0])
    m.print(.088,.133)


def counter():
    # Kinu flicks her visor across the card, then disengages the catch.
    m = Counter('guard',.61)
    m.tap(0,665,.49,.24)
    m.gear(.006,.207,.111,.135,-1)
    m.tone(.017,.145,[375,509,739,880],.183,.16,.042,.059)
    m.air(.076,.252,.171,230,3530,.33,-.18,.46)
    m.bolt(.185,251,.56,-.12)
    m.card(.218,.43,-.28)
    m.ring(.234,1760,.284,.165,-.35,a.GLASS)
    m.print(.087,.188)

    m = Counter('foil',.46)
    m.card(0,.55,-.13)
    m.air(0,.241,.119,287,3140,-.3,.29,.47)
    for k, hz in enumerate([1175,1760,2350,3540]):
        m.ring(.048+.029*k,hz,.278,.253/(1+.4*k),.18*k-.27,a.GLASS,0,.012)
    m.dust(.138,.067,.064,.24,2540,8930,.006)
    m.print(.049,.183)

    m = Counter('ticket',.28)
    m.dust(0,.075,.33,-.06,711,7310)
    m.tap(.003,486,.87,0)
    m.ring(.038,205,.114,1,.04,a.OAK,.42)
    m.dust(.038,.074,.49,.09,1056,7454)
    m.ring(.041,1397,.159,.37,.08,a.TIN)
    m.tap(.084,767,.34,-.07,.039)
    m.print(.064,.127)

    m = Counter('tick',.15)
    m.ring(0,479,.074,.97,0,a.OAK,.37)
    m.dust(.001,.035,.49,-.03,1060,8350)
    m.ring(.013,947,.068,.41,.05,a.TIN)
    m.print(.032,.114)


def master():
    thief()
    counter()
    names = 'purr part unfurl snare strain guard fold foil ticket tick'.split()
    return {key:a.bank.pop(key) for key in names}


def render(cues, seconds, rate=48000):
    """Stereo film stem, before limiting. Each cue is (time, key, gain, pan)."""
    bank = master()
    out = np.zeros((round(seconds*rate), 2))
    for at, key, gain, pan in cues:
        start = round(at*rate)
        assert 0 <= start < len(out) and -1 <= pan <= 1
        # Match the equal-power stereo input case of StereoPannerNode.
        y = bank[key].copy()
        far = int(pan < 0)
        angle = abs(pan)*np.pi/2
        y[:,1-far] += np.sin(angle)*y[:,far]
        y[:,far] *= np.cos(angle)
        if rate != a.SR:
            y = signal.resample_poly(y,rate,a.SR,axis=0)
        y = y[:len(out)-start]
        out[start:start+len(y)] += gain*y
    return out


def export():
    bank = master()
    table = (a.ROOT/'src/foyer/foley.js').read_text()
    cuts = {k:json.loads(v) for k,v in re.findall(r'^  (\w+): (\[[^\]]+\])',table,re.M)}
    assert cuts.keys() == bank.keys()
    pad = np.zeros((a.n(.1),2))
    parts = [pad]
    pos = len(pad)
    for name, x in bank.items():
        at,d,_ = cuts[name]
        assert a.n(at)==pos and a.n(d)==len(x),name
        parts.extend([x,pad])
        pos += len(x)+len(pad)
    path = a.ROOT/'public/audio/foyer.mp3'
    pcm = np.concatenate(parts).astype('<f4')
    subprocess.run([a.FF,'-v','error','-y','-f','f32le','-ar',str(a.SR),'-ac','2','-i','-',
                    '-c:a','libmp3lame','-b:a','256k','-compression_level','0',str(path)],
                   input=pcm.tobytes(),check=True)
    raw = subprocess.check_output([a.FF,'-v','error','-i',str(path),'-f','f32le','-'])
    decoded = np.frombuffer(raw,dtype='<f4').reshape(-1,2)
    assert len(decoded)==len(pcm) and np.isfinite(decoded).all()
    print(path.name,path.stat().st_size,'bytes',len(decoded)/a.SR,'seconds')
    for name,(at,d,_) in cuts.items():
        i,j = a.n(at),a.n(at)+a.n(d)
        x = decoded[i:j]
        start = np.flatnonzero(np.max(abs(x),axis=1)>.01)[0]/a.SR
        print(f'{name:8} onset {start*1e3:4.1f} ms | body {20*np.log10(a.body(x)):5.1f} dB | peak {20*np.log10(abs(x).max()):5.1f} dB')
        assert a.rms(decoded[i-a.n(.075):i-a.n(.025)]) < .0001
        assert np.corrcoef(bank[name].ravel(),x.ravel())[0,1]>.94
        assert start<.04 and .03<a.body(x)<.125 and abs(x).max()<.84
        assert .35<np.corrcoef(x.T)[0,1]<.9999


if __name__ == '__main__':
    export()
