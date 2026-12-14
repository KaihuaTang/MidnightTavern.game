"""The after-hours band. All velocities are short-window RMS units."""
from studio import *

TAU=2*np.pi

def seconds(d):
    return np.arange(frames(d))/SR

def norm(y,w=.055):
    return y/level(y,w)

@lru_cache(160)
def reed(n,force):
    """An asymmetric electric piano pickup with a struck tine above the reed."""
    t=seconds(4)
    f=hz(n)
    z=TAU*f*t
    # Mode 2 is struck off-axis, sending a short high-frequency transient.
    mode=np.sin(z*5.967)*np.exp(-t*14.7)*.168*force
    wave=np.sin(z+.06*np.sin(z*2.003)*np.exp(-t*1.4))+.15*np.sin(z*2.007+.23)*np.exp(-t*1.7)
    reed=(wave+mode)*np.exp(-t*(.72+f*.0009))
    y=np.tanh((.67+.62*force)*reed+.39*reed**2)
    y+=.115*np.sin(z*2.001+.35)*np.exp(-t*2.5)
    # Slightly different phase and mechanical beating at each speaker.
    stereo=np.stack([y+.26*np.sin(z*r+.54)*np.exp(-t*.95) for r in (1.0026,.9968)],1)
    return norm(shape(filt(stereo,55,4900),.0026,.23))

@lru_cache(128)
def velvet(n):
    """Ensemble with a slow, dark onset. Oscillator drift is independent per side."""
    t=seconds(4.78)
    z=TAU*hz(n)*t
    channels=[]
    for s in (-1,1):
        a=z*(1+s*.0031)+.23*np.sin(4.62*t+s*.79)
        b=z*(1-s*.0052)+.32*np.sin(2.6*t+s*.87)
        x=np.sin(a)+.72*np.sin(b+.64)
        for k in range(2,9):
            x+=np.sin(a*k+.41)*.84/k+np.sin(b*k+1.4)*.61/k
        channels.append(x)
    x=filt(np.stack(channels,1),132,min(2600,hz(n)*3.2))
    return norm(shape(x,.27,.8))

@lru_cache(384)
def pluck(n,force,slide):
    """The electric low end. Finger damping, gauge inharmonicity and glissandi."""
    t=seconds(2.65)
    f=hz(n)
    z=TAU*f*(t+.009*.125*(1-np.exp(-t/.125))+.045*slide*(1-np.exp(-t/.045)))
    x=np.zeros_like(z)
    for k in range(1,14):
        # String excursion with the pickup a fifth of the way along the scale.
        p=z*k*np.sqrt(1+.00005*k*k)
        x+=np.sin(p+.13*k)*np.sin(.206*np.pi*k)/k*np.exp(-t*(.91+.054*k*k))
    x=np.tanh((1.34+force*.38)*x)
    pick=np.sin(z*19.14+.41*np.sin(z*23))*np.exp(-t*58)
    y=x+(.045+force*.081)*pick
    return norm(shape(filt(y,29,2600),.0017,.12))

@lru_cache(120)
def solo(n,bend):
    """Soft pulse solo with breath, a small scoop and delayed vibrato."""
    t=seconds(3.4)
    f=hz(n)
    pitch=1+bend*.085*np.exp(-t/.042)+.008*np.sin(t*34+.32)*np.clip((t-.18)*3.5,0,1)
    z=TAU*f*np.cumsum(pitch)/SR
    y=np.sin(z+.21*np.sin(z*1.001))
    y+=.43*np.sin(z*2+.032*np.sin(t*7.42))+.18*np.sin(z*3+.4)+.12*np.sin(z*4+.37)
    y+=.08*np.sin(5*z+.81)*np.exp(-t*1.6)
    return norm(shape(filt(y,110,2350),.022,.34))

@lru_cache(1)
def kit():
    d={}
    def put(k,y,lo=44,hi=15000):
        d[k]=norm(shape(filt(y,lo,hi),.0008,.018),.046)
    rng=np.random.default_rng(1927)
    def cloud(t,lo,hi):
        return norm(filt(rng.normal(size=len(t)),lo,hi),.12)
    def take(name,speedup,dur):
        src=next(p for key,p in DRUM.items() if key.startswith(name))
        x=load(src,'drum')[0]
        i=np.argmax(np.abs(x).max(1)>.19)
        return speed(x[max(0,i-55):],speedup,dur).mean(1)
    t=seconds(.46)
    for key,f in [('K',55),('k',66)]:
        z=TAU*(f*t+4.6*.005*(1-np.exp(-t/.005))*f+1.56*(1-np.exp(-t/.026)))
        y=np.tanh(1.6*(np.sin(z)+.18*np.sin(2.004*z+.45)))*np.exp(-t*10.4)
        y+=.33*cloud(t,850,7100)*np.exp(-185*t)
        put(key,y,27,8300)
    for key,p,f in [('S',1.09,193),('s',.937,167),('r',1.47,328),('g',1.29,229)]:
        x=take('Snare2-HitSN_v5' if key=='S' else 'Snare2-HitSN_v3',p,.46)
        t=seconds(.46)[:len(x)]
        z=TAU*f*(t+.014*(1-np.exp(-t/.025)))
        center=np.sin(z)+.52*np.sin(z*1.51)
        wires=cloud(t,2300,13700)
        if key=='r':
            a=take('Claves1_Hit',.76,.46)
            x*=.23
            x[:len(a)]+=a*.62
            wires*=.31
        y=.57*x*np.exp(-t*4.4)+center*np.exp(-t*23.5)*.84+.52*wires*np.exp(-t*15)
        if key in ('S','s'):
            # Double the backbeat with a short clap flam.
            y+=.23*cloud(t,760,8700)*sum(np.exp(-((t-d)/.006)**2) for d in (.012,.024,.031))
        put(key,np.tanh(y*1.16),103)
    for key,p,cut in [('h',1.83,.093),('H',1.52,.156),('o',1.49,.393),('R',.974,.98),('b',.91,1.47),('m',1.21,.16)]:
        src='susCymb1-hit-bell' if key=='b' else 'susCymb1-hitstick_mp' if key in ('R','o') else 'maraca' if key=='m' else 'susCymb1-hitstick_pp'
        x=take(src,p,cut)
        t=seconds(cut)[:len(x)]
        a=.39 if key in ('R','b') else .74
        y=norm(filt(x,2100,16000))*.68+cloud(t,5800,15300)*a
        put(key,y*np.exp(-t*3.5/cut),1450 if key in ('R','b') else 3850,16800)
    for k,p in zip('123',[1.22,.94,.69]):
        x=take('EthnicLargeHand_hit_ff',p,.44)
        t=seconds(.44)[:len(x)]
        z=TAU*144*p*(t+.007*(1-np.exp(-t/.035)))
        y=.46*x+.82*np.sin(z)*np.exp(-t*10.3)
        put(k,y,53)
    for k,p in zip('456',[1.02,.93,1.06]):
        x=take(['Quinto-HitN','Conga-HitN','Tumba-HitN'][int(k)-4],p,.45)
        put(k,x,91)
    return d

