"""Midnight Tavern. Procedural close foley for printed abilities and the foyer.

Independent of the instrument cache. All timings, including the film edit,
are relative to the first decoded sample.
"""
from pathlib import Path
import json
import re
import subprocess

import imageio_ffmpeg
import numpy as np
import soundfile as sf
from scipy import signal

ROOT = Path(__file__).resolve().parents[2]
FF = imageio_ffmpeg.get_ffmpeg_exe()
SR = 44100
TAU = np.pi * 2
bank = {}


def n(t):
    return round(SR*t)


def times(d):
    return np.arange(n(d))/SR


def rms(x):
    return np.mean(x*x)**.5


def band(x, low, high):
    sos = signal.butter(2, [low, high], btype='band', fs=SR, output='sos')
    return signal.sosfilt(sos, x, axis=0)


def body(x):
    # Same 42 ms reference window as the main game's effects bank.
    w = n(.042)
    return np.max(np.mean(x[:len(x)//w*w].reshape(-1, 2*w)**2, axis=1))**.5


# Inharmonic modes, followed by the relative damping time of each material.
OAK = (1, 1.59, 2.71, 4.17, 5.93, 8.9)
TIN = (1, 1.027, 1.64, 2.76, 4.29, 6.15, 8.52)
GLASS = (1, 1.004, 2.692, 4.98, 7.93)
SKIN = (1, 1.51, 2.03, 2.35, 2.68, 3.45)


class Close:
    def __init__(self, name, d):
        self.name = name
        self.x = np.zeros((n(d), 2))
        self.rng = np.random.default_rng(int.from_bytes(name.encode(), 'little'))
        self.rand = self.rng.uniform

    def lay(self, t, y, g, p):
        a = n(t)
        y = y[:len(self.x)-a]
        pan = np.broadcast_to(p, len(y))
        self.x[a:a+len(y)] += (g*y)[:, None]*np.sqrt(np.stack((1-pan, 1+pan), axis=1))

    def dust(self, t, d, g, p, lo, hi, rise=.0006, fall=5):
        u = times(d)
        y = band(self.rng.normal(size=len(u)), lo, hi)
        env = np.minimum(1, u/rise)*np.exp(-fall*np.maximum(0, u-rise)/d)
        self.lay(t, y/rms(y)*env*np.minimum(1, (d-u)/.003), g, p)

    def ring(self, t, f, d, g, p=0, modes=OAK, bend=0, rise=.0005):
        u = times(d)
        phase = TAU*f*(u+.015*bend*(1-np.exp(-u/.015)))
        y = np.zeros_like(u)
        for i, ratio in enumerate(modes):
            if ratio*f*(1+max(bend, 0)) > 17000:
                continue
            amp = self.rand(.83, 1.17)/(1+.54*i)
            y += amp*np.sin(phase*ratio+self.rand(-.7,.7))*np.exp(-(5+i*1.35)*u/d)
        self.lay(t, y*np.minimum(1, u/rise)*np.minimum(1, (d-u)/.006), g, p)

    def tap(self, t, f, g, p=0, d=.108):
        self.ring(t, f, d, g, p, OAK, .12)
        self.dust(t, .028, g*.47, p, f*.7, min(12500, f*10))

    def air(self, t, d, g, lo, hi, left, right, crest):
        u = times(d)/d
        pan = np.interp(u, [0, crest, 1], [left, .5*(left+right), right])
        env = np.interp(u, [0, crest, 1], [0, 1, 0])**1.65
        # The air brightens on approach and darkens more gradually as it leaves.
        pos = np.interp(u, [0, crest, 1], [.35, 1, 0])
        for i, f in enumerate(np.geomspace(lo, hi, 6)):
            y = band(self.rng.standard_normal(len(u)), f*.59, f*1.55)
            self.lay(t, env*y/rms(y)*np.exp(-((pos-i/5)*2.35)**2), g, pan)

    def print(self, target=.14, wet=.23):
        # Small wood room. Diffuse falloff follows six asymmetric reflections.
        dry = band(self.x, 46, 15800)
        u = times(.63)
        ir = band(self.rng.normal(size=(len(u), 2)), 170, 6200)
        ir *= (np.minimum(1, np.maximum(0, u-.016)/.02)*np.exp(-11*u))[:, None]
        ir /= np.linalg.norm(ir, axis=0)
        for i, dt in enumerate([.009, .014, .021, .032, .047, .059]):
            ir[n(dt), i%2] += (-1)**(i//2)*.45
        x = dry + wet*signal.oaconvolve(dry, ir, axes=0)[:len(dry)]
        tail = min(len(x)//3, n(.17))
        x[-tail:] *= np.linspace(1, 0, tail)[:, None]**2
        bank[self.name] = .75*np.tanh(x*target/(.75*body(x)))


def combat():
    # Three fast rakes across hide over a short, rough throat resonance.
    m = Close('hunt', .58)
    m.air(0,.183,.32,170,3950,-.55,.34,.37)
    u = times(.274)
    phase = TAU*np.cumsum(np.interp(u,[0,.036,.11,.274],[94,154,104,63]))/SR
    breath = signal.sawtooth(phase+.38*np.sin(.51*phase),.26)+m.rng.normal(0,.28,len(u))
    for f, g in [(315,.51),(815,.26),(1490,.14)]:
        y = band(breath,f*.78,f*1.23)
        m.lay(.002,y/rms(y)*np.sin(np.pi*u/.274)**.8*(1+.28*np.sin(132*u)),g,-.09)
    for i, dt in enumerate([.024,.058,.081]):
        m.tap(dt,436-i*82,.86,-.28+.28*i)
        m.dust(dt,.089,.4,i*.32-.32,860,8300,.005)
    m.print(.154)

    # Each relay makes contact twice. Short irregular line arcs jump the gap.
    m = Close('circuit', .63)
    for i, dt in enumerate([.002,.079,.144,.198]):
        p = -.65+i*.43
        m.tap(dt,570+i*103,.75,p,.073)
        m.ring(dt+.009,876+i*124,.163,.51,p,TIN)
        u = times(.067)
        z = np.cumsum(m.rng.normal(0,.28,len(u)))
        arc = np.tanh(3*np.sin(TAU*(495+125*i)*u+z))
        m.lay(dt,arc*np.sin(np.pi*u/.067)**2,.57,p)
        for _ in range(8):
            m.dust(dt+m.rand(0,.056),.011,m.rand(.22,.63),p,1600,11200)
    m.ring(.204,132,.31,1.17,.17,SKIN,1.15)
    m.print(.132)

    # Converging breaths collapse into a corked vessel.
    m = Close('soul', .91)
    for p in [.63,-.63]:
        m.air(0,.265,.29,160,2170,p,0,.68)
        u = times(.256)
        z = TAU*(u*192+u**2*512+u**3*1220)*(1+.013*p)
        m.lay(.004,(np.sin(z)+.31*np.sin(z*2.08))*np.sin(np.pi*u/.256)**1.4,.6,p*(1-u/.256))
    m.ring(.187,83,.59,1.28,0,SKIN,2.4)
    m.tap(.192,476,.73)
    m.ring(.196,586,.61,.34,0,GLASS,-.32,.021)
    m.print(.141,.42)

    m = Close('trail', .75)
    for i, dt in enumerate([.002,.097,.178]):
        p = -.46+.48*i
        m.dust(dt,.203,.7,p,88,880,.012)
        m.air(dt,.284,.29,135,3100,p-.27,p+.27,.26)
        m.ring(dt,94+i*15,.226,.72,p,SKIN,1.55)
        for _ in range(21):
            t = m.rand(0,.246)
            m.dust(dt+t,m.rand(.008,.04),m.rand(.12,.46)*(1-2.6*t),p+m.rand(-.24,.24),710,10800)
    m.print(.154)

    m = Close('slip', .49)
    m.air(.001,.187,.43,260,6050,.79,-.79,.4)
    m.air(.044,.184,.34,118,2240,-.76,.76,.45)
    for dt, f, p in [(.007,481,-.49),(.108,316,.5)]:
        m.dust(dt,.064,.43,p,523,7170)
        m.ring(dt,f,.094,1,p,OAK,1.3)
        m.tap(dt+.015,f*.7,.78,p)
    m.ring(.126,715,.257,.48,.42,TIN)
    m.print(.15,.16)

    # Shell under stress, opening pop, scattering chips and a double peep.
    m = Close('hatch', .7)
    for i in range(34):
        dt = m.rand(.002,.1) if i<19 else m.rand(.112,.337)
        m.tap(dt,m.rand(680,2510),m.rand(.27,.77)*(1-2.2*dt),m.rand(-.6,.6),.034)
    m.tap(.008,491,.89)
    m.dust(.086,.08,.86,0,340,7070)
    m.ring(.092,207,.228,1.49,0,OAK,1.65)
    for dt,f in [(.128,1640),(.202,1920)]:
        u = times(.084)
        z = TAU*f*(u*.71+1.8*u**2-.00073*np.sin(65*u))
        m.lay(dt,(np.sin(z)+.21*np.sin(z*2.01))*np.sin(np.pi*u/.084)**2,.34,.15)
    m.print(.137)

    m = Close('rally', .67)
    for dt, p, f, g in [(.002,-.34,174,.75),(.089,.2,115,1.24)]:
        m.ring(dt,f,.385,g,p,SKIN,.54)
        m.dust(dt,.126,g*.46,p,150,1430)
        for j in range(7):
            m.dust(dt+m.rand(.002,.037),.071,g*.19,m.rand(-.68,.68),610,5400)
    for i in range(9):
        u = times(.269)
        f = m.rand(142,219)
        src = signal.sawtooth(TAU*f*(.79*u+2.25*u**2-6*u**3),.24)+m.rng.normal(0,.42,len(u))
        y = band(src,471,943)+.64*band(src,1180,1590)
        m.lay(m.rand(0,.058),y/rms(y)*np.sin(np.pi*u/.269)**1.1,.085,m.rand(-.78,.78))
    m.print(.159,.3)


def counter():
    # Bent fibres snap, two wooden sections lock and leaves brush past.
    m = Close('graft', .68)
    for i in range(24):
        dt = .005+.118*(i/24)**.65
        m.tap(dt,m.rand(340,1070),m.rand(.19,.64),-.39+i*.027,.044)
    m.tap(.004,302,.85,-.45)
    m.tap(.109,218,1.39,.32,.21)
    m.tap(.134,371,.78,.33)
    for _ in range(17):
        m.dust(m.rand(.104,.27),m.rand(.08,.19),.097,m.rand(-.31,.73),1230,8330,.028)
    m.ring(.145,493,.281,.34,.37,OAK,-.41)
    m.print(.137)

    # A brass token drops through a slot and rolls against a wooden stop.
    m = Close('dues', .65)
    m.tap(.003,255,1)
    m.ring(.007,1282,.338,.55,-.21,TIN)
    m.dust(.037,.135,.25,.1,410,2700,.048)
    for i, dt in enumerate([.093,.167,.204,.226,.242]):
        g = .7**i
        m.tap(dt,512,.86*g,.18)
        m.ring(dt,1942,.32,.57*g,.23,TIN)
    m.tap(.256,176,.93,.17,.16)
    m.print(.131)

    m = Close('crystal', .85)
    m.ring(.004,329,.26,.81,0,GLASS,.27)
    m.dust(.003,.094,.51,0,420,9710)
    for i, f in enumerate([879,1175,1758,2349]):
        dt = .022+i*.055
        p = (-1)**i*(.16+.116*i)
        m.ring(dt,f,.586,.31,p,GLASS)
        for _ in range(9):
            t = dt+m.rand(0,.072)
            m.dust(t,.014,.166,p,1900,11800)
            m.ring(t,m.rand(2100,5110),.058,.127,p,GLASS)
    m.print(.12,.37)

    m = Close('tide', .79)
    m.air(.002,.43,.29,127,1730,-.64,.53,.26)
    m.dust(.012,.318,.27,0,2200,8510,.079)
    m.ring(.007,104,.325,1.2,0,SKIN,1.2)
    # Shrinking air cavities. Smaller bubbles decay sooner.
    for i in range(67):
        dt = .014+m.rand(0,.44)**1.3
        f = np.exp(m.rand(np.log(318),np.log(3280)))
        m.ring(dt,f,49/f,m.rand(.14,.55)*(1-2*dt),m.rand(-.71,.71),(1,2.09),-.51)
    for dt, f, p in [(.074,362,-.31),(.152,534,.28),(.247,811,.45)]:
        m.ring(dt,f,.166,.68,p,(1,1.99),-.64)
    m.print(.144,.27)

    m = Close('welcome', .83)
    m.air(.002,.174,.2,170,2100,-.34,.1,.37)
    for dt, p, f in [(.003,-.24,249),(.118,.27,349)]:
        m.tap(dt,f,1,p,.165)
        m.dust(dt,.045,.27,p,832,9175)
        m.ring(dt+.008,f*2.36,.526,.42,p,GLASS)
        m.ring(dt+.01,f*4.72,.346,.17,p,GLASS)
    # Glass rims touch once more as the mugs pull apart.
    m.ring(.154,1176,.612,.39,0,GLASS)
    m.print(.136,.29)


def foyer():
    m = Close('rail', .57)
    m.tap(.003,383,.61,-.31)
    m.air(0,.204,.18,393,3460,-.4,.4,.59)
    for i in range(16):
        dt = .012+.151*(.5+np.arcsin(i/7.5-1)/np.pi)
        p = -.37+.049*i
        m.dust(dt,.036,.17,p,1010,7300)
        m.ring(dt,783,.049,.23,p,TIN)
    m.tap(.18,206,1.15,.28,.17)
    m.ring(.181,411,.322,.65,.28,TIN)
    m.tap(.208,615,.44,.27)
    m.print(.123,.17)

    m = Close('watch', .36)
    for dt,f,p,g in [(.002,1477,-.16,1),(.128,1127,.13,.72)]:
        for delay, r, a in [(0,1,1),(.006,1.72,.51),(.013,.79,.23)]:
            m.ring(dt+delay,f*r,.059,g*a,p,TIN)
            m.dust(dt+delay,.012,g*a*.56,p,1550,10900)
        m.ring(dt,628,.13,g*.71,p,OAK)
        m.ring(dt,2971,.195,g*.15,p,GLASS)
    m.print(.077,.16)

    m = Close('keeper', .43)
    m.tap(.003,203,.91,-.09,.167)
    m.tap(.024,372,.39,.04)
    m.ring(.008,744,.239,.32,.12,GLASS)
    m.dust(.027,.14,.12,.12,393,3760,.019)
    for i in range(6):
        m.ring(m.rand(.031,.093),m.rand(324,796),.074,.15,.1,(1,2.1),-.4)
    m.print(.106,.18)



def contacts():
    # Five bees passing the ear. Wingbeat and eddies share a phase, each
    # insect tracks a different flight path and accelerates on approach.
    m = Close('swarm', .5)
    u = times(.5)
    for i in range(5):
        p = (-1)**i
        center = .065 + i*.076
        dt = u-center
        wing = m.rand(152,238)*(1-.125*np.tanh(dt*21)+.026*np.sin(u*m.rand(61,124)))
        phase = TAU*np.cumsum(wing)/SR
        flutter = (.37+.63*np.cos(phase*.5)**8)
        buzz = np.sin(phase)+.57*np.sin(2*phase+.5)+.3*np.sin(3*phase)
        fuzz = band(m.rng.normal(size=len(u)),620,4900)
        env = np.exp(-(dt/.106)**2)*(1+.21*np.sin(u*82+i))*np.minimum(1,u/.004)
        m.lay(0,env*(buzz*.68+flutter*(.62*fuzz/rms(fuzz)+np.sin(phase*5)*.42)),.53,p*.82*np.tanh(dt*18))
    m.air(0,.364,.24,150,2300,-.59,.66,.39)
    m.print(.119,.14)

    # Ratchet draws the card into a bent spring, increasing in pitch and
    # tooth speed. Cut at maximum tension before the forward rush.
    m = Close('spring', .16)
    m.tap(0,248,.85,-.09,.058)
    for i in range(8):
        x=i/7
        dt=.004+.126*(1-(1-x)**1.38)
        m.tap(dt,425+381*x,.41+.19*x,-.18+.36*x,.036)
        m.ring(dt,358+271*x,.061,.45,.14,TIN,-.12)
    u=times(.16)
    z=TAU*(91*u+990*u*u)
    m.lay(0,(np.sin(z)+.46*np.sin(2.034*z)+.22*np.sin(3*z))*np.minimum(u/.06,1),.8,0)
    m.air(0,.16,.32,145,3660,-.31,.06,.77)
    m.print(.135,.11)

    # Hardwood foot, trailing corner, steel pin. Keep a clear centre.
    m = Close('land', .17)
    m.tap(0,392,1.1,.03,.057)
    m.ring(0,108,.17,1.72,0,OAK,.59)
    m.tap(.008,221,1.1,-.14,.1)
    m.dust(.001,.067,.55,.13,235,4930)
    m.ring(.013,813,.063,.39,-.11,TIN)
    m.tap(.032,555,.38,.14,.047)
    m.print(.147,.17)

    # Compressed sheet fractures in a branching front. Almost no room send,
    # so the long, pitched shatter can follow without doubling its tail.
    m = Close('crack', .17)
    m.dust(0,.034,1,0,630,12010,.00023)
    m.ring(0,471,.067,1.35,0,GLASS,.64)
    m.ring(.001,205,.116,1.08,0,SKIN,1.27)
    for p in [-1,1]:
        for i in range(15):
            x=m.rand(0,1)**1.75
            dt=.003+x*.112
            pos=p*(.11+.73*x)
            f=m.rand(1220,4620)
            m.ring(dt,f,m.rand(.027,.104),.48*(1-.69*x),pos,GLASS)
            m.dust(dt,.017,.36*(1-.67*x),pos,1260,12900,.00021)
    m.print(.156,.06)


# Station foley shares the resonators with the combat cues. Each event has
# its own seed. Moving spectra, panning and reflections are printed to stereo.
class Station(Close):
    def tone(self,t,d,hz,g,p,attack,release,partials=(1,.35,.16),am=1):
        u=times(d)
        phase=TAU*np.cumsum(np.interp(u,np.linspace(0,d,len(hz)),hz))/SR
        sound=sum(v*np.sin((j+1)*phase+.16*j) for j,v in enumerate(partials))
        env=np.minimum(1,np.minimum(u/attack,(d-u)/release))
        self.lay(t,sound*np.sin(env*np.pi/2)**2*am,g,p)

    def bed(self,t,d,g,p,lo,hi,levels):
        u=times(d)
        x=band(self.rng.normal(size=len(u)),lo,hi)
        env=np.interp(u,np.linspace(0,d,len(levels)),levels)
        self.lay(t,x/rms(x)*env,g,p)

    def bolt(self,t,f,g,p):
        self.tap(t,f,g,p,.093)
        self.ring(t+.004,f*2.28,.165,g*.68,p,TIN)
        self.dust(t,.052,g*.43,p,739,9300)
        self.ring(t+.009,f*.43,.194,g*.93,p,SKIN,.48)
        self.tap(t+.022,f*1.13,g*.41,p,.053)

    def gear(self,t,d,g,p,direction=1):
        u=times(d)
        load=np.sin(np.pi*u/d)**.64
        z=TAU*np.cumsum(17+39*load)/SR
        hum=np.sin(z*7)+.42*np.sin(z*14+.39*np.sin(z*2))+.28*np.sin(z*34)
        motor=band(self.rng.normal(size=len(u)),350,4110)
        self.lay(t,(hum+.91*motor)*load*(.81+.23*np.sin(z)),g,p)
        self.bed(t,d,g*.39,p,86,860,[0,1,.76,.85,.57,0])
        for i in np.flatnonzero(np.diff(np.floor(z/TAU))):
            self.ring(t+u[i],641+direction*u[i]*88,.032,g*1.1,p,TIN)

    def drops(self,t,d,count,f,spread,g):
        for i in range(count):
            a=self.rand(0,1)
            pitch=f*2**self.rand(0,spread)
            p=self.rand(-.87,.87)
            amp=(.3+.7*np.sin(np.pi*a))*g*self.rand(.56,1.4)
            self.ring(t+a*d,pitch,min(.21,56/pitch),amp,p,(1,1.995),-.46)
            self.dust(t+a*d,.027,amp*.14,p,1740,10300)

    def echo(self,t,g,lo=110,hi=5200):
        self.x[n(t):] += g*band(self.x[:-n(t),::-1],lo,hi)


def tickets():
    # Kinu. Parallel drives at different speeds, vanes fanning out from
    # the centre. A scan from the visor crosses back between the latches.
    m=Station('wings',1.39)
    m.bolt(0,253,1.1,0)
    m.air(0,.63,.4,120,5420,0,.14,.47)
    for side,lag in [(-1,.043),(1,.091)]:
        m.gear(lag,.312,.22,side*.58,side)
        for i in range(5):
            p=side*(.23+.154*i)
            t=lag+.076+.04*i
            m.dust(t,.127,.29,p,860,8290,.013)
            m.ring(t,1117-102*i,.179,.43,p,TIN)
        m.bolt(lag+.315,212,.97,.69*side)
        m.air(lag+.32,.52,.18,160,2830,side*.81,side*.16,.24)
    m.ring(.394,68,.55,1.48,0,SKIN,1.42)
    m.tone(.24,.22,[197,531,1720],.39,.05,.08,.05)
    for j,f in enumerate([1175,1760]):
        m.tone(.45+.065*j,.127,[f,f],.24,.17-.34*j,.009,.082)
    m.echo(.172,.17)
    m.print(.153,.21)

    m=Station('punch',.44)
    m.bolt(0,434,.67,-.1)
    m.dust(.002,.056,.37,.13,660,6650,.017)
    m.ring(.038,164,.136,1.23,0,OAK,.59)
    m.bolt(.042,278,.92,.07)
    m.dust(.041,.052,.65,0,780,10210)
    for i in range(11):
        m.tap(.039+m.rand(0,.022),m.rand(1230,3300),.19,m.rand(-.26,.26),.021)
    m.tone(.076,.073,[351,579,568],.21,.13,.015,.017)
    m.tap(.146,576,.69,.21)
    m.ring(.146,1159,.25,.31,.15,TIN)
    m.print(.146,.13)

    # Pen tip bearing against textured paper. Pressure, speed and contact
    # area vary with each stroke, including a long underline and the dot.
    m=Station('sign',.98)
    for t,d,p,q,f in [(0,.11,-.36,-.24,330),(.116,.073,-.24,-.31,506),
                      (.19,.139,-.31,.08,457),(.34,.065,.08,.15,253),
                      (.426,.148,.09,.26,361),(.613,.18,-.26,.43,582)]:
        m.tap(t,f,.47,p,.031)
        u=times(d)
        speed=np.sin(np.pi*u/d)
        grit=band(m.rng.normal(size=len(u)),1380,8200)
        nib=band(grit,f*1.94,f*3)
        rough=1+.34*np.sin(TAU*117*u+.94*np.sin(140*u))+.13*np.sin(TAU*461*u)
        m.lay(t,(grit/rms(grit)+nib/rms(nib)*.72)*rough*speed**.59,.25,np.linspace(p,q,len(u)))
        m.tone(t,d,[f,f*1.74,f*1.58,f*.92],.125,p,d*.34,d*.21)
    m.tap(.821,496,.61,.28,.086)
    m.print(.09,.076)

    m=Station('tear',.63)
    m.tap(0,386,.9,-.24,.062)
    for i in range(132):
        a=(i+m.rand(0,.85))/132
        t=.008+.322*a**.72
        p=-.44+.87*a
        strength=.61+.26*np.sin(t*93)+m.rand(0,.33)
        m.dust(t,.019,strength*.34,p,1240,10900,.00019)
        m.ring(t,m.rand(371,985),.026,strength*.41,p,OAK,.27)
    m.dust(.314,.188,.21,.3,480,6430,.02)
    m.tap(.339,246,.86,.32,.12)
    m.print(.117,.1)

    m=Station('lid',.94)
    m.tap(0,446,.91,.04)
    m.ring(.004,696,.49,.47,-.23,TIN)
    m.ring(.025,337,.34,.76,.11,TIN)
    m.gear(.012,.084,.13,-.24)
    m.ring(.099,168,.179,1.24,0,OAK,-.47)
    m.ring(.12,673,.76,.42,.31,TIN)
    m.dust(.096,.64,.17,.18,1210,7400,.073,3.8)
    m.air(.09,.4,.28,290,2190,.07,.38,.32)
    m.print(.118,.18)

    m=Station('splitflap',.56)
    for j in range(8):
        t=.39*(j/8)**1.43
        p=m.rand(-.27,.27)
        m.tap(t,m.rand(326,391),.84,p,.058)
        m.tap(t+.011,m.rand(570,740),.49,p,.036)
        m.dust(t,.067,.26,p,660,4960)
    m.bolt(.395,217,.82,.04)
    m.print(.121,.165)

    m=Station('pen',.91)
    m.tap(0,659,.89,-.44)
    m.bed(.007,.584,.144,np.linspace(-.41,.26,n(.584)),217,1770,[0,1,.65,.41,0])
    for i in range(13):
        t=.013+.575*(i/13)**1.42
        m.tap(t,829-i*14,.52-.017*i,-.4+.057*i,.023)
        m.ring(t,1600,.054,.26,-.4+.057*i,TIN)
    m.tap(.59,298,.96,.29)
    m.ring(.603,762,.178,.51,.27,TIN)
    m.print(.093,.156)

    m=Station('key',.89)
    m.tap(0,332,.79,-.11)
    for t,f,g,p in [(0,1513,.68,-.19),(.071,1764,.62,-.11),(.092,2277,.47,.09),
                    (.243,1513,.86,.19),(.267,1764,.57,.28),(.315,1506,.52,.23)]:
        m.ring(t,f,.426,g,p,TIN)
        m.dust(t,.053,g*.28,p,1510,11710)
        m.ring(t+.008,572,.128,g*.38,p,OAK)
    m.print(.108,.21)

    m=Station('bowl',1.62)
    m.tap(0,193,1.1,.12,.21)
    m.ring(.006,678,.43,.46,.07,GLASS)
    for t,p in [(.248,-.23),(.417,-.08)]:
        m.tap(t,784,.63,p)
        m.ring(t,1360,.88,.54,p,GLASS)
        m.ring(t+.003,532,.462,.27,p,GLASS)
    m.dust(.183,1.27,.059,.28,870,5270,.28,2)
    m.drops(.246,.87,37,720,2,.09)
    m.print(.115,.236)

    m=Station('oar',2.82)
    for t,p in [(0,-.43),(1.21,.37)]:
        m.tap(t,237,.6,p,.17)
        m.bed(t,.98,.31,p,132,1040,[0,.87,1,.54,.28,.13,0])
        m.dust(t+.026,1.1,.11,p,1280,4710,.087,3.6)
        m.drops(t+.014,.52,74,157,3.26,.26)
        m.drops(t+.51,.54,15,518,2,.18)
    m.print(.108,.27)

    m=Station('rain',6)
    for p in [-.78,.78]:
        for lo,hi,g in [(82,810,.39),(1260,6400,.24),(5800,11900,.08)]:
            u=times(6)
            env=np.minimum(1,np.minimum(u/.049,(6-u)/1.04))*(.86+.14*np.sin(u*2.1+p))
            y=band(m.rng.normal(size=len(u)),lo,hi)
            m.lay(0,env*y/rms(y),g,p)
    for i in range(148):
        t=m.rand(0,5.57)
        f=m.rand(610,3710)
        p=m.rand(-.93,.93)
        m.ring(t,f,.064,m.rand(.15,.61),p,(1,2.26),-.3)
        m.dust(t,.093,.18,p,2250,12000)
    m.print(.069,.24)


def railways():
    # Station's D A E call. Narrow-band reinforcement in the canopy PA
    # and two discrete echoes from the opposite platform.
    m=Station('arrive',1.6)
    m.tap(0,631,.84,.04)
    m.bed(0,1.33,.053,.22,431,4730,[0,1,.49,.63,0])
    for i,f in enumerate([587.33,440,659.25]):
        t=[.025,.33,.52][i]
        m.ring(t,f,1,.61,.04,GLASS)
        m.tone(t,.74,[f,f],.42,.06,.026,.61,(1,.09,.11,.05))
    m.echo(.092,.21,311,3690)
    m.echo(.19,.14)
    m.print(.117,.41)

    for name,d,distant in [('train',4.42,False),('depart',5.8,True)]:
        m=Station(name,d)
        m.bolt(0,171,.72,-.17)
        m.dust(.004,.83,.22,-.24,941,5780,.052)
        m.dust(.012,.9,.28,.04,79,700,.084)
        if distant:
            m.air(.013,.39,.17,261,2130,.31,-.34,.62)
            m.bolt(.32,246,.74,.08)
        # Traction inverter harmonics, wheel drone and the slip in pitch
        # as the cab passes. Wheel-on-joint pairs get closer together.
        u=times(d)
        pos=u/d
        pan=.69*np.tanh((pos-.41)*4)
        env=np.interp(pos,[0,.05,.25,.47,.71,1],[0,.09,.72,1,.55,0])
        motor=TAU*np.cumsum(43+42*np.sqrt(pos)+94*pos-21*np.tanh((pos-.46)*12))/SR
        whine=np.sin(motor)+.63*np.sin(2*motor)+.29*np.sin(4*motor+.31*np.sin(motor))
        whine+=.14*np.sin(9*motor+.31*np.sin(49*u))
        m.lay(0,whine*env,.22,pan)
        for p in [-.68,.68]:
            m.bed(0,d,.39,p,51,580,[0,.47,1,.91,.41,0])
            m.bed(0,d,.094,p,630,3550,[0,.13,.68,1,.57,0])
        for j in range(1,1+round(d*5)):
            a=(j/(round(d*5)+1))**.62
            t=.082+a*(d-.32)
            p=.54*np.tanh((a-.46)*5)
            weight=1.15-.75*a
            for dt,f,g in [(0,116,.86),(.123-.069*a,163,.57)]:
                m.ring(t+dt,f,.185,g*weight,p,SKIN,.91)
                m.ring(t+dt,637,.16,g*weight*.43,p,TIN)
                m.dust(t+dt,.082,g*weight*.41,p,348,4460)
        for f in [293.66,369.99,440]:
            m.tone(.27,1.04,[f*.92,f,f,f*.975],.135,-.37,.18,.49,
                   (1,.57,.26,.35,.19,.27,.076,.079))
        if not distant:
            m.air(1.21,1.83,.31,114,3210,-.74,.74,.46)
            for t in [.114,.279,.431,.692]:
                m.dust(t,.059,.196,-.22,1430,12600)
        m.echo(.144,.22)
        m.print(.115 if distant else .134,.32)

    # Dish winds up over 2.24 s. Three searches cross the receiver at
    # 310 ms intervals before the heterodyne whistle resolves.
    m=Station('dish',2.52)
    m.bolt(0,367,.87,-.11)
    m.gear(.041,2.12,.187,.18)
    for i in range(3):
        t=.36+i*.31
        p=-.39+i*.39
        m.dust(t,.52,.16,p,920,7700,.097,4)
        m.tone(t,.39,[1420,610,171,811,1983],.19,p,.094,.21)
        m.tone(t+.217,.068,[781,781],.32,p,.008,.025)
    m.tone(1.71,.31,[1175,1175],.24,.08,.01,.19)
    m.bolt(2.19,189,.73,.19)
    m.print(.115,.215)


def waters():
    m=Station('whale',3.1)
    m.ring(0,73,.81,.65,0,SKIN,.44)
    m.air(0,2.39,.28,92,1430,-.73,.63,.48)
    m.drops(.019,1.79,114,103,3,.22)
    u=times(2.69)
    p=-.48+.96*u/2.69
    am=.92+.08*np.sin(u*27)
    # Slowly bending moan with one bright, higher reply.
    m.tone(.012,2.69,[94,113,176,151,110,99,94],.56,p,.33,1.39,
           (1,.67,.23,.16,.056),am)
    m.tone(.397,1.59,[378,535,576,489,271,187],.254,.29,.46,.75)
    m.bed(.037,2.8,.132,-.42,69,510,[0,.42,1,.67,.2,0])
    m.echo(.31,.33,82,1850)
    m.print(.114,.48)

    m=Station('nautilus',2.27)
    m.bolt(0,319,.68,-.14)
    m.drops(.04,1.94,174,162,2.67,.32)
    u=times(2.1)
    spin=TAU*np.cumsum(8+17*np.sin(np.pi*u/2.1))/SR
    m.lay(0,band(m.rng.normal(size=len(u)),90,769)*np.sin(np.pi*u/2.1)*(.72+.48*np.sin(spin)),1.8,.26)
    for i,t in enumerate([.113,1.11]):
        m.tone(t,.68,[951,937,932],.32,-.19+i*.37,.018,.59,(1,.07))
    m.echo(.162,.38)
    m.print(.121,.34)

    m=Station('orbit',3.15)
    m.ring(0,294,.62,.77,.13,TIN)
    for i in range(3):
        t=.17*i
        m.air(t,2.32,.12,92,3710,-.76+.74*i,.76-.74*i,.49)
        m.gear(t,2.39,.045,-.52+i*.52)
    for i,f in enumerate([294,440,659,880,1109,1319,1760,2349]):
        t=.12+2.07*(i/7)**1.41
        p=.66*np.sin(i*2.23)
        m.ring(t,f,.93,.38,p,GLASS)
        m.tone(t,1.18,[f,f],.14,p,.173,.76,(1,.16))
    m.echo(.249,.27)
    m.print(.119,.49)

    m=Station('lily',2.63)
    m.ring(0,284,.24,.91,0,(1,2.02),-.61)
    m.drops(.023,.59,48,328,3,.46)
    m.bed(.02,.72,.19,0,270,2110,[0,.76,1,.36,0])
    for j in range(8):
        t=.417+.126*j
        p=.6*np.cos(j*1.97)
        m.dust(t,.245,.127,p,1140,8150,.08,3)
        m.ring(t,[554,659,880,1109,1319,1760,2217,2637][j],.91,.259,p,GLASS,.014)
    m.air(.61,1.55,.097,490,7310,-.26,.53,.37)
    m.drops(.67,1.24,51,913,2,.264)
    m.echo(.216,.23)
    m.print(.103,.44)


def market():
    # A woodblock bow and collar bells, then an upward breath through
    # the carved mask. The small bell follows the lantern's pendulum.
    m=Station('fox',2.19)
    for t,f,p in [(0,497,-.26),(.171,348,.23),(.301,271,0)]:
        m.tap(t,f,1.15,p,.164)
        m.ring(t+.024,f*4.72,.49,.26,p,TIN)
        m.dust(t,.19,.111,p,882,6270,.027)
    m.air(.14,1.34,.213,193,4620,-.64,.59,.47)
    for i,f in enumerate([880,1175,1319,1760]):
        m.ring(.249+.104*i,f,.53,.22,-.45+.3*i,TIN)
    m.tone(.314,1.03,[349,588,728,619,489,342],.26,.24,.061,.63,
           (1,.37,.24,.21,.16,.08))
    m.echo(.159,.23)
    m.print(.116,.36)

    m=Station('lantern',2.45)
    m.tap(0,336,.58)
    u=times(2.32)
    for i in range(6):
        t=i*.401
        p=(-1)**i*.56
        m.dust(t,.36,.151,p,920,6120,.071,3.67)
        m.ring(t+.036,1771,.621,.36*(1-.086*i),p,GLASS)
        m.ring(t+.043,1124,.37,.137,p,TIN)
    m.bed(0,2.32,.186,.48*np.sin(u*7.84),148,930,[0,.58,1,.91,.48,0])
    for i in range(56):
        t=m.rand(.12,1.92)
        m.dust(t,.027,.119,m.rand(-.61,.61),1090,9700)
    m.print(.097,.31)

    m=Station('eclipse',3.39)
    m.bolt(0,132,.76,0)
    m.air(0,.98,.37,91,2240,.41,-.05,.57)
    m.ring(.51,52,1.59,1.01,0,SKIN,2.12)
    for p in [-.5,.5]:
        m.tone(.027,3.03,[327,162,91,89,91,133,314],.26,p,.79,1.13,
               (1,.63,.16,.35,.09,.17,.11,.08),1+.26*np.sin(times(3.03)*(41+3*p)))
        m.bed(.13,3,.139,p,141,1660,[0,.49,1,.57,.82,0])
        m.air(1.85,1.17,.2,96,3310,p,0,.62)
    m.tone(.16,2.46,[242,118,92,84,73,52],.36,0,.13,1.12)
    m.bolt(2.97,247,.45,0)
    m.echo(.24,.27)
    m.print(.134,.45)

    m=Station('lift',3.36)
    m.bolt(0,203,.87,.11)
    m.gear(.03,.5,.19,-.14)
    for t,p,d in [(.415,-.44,.79),(2.19,.39,.94)]:
        m.gear(t,d,.206,p)
        m.dust(t,d,.142,-p,930,5900,.191,2.3)
        for i in range(17):
            dt=t+d*i/18
            m.ring(dt,546+m.rand(-44,91),.17,.194,p,TIN)
            m.tap(dt+.017,248,.32,-p)
        m.bolt(t+d,154,.88,p)
    m.ring(1.24,932,.96,.26,.09,GLASS)
    m.echo(.17,.17)
    m.print(.129,.33)

    m=Station('lion',2.27)
    m.bolt(0,208,1,.07)
    m.ring(.17,67,.69,1,0,SKIN,2.2)
    # Subharmonic fold and turbulent breath fed to the lion's oral cavity.
    u=times(1.77)
    f=np.interp(u,[0,.17,.42,.73,1.29,1.77],[63,86,113,95,65,52])
    phase=TAU*np.cumsum(f*(1+.069*np.sin(39*u)+m.rng.normal(0,.12,len(u))))/SR
    source=signal.sawtooth(phase+1.46*np.sin(.5*phase),.18)+m.rng.normal(0,.36,len(u))
    for lo,hi,g,p in [(76,337,.47,0),(448,684,.31,.12),(1014,1701,.16,-.21),(2140,3810,.063,.14)]:
        body=band(source,lo,hi)
        m.lay(.054,body/rms(body)*np.interp(u,[0,.28,.57,.93,1.77],[0,.86,1,.78,0]),g,p)
    m.air(.113,1.86,.24,94,2700,-.35,.41,.49)
    m.echo(.153,.27)
    m.print(.147,.48)

    m=Station('cauldron',3.02)
    m.bolt(0,187,.96,-.18)
    m.gear(.008,.63,.117,-.24)
    for p in [-.45,.45]:
        m.bed(.178,2.61,.149,p,67,778,[0,.79,1,.76,.78,0])
        m.bed(.316,2.48,.094,p,960,5580,[0,.85,.66,1,.71,0])
    for i in range(206):
        t=m.rand(.45,2.37)
        p=m.rand(-.72,.72)
        f=m.rand(106,387)
        m.ring(t,f,.087,.24,p,(1,1.89,2.53),-.31)
        m.dust(t,.049,.183,p,971,11900)
    m.bolt(2.65,212,.58,.1)
    m.print(.124,.31)


def export():
    marks = (ROOT/'src/data/marks.js').read_text().split('export const markWords={')[1].split('}')[0]
    keys = re.findall(r'^\s*(\w+):\[', marks, re.M)+['rail','watch','keeper','swarm','spring','land','crack']
    keys += ['wings','punch','sign','tear','lid','splitflap','pen','key','bowl','oar','rain',
             'arrive','train','depart','dish','whale','nautilus','orbit','lily',
             'fox','lantern','eclipse','lift','lion','cauldron']
    assert set(keys) == bank.keys()
    pad = np.zeros((n(.14), 2))
    parts, table, cursor = [pad], {}, len(pad)
    for k in keys:
        x = bank[k]
        table[k] = [cursor/SR,len(x)/SR]
        parts.extend([x,pad])
        cursor += len(x)+len(pad)
    y = np.concatenate(parts)
    mp3 = ROOT/'public/audio/accents.mp3'
    wav = ROOT/'film/accents.wav'
    mp3.parent.mkdir(parents=True, exist_ok=True)
    wav.parent.mkdir(parents=True, exist_ok=True)
    sf.write(wav,signal.resample_poly(y,160,147,axis=0),48000,subtype='PCM_24')
    subprocess.run([FF,'-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-',
                    '-c:a','libmp3lame','-b:a','256k','-compression_level','0',str(mp3)],
                   input=y.astype('<f4').tobytes(),check=True)
    rows = ',\n'.join(f'  {k}: {json.dumps(v)}' for k,v in table.items())
    (ROOT/'src/data/accents.js').write_text(
        '// Generated by tools/music/accents.py. [offset, length] in seconds.\n'
        'export const ACCENTS = {\n'+rows+'\n};\n')
    for path in (mp3,wav):
        check(path,table,len(y))


def check(path,table,total):
    raw = subprocess.check_output([FF,'-v','error','-i',str(path),'-ar',str(SR),'-f','f32le','-'])
    x = np.frombuffer(raw,dtype='<f4').reshape(-1,2)
    assert len(x)==total and np.isfinite(x).all() and abs(x).max()<.92
    print(path.name, len(x)/SR, 'seconds', path.stat().st_size,'bytes')
    end = 0
    for k,(start,d) in table.items():
        i = n(start)
        assert rms(x[end+n(.039):i-n(.039)]) < .0001
        end = i+n(d)
        y = x[i:end]
        onset = np.flatnonzero(abs(y).max(axis=1)>.01)[0]/SR
        assert onset < .02 and .05 < body(y) < .18 and rms(y[:,0]-y[:,1])>.001
        print(f'{k:10} {onset*1e3:4.1f} ms   body {20*np.log10(body(y)):5.1f} dB   peak {20*np.log10(abs(y).max()):5.1f} dB')
    stats = subprocess.run([FF,'-nostats','-i',str(path),'-af','ebur128=peak=true:framelog=verbose',
                            '-f','null','-'],capture_output=True,text=True,check=True).stderr
    result = [float(re.findall(label+r':\s*([-0-9.]+)',stats)[-1]) for label in ('I','Peak')]
    assert result[1] < -1
    print('LUFS-I %.1f, peak %.1f dBTP'%tuple(result))


if __name__ == '__main__':
    combat()
    counter()
    foyer()
    contacts()
    tickets()
    railways()
    waters()
    market()
    export()