class Band(Mix):
    def __init__(self,bars,bpm,seed,loop):
        self.beat=60/bpm
        self.bars=bars
        self.swing=0
        self.shift=0
        super().__init__(self.beat*4*bars,seed,loop)

    def at(self,b):
        return self.beat*(b+(self.swing if b%.5==.25 else 0))
    def note(self,inst,b,n,d,a,pan=0,style=0,spread=0):
        if not a: return
        n+=self.shift
        t=self.at(b)+spread+self.rnd.uniform(-.006,.006)
        a*=self.rnd.uniform(.94,1.04)
        dur=self.beat*d
        if inst=='ep':
            y=reed(n,style)[:frames(dur+.144)].copy()
            u=seconds(len(y)/SR)
            y*= (1+.117*np.sin(TAU*4.37*(u+t)))[:,None].astype('f')
            self.put(t,shape(y,0,.143),a,pan,.41)
        elif inst=='pad':
            x=velvet(n)[:frames(dur+.69)].copy()
            self.put(t-.09,shape(x,0,.71),a,pan,.8)
        elif inst in ('bass','up'):
            y=pluck(n,float(a>.51),style)[:frames(dur+.054)].copy()
            self.put(t,shape(y,0,.075),a*(.55 if inst=='up' else .92),0,.066)
            if inst=='up':
                self.tone('bpizz',t+.004,n,dur+.063,a*.67,-.071,.22,release=.12,v=3,tight=True)
        elif inst in ('lead','echo'):
            x=solo(n,style)[:frames(dur+.08)].copy()
            self.put(t,shape(x,0,.103),a,pan,.53)
            for step in (1,2):
                self.put(t+step*self.beat*.75,x,a*.19**step,(-1)**step*.56,.88)
        else:
            opts={}
            if inst in ('mute','trumpet','flute'):
                opts=dict(attack=.022,release=.086,tight=True,v=style or 1)
            self.tone(inst,t,n,dur,a,pan,.54,**opts)
    def drum(self,k,b,a,pan=0):
        if a<=0: return
        t=self.at(b)
        if k not in 'Kk':
            t+=self.rnd.uniform(-.005,.005)
            if k in 'Ssr': t+=.008
            if k in 'oHRhm': t+=.004
        y=kit()[k]
        self.put(t,y,a*self.rnd.uniform(.957,1.04),pan,.092 if k in 'KkhH' else .42 if k in 'Ss' else .27)

    def rain(self,t,d,a):
        # Split-field rain and occasional droplets landing on a glass roof.
        for p in (-.91,.91):
            x=self.noise.normal(size=frames(d))
            y=filt(x,590,10700)+filt(x,72,640)*2.96
            self.put(t,shape(norm(y),.34,.74),a,p,.16)
        for _ in range(round(d*9)):
            u=seconds(.063)
            f=self.rnd.uniform(1250,5400)
            z=TAU*f*(u-.004*(1-np.exp(-u/.005)))
            y=np.sin(z)*np.exp(-u*110)
            self.put(t+self.rnd.uniform(.08,d-.117),shape(y,.0009,.015),self.rnd.uniform(.44,2.46)*a,self.rnd.uniform(-.86,.86),.41)

    def printmix(self,name):
        y=self.finish(.38,2.04 if self.loop else 2.58)
        # Tape saturation with a very light soft knee. Preserve kick transient.
        y=np.tanh(y*.225)/.225
        target=-17.6 if name=='shop' else -16.6
        if not self.loop: shape(y,.003,1.16)
        rides=None
        if self.loop:
            dbs={'shop':[0,.45,-.2,-1.1,.39,0,.34],
                 'combat':[.28,.55,-.14,-2.1,-.13,1.05,.57],
                 'final':[.76,-.14,.48,-2.51,-1.19,1.17,.65]}[name]
            rides=[]
            for j,v in enumerate(dbs):
                rides.extend([(j*32*self.beat,v),((j+1)*32*self.beat-1.8,v)])
            rides.append((self.length,dbs[0]))
        y=master(y,target,self.loop,rides)
        encode(y,name,'256k')
        print(name, '%.3f s'% (len(y)/SR), 'I %.1f LUFS, LRA %.1f LU, true peak %.1f dBTP' % lufs(y))
        return y
