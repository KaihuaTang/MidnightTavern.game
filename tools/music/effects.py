"""Rooftop foley, ceramic haptics, spectral chimes and the electric cat."""
import json
from studio import *

bank = {}
def sound(name, span, body=.16, wet=.37):
    global m, level_goal, label, space
    if 'label' in globals(): save()
    label = name
    m = Mix(span,seed=207+len(bank)*43)
    level_goal=body
    space=wet

def save():
    assert label not in bank
    x=m.finish(space,min(2.5,m.length*1.1+.4))
    x=shape(x,.0007,min(.23,m.length*.31))
    # Use peak short-term energy. Leave softer interactions in the background.
    x*=level_goal/level(x,.042)
    bank[label]=np.tanh(x/.78)*.78

def burst(t,d,a,lo=170,hi=9800,pan=0,rise=.002,falls=6,wet=.3):
    u=np.arange(frames(d))/SR
    x=filt(m.noise.standard_normal((len(u),2)),lo=lo,hi=hi)
    env=np.minimum(1,u/rise)*np.exp(-falls*(u-rise).clip(0)/d)
    m.put(t,shape(x*(env/rms(x))[:,None],.0006,.007),a,pan,wet)

def ping(t,f,a,d=.29,pan=0,partials=(1,2.005,3.025,5.04),slide=0,wet=.52):
    u=np.arange(frames(d))/SR
    phi=2*np.pi*f*(u+.026*slide*(1-np.exp(-u/.026)))
    wave=0.
    for j,p in enumerate(partials):
        if p*f>17500: continue
        wave+=np.sin(phi*p+j*.5)*np.exp(-(4.5+1.6*j)*u/d)/(j+1)**1.43
    m.put(t,shape(wave,.0015,.015),a,pan,wet)

def bells(notes,t=0,gap=.064,a=.4,d=.64,gl=True):
    for j,n in enumerate(notes):
        p=.38*np.sin(j*1.7)
        at=t+gap*j
        ping(at,hz(n),a,d,p,wet=.88)
        if gl: m.tone('glock',at+.014,n+12,d*.9,a*.21,p*.76,.78,tight=True)
        m.tone('harp',at+.008,n-12,d*1.32,a*.43,-p*.77,.7,tight=True)

def coin(t=0,p=0,f=1730,g=1):
    # Plated coin spins on the counter. Two inharmonic modes split on contact.
    for j,dt in enumerate((0,.095,.157,.192,.214,.229)):
        a=g*(.66**j)
        ping(t+dt,f*(1+.013*j),.43*a,.39,p,(1,1.031,2.63,4.77))
        ping(t+dt,f*.504,.28*a,.24,p,(1,2.83,5.41))
        burst(t+dt,.023,.11*a,2000,13000,p)
        m.hit('wood_click_mp',t+dt,.19*a,p,.14,1.32,.072)

def paper(t,p=0,g=1,size=1):
    # Bend, release, then a softer slap from the trailing edge.
    for j,dt in enumerate((0,.009,.023)):
        a=g*(1,.57,.29)[j]
        burst(t+dt*size,.048*size,a*.37,730/size,6200/size,p)
        ping(t+dt*size,395/size,a*.71,.054*size,p,(1,1.55,2.83),slide=1.02)
    m.hit('slapstick_quiet',t-.003,.26*g,p,.11,1.35/size,.092,hi=5700)
    burst(t-.003,.105*size,g*.16,820,9100,p,rise=.032,falls=5)

def air(t=0,g=.47,d=.27,lo=120,hi=3850,at=.48,p=0):
    m.whoosh(t,d,g,lo,hi,p,at=at)
    m.hit('brick_scrape',t,g*.24,-p,.17,1.18,d,attack=d*at,release=d*(1-at),lo=550)

def thump(t=0,a=1,f=44,pan=0):
    ping(t,f,a,.58,pan,(1,1.99,2.98),slide=2.41,wet=.09)
    m.hit('EthnicLargeHand_hit_ff',t,.42*a,pan,.22,.82,.31)
    burst(t,.15,.23*a,105,520,pan)

def glitter(t=0,g=.16,d=.24):
    for j in range(19):
        dt=m.rnd.uniform(0,d)
        p=m.rnd.uniform(-.81,.81)
        f=hz(m.rnd.choice((81,84,86,88,91,93,96,98,100)))
        ping(t+dt,f,g*m.rnd.uniform(.31,.9),m.rnd.uniform(.1,.57),p,(1,2.64,4.1),wet=.8)

def shatter(t=0,g=.5):
    m.hit('glass_break3',t,g,0,.47,1.03,.53)
    m.hit('glass_break3',t+.016,g*.48,-.3,.54,.63,.65)
    for j in range(13):
        p=m.rnd.uniform(-.9,.9)
        dt=.03+m.rnd.random()**2*.37
        ping(t+dt,m.rnd.uniform(880,3230),g*.42,.19,p,(1,1.48,2.89))
        burst(t+dt,.021,g*.17,2800,11700,p)

def frame(t,g,i,p):
    # Laminated stock over an inset frame. Close midrange travels well
    # through small speakers even when they lose the weight below 100 Hz.
    f=(327,239,278,381,176,204,472,518)[i]
    hard=i in (4,5)
    pitchset=(1,1.6,2.71,4.56,6.89)
    ping(t,f,g*1.03,.15 if hard else .088,p,pitchset,.51,.1)
    ping(t+.004,f*1.53,g*.68,.071,-p,(1,1.28,3.07,5.01),.28,.16)
    m.hit('slapstick_quiet',t,g*.66,p,.16,1.31 if i>5 else .83+i*.055,.071,lo=681,hi=8190)
    burst(t,.043,g*.69,1690,9220,p,rise=.00029,wet=.13)
    # Secondary contact propagates along the opposite edge of the plate.
    offset=.013 if hard else .008
    for j in range(4):
        dt=t+offset+j*.0037
        amp=g*.69**j
        ping(dt,f*3.13+j*79,amp*.52,.063,.27*(-1)**j,(1,1.79,2.66),.19,.13)
        burst(dt,.041,amp*.49,717,4850,-p,wet=.16)
    if hard:
        # The casing flexes back, dislodging chips from the inset.
        m.hit('metal_hit3',t+.018,.39*g,.26,.33,.67,.36,lo=530)
        for j in range(11):
            dt=t+.036+m.rnd.random()**1.58*.22
            f=m.rnd.uniform(650,2840)
            pos=m.rnd.uniform(-.72,.72)
            ping(dt,f,g*.22,.059,pos,(1,2.19,3.74),.19,.33)
            burst(dt,.033,g*.162,960,7050,pos)

def strike(t=0,g=1,i=0):
    f=(65,59,53,69,44,37)[i]
    p=(0,-.14,.09,-.03,.04,-.12)[i]
    frame(t-.001,g*(1.29 if i>=4 else .94 if i!=2 else .71),i,p)
    thump(t,g*.94,f,p)
    m.hit(('slapstick1','slapstick2','Snare2-HitSN_v5','wood_click_mp','EthnicLargeSticks_hit_fff','timpsnaretenor_ff')[i],
          t,g*.42,p,.28,(1,.74,.72,.87,.81,.62)[i],.38,hi=11000)
    m.hit(('LogDrumLo','EthnicLargeMallet','Ratchet1','EthnicLargeHand_hit','BDrumNewhit_v7','gongHit_f')[i],
          t+.01,g*.42,-p,.42,(.7,.9,.59,1.3,.97,.79)[i],.68)
    burst(t,.08,g*.53,430,5000,p)
    burst(t+.016,.21,g*.31,76,1720,-p)
    for j in range(5+i):
        dt=.019+m.rnd.random()**2*.18
        burst(t+dt,.032,g*.11,1250,10300,m.rnd.uniform(-.55,.55))
    if i>=4:
        m.hit('metal_hit7',t+.032,.41*g,.23,.69,.53,.68)
        m.boom(t+.019,g*.69,.93,'F1')

def ui():
    for name,f,d,a in [('hover',729,.105,.048),('click',535,.19,.104),('back',343,.25,.11),('timer',1004,.23,.092),('error',221,.36,.122)]:
        sound(name,d,a,.2)
        ping(.001,f,.5,d*.84,0,(1,2.57,3.08),slide=.09)
        m.hit('wood_click_mp',-.003,.26,0,.13,1.04+f/1600,.09,hi=5500)
        burst(0,.042,.108,880,5800)
        if name=='error': ping(.108,152,.46,.21,0,(1,2,3),.08)
        if name=='back': ping(.056,245,.4,.17)
    sound('focus',.43,.065)
    air(0,.28,.26,550,4100,.35)
    m.hit('windchimes_asc',.025,.09,.15,.61,.9,.36,attack=.03)
    ping(.028,783,.19,.31,-.17)
    for name,r in [('open',1),('close',-1)]:
        sound(name,.49,.104)
        air(0,.3,.24,210,2400)
        paper(.046,0,.3)
        bells([64,71][::r],.029,.052,.26,.27,False)
    sound('pick',.46,.125)
    paper(.003,.1,.53)
    air(.009,.29,.195)
    bells([74,81],.017,.073,.38,.33,False)
    sound('shuffle',.8,.133)
    air(0,.2,.62)
    for k in range(18):
        paper(.012+.36*(k/18)**.89,m.rnd.uniform(-.6,.6),m.rnd.uniform(.23,.48),m.rnd.uniform(.83,1.28))
    paper(.426,0,.86,1.51)
    thump(.431,.54,83)
    sound('deal',.34,.097)
    air(0,.33,.181)
    paper(.085,.24,.53,1.15)
    sound('draw',.51,.122)
    paper(.01,-.3,.64)
    air(.004,.3,.222)
    paper(.14,.32,.46)
    ping(.16,659,.36,.33,.21)
    sound('buy',.74,.145)
    paper(.006,-.21,.54)
    air(0,.22,.24)
    coin(.063,.24,1420,.89)
    bells([69,76],.071,.072,.28,.42,False)
    sound('coin',.57,.126)
    coin()
    sound('sell',.69,.127)
    air(0,.25,.21)
    paper(.012,.22,.45)
    for j in range(3): coin(.09+.072*j,-.37+.28*j,1250+j*246,.92-j*.19)
    sound('deploy',.65,.16)
    air(0,.32,.143,115,1750,.35)
    paper(.053,.11,.84,1.43)
    thump(.052,.98,63)
    m.hit('LogDrumLo',.043,.38,-.2,.41,.87,.34)
    burst(.096,.28,.16,170,2200)
    sound('swap',.39,.117)
    air(0,.24,.21,240,4100,.39,-.31)
    paper(.018,-.4,.53)
    paper(.129,.34,.54,1.34)
    sound('select',.73,.129)
    bells([69,73,76,83],.009,.056,.34,.52)
    thump(.002,.59,87)
    sound('ready',.92,.15)
    m.hit('EthnicLargeSticks',0,.53,0,.32,1.41,.3)
    bells([62,69,76],.003,.103,.67,.63)
    air(.06,.23,.31)
    sound('cat',.87,.133)
    # A powered-up chirrup, voiced with a pair of moving formants.
    u=np.arange(frames(.54))/SR
    f=np.interp(u,[0,.11,.17,.38,.54],[395,660,715,513,346])+5*np.sin(46*u)
    z=np.cumsum(2*np.pi*f/SR)
    x=np.sin(z)+.44*np.sin(2*z)+.21*np.sin(3*z+.7*np.sin(28*u))
    x+=filt(signal.sawtooth(z),965,1620)*2.3
    m.put(0,shape(x,.053,.24),.33,.04,.53)
    ping(.13,1397,.21,.23,.43)
    ping(.353,987,.17,.21,-.43)
    glitter(.23,.06,.25)

def events():
    for name,ns,step,span in [
        ('upgrade',[59,62,66,69,74],.078,1.29),
        ('triple',[57,64,69,71,76,81,83],.079,1.85),
        ('discover',[69,76,83,81,88],.103,1.77),
        ('gold',[76,81,85,90],.067,1.23),
        ('jackpot',[62,69,76,78,81,85,88,90],.075,1.79),
        ('combo',[71,74,78],.058,.81),
        ('win',[62,66,69,76],.071,1.36),
        ('lose',[65,60,57,52],.116,1.28),
        ('shop',[69,76,83],.143,1.21),
        ('round',[57,64,71],.09,1.03)]:
        sound(name,span,.16 if span>1.26 else .137,.5)
        big=name in ('triple','jackpot','win','upgrade')
        air(0,.32,.43,162,2680)
        off=step*(len(ns)-1)
        bells(ns,.014,step,.48,.74,True)
        thump(.003,.69,73)
        if big:
            m.hit('BellTree_Stroke1',.128,.16,-.26,.71,1.5,span-.17)
            m.hit('susCymb1-hit_mp',off,.13,.4,.38,1.47,.7)
            thump(off,.87,54)
            for i,n in enumerate((50,57,66)):
                m.tone('stacc' if i else 'blast',off+.014*i,n,.57,.173,-.14+.14*i,.67,v=2)
        if name in ('discover','triple','combo','gold','jackpot'): glitter(.095,.22,off+.13)
        if name in ('gold','jackpot'):
            for j in range(5): coin(.083*j,m.rnd.uniform(-.48,.48),1275+j*110,.43)
        if name=='shop': m.hit('Fing_Cymb',.029,.22,.2,.47,1.24,.85)
        if name=='lose': m.hit('gongHit_p',.064,.25,0,.39,.81,1.04)
    sound('battle',1.46,.195,.4)
    strike(.004,.74,4)
    m.hit('Anvil_Hit',.026,.16,.21,.49,.82,.96)
    for dt,a in [(0,.23),(.189,.15),(.287,.19),(.372,.28)]:
        m.hit('Snare2-HitSN_v5',dt,a,-.22,.51,.92,.26)
        m.tone('blast',dt,50,.48,a,.2,.39,tight=True)
        m.tone('stacc',dt,69 if dt<.37 else 74,.51,a*.89,-.1,.38,tight=True)
    m.boom(.371,.77,1.07,'D2')

def melee():
    for i,name in enumerate(('hit','hit2','hit3','hit4','heavy','heavy2')):
        sound(name,.63 if i<4 else 1.08,.191 if i<4 else .218,.31)
        strike(.003,1,i)
    for i in (0,1):
        sound('light'+('2' if i else ''),.39,.147,.25)
        frame(.001,.76,i+6,.08-.16*i)
        m.hit(['wood_click_mp','LogDrumHi'][i],.002,.48,0,.23,.85,.183)
        burst(.002,.066,.47,426,8100)
        burst(.006,.17,.26,130,1660)
        thump(.007,.89,97+17*i)
    sound('multi',.82,.183,.32)
    for i,t in enumerate((.002,.079,.181)): strike(t,.54+.18*i,i)
    sound('thud',.64,.19,.27)
    frame(0,.74,1,0)
    thump(.002,1,52)
    m.hit('BDrumNewhit_v5',.001,.42,0,.24,1.29,.57)
    sound('hero',1.26,.22,.39)
    strike(.004,.83,5)
    m.hit('metal_hit2',.009,.37,-.21,.45,.64,.75)
    shatter(.046,.31)
    m.boom(.04,.93,1.18,'G1')
    sound('major',1.93,.235,.47)
    strike(.002,1,4)
    strike(.063,.63,5)
    m.hit('cymbal-crash1_ff',.003,.23,.16,.67,.71,1.61)
    m.hit('gongHit_f',.036,.51,-.2,.67,.53,1.63)
    shatter(.059,.29)
    burst(.14,1.31,.37,82,1940)
    sound('slam',1.23,.213)
    paper(.003,.18,.93,1.53)
    strike(.009,.87,4)
    m.hit('BrakeDrum1',.019,.28,-.24,.39,.54,.85)
    for j in range(2):
        sound(('rush','rush2')[j],.36+.076*j,.147,.29)
        burst(.001,.09,.12,373,2910,.06,.012)
        air(.002,.58,.251+.032*j,98-j*17,3660-j*1535,.34,j*.32-.16)
        ping(.022,81+23*j,.69,.23,-.24,(1,1.93),2.7)
        burst(.011,.16,.31,183,1450,.21,.048)
    sound('shield',.94,.168)
    m.hit('Anvil_Hit',.004,.37,-.14,.32,1.13,.47)
    m.hit('Fing_Cymb',.001,.19,.14,.62,.72,.76)
    thump(0,.77,82)
    # Contact point, elastic buckling, then the intact crown still ringing.
    ping(0,293,.73,.18,0,(1,1.72,3.57,5.36),1.04,.21)
    for p in (-.52,.52):
        ping(.023,1174+7*p,.21,.75,p,(1,1.015,2.86),-.11,.63)
        burst(.009,.163,.121,1140,8170,p,.016)
    for i,f in enumerate([587,880,1318]):
        ping(.008+i*.02,f,.47,.68,.13*i,(1,2.12,2.76))
    sound('glass',.94,.177)
    thump(.004,.68,75)
    shatter(.002,.62)
    m.hit('glass_break3',.023,.39,.34,.62,.73,.71,start=.13,lo=310)
    for t,p in [(.073,.41),(.102,-.57),(.239,-.36),(.36,.55)]:
        ping(t,m.rnd.uniform(974,2140),.187,.39,p,(1,1.007,2.71))
        burst(t,.036,.136,1030,8300,p)
    burst(.002,.087,.34,1240,10500)
    sound('death',.85,.164)
    m.hit('chain_grind',.003,.32,-.22,.39,.88,.31)
    m.hit('brick_scrape',.026,.42,.13,.47,.61,.51)
    thump(.018,1.04,48)
    air(.005,.39,.44,73,890,.27)
    burst(.006,.27,.46,178,4300)
    for j in range(8):
        t=.033+.32*m.rnd.random()**2
        paper(t,m.rnd.uniform(-.69,.69),.24,1.34+m.rnd.random()*.52)

def arcana():
    for name,notes,d,pace in [
        ('freeze',[71,76,83],.95,.068),('ice',[86,83,81],.84,.057),('thaw',[81,74,64],.77,.046),
        ('heal',[62,69,74,78],1.16,.082),('buff',[64,71,76],.81,.053),('debuff',[70,64,58],.85,.085),
        ('summon',[52,59,66,71],1.08,.077),('rebirth',[57,64,71,76,81],1.4,.075),
        ('spell',[64,69,76,83],1.01,.059),('ability',[57,61,68,73],1.13,.085),
        ('portal',[50,57,64,69,76,83],1.6,.098)]:
        sound(name,d,.145,.49)
        bells(notes,.033,pace,.39,.62,name not in ('heal','debuff'))
        air(0,.27,d*.54,144,3450,.31)
        thump(.002,.61,67)
        if name in ('freeze','ice','thaw'):
            if name=='thaw': shatter(.023,.27)
            m.hit('glass_break3',0,.24,.26,.47,1.33,.38,reverse=True)
            burst(0,.47,.12,5200,15500,0,.11)
            glitter(.014,.12,.29)
        elif name in ('buff','heal','rebirth'):
            m.hit('windchimes_asc',.017,.14,.27,.48,1.5,d*.65)
            glitter(.038,.128,d*.5)
        elif name=='debuff':
            m.hit('vibraring3',.067,.33,-.16,.62,.65,.51)
        else:
            m.hit('zap7',.002,.21,-.13,.58,.67,.53)
            m.hit('susCymb1-bow',.003,.11,.28,.71,1.42,d*.74,start=.48,attack=.112)
            burst(.054,.26,.19,310,4600)
            glitter(0,.13,.39)
        if name in ('rebirth','portal','summon'):
            m.boom(.19,.63,d*.72,'A1')
            m.hit('gongHit_p',.19,.22,-.13,.73,1.23,d*.72)
            air(.061,.32,.53,83,1312,.35)
        if name=='portal':
            # Four ascending air pockets breaking through the cat's portal.
            for i,f in enumerate((237,382,526,832)):
                t=.09+i*.071
                pos=.49*np.cos(i*2.07)
                ping(t,f,.57,.117,pos,(1,2.06,3.11),-.59,.59)
                m.hit('bubbles2',t,.233,-pos,.63,1.24+.16*i,.189,start=.174*i)
            m.hit('windchimes_asc',.111,.198,.33,.72,1.08,.78,reverse=True)
            m.hit('bubbles4',.526,.329,-.26,.47,.83,.742)
            air(.54,.22,.87,98,1190,.28)
    sound('undead',1.17,.159,.57)
    m.hit('gongscrape_pp',.007,.29,.26,.63,.63,.94,start=.89,attack=.07)
    m.hit('chain_grind',.01,.49,-.18,.28,.68,.54)
    m.hit('alien5',.06,.29,.13,.71,.51,.81,start=2.86,attack=.13)
    thump(.006,.97,49)
    ping(.031,98,.38,.76,-.19,(1,1.08,2.07,2.66),.7)
    sound('poison',.83,.151)
    thump(.002,.82,62)
    m.hit('bubbles2',.002,.37,-.31,.48,1.31,.5)
    m.hit('bubbles4',.071,.28,.23,.31,.75,.51)
    for j in range(12):
        ping(m.rnd.uniform(.009,.47),m.rnd.uniform(235,808),.34,.088,m.rnd.uniform(-.52,.52),(1,1.96),-.64)
    for j,name in enumerate(('fire','burn')):
        sound(name,1.12-.24*j,.175,.43)
        thump(.005,.87,57)
        air(.006,.57,.51,61,1920,.21)
        burst(.002,.79,.34,74,1250,0,.061)
        burst(.004,.62,.19,1400,8700)
        for _ in range(52):
            dt=m.rnd.uniform(0,.61)
            burst(dt,m.rnd.uniform(.009,.035),m.rnd.uniform(.09,.34)*(1-dt),800,9500,m.rnd.uniform(-.72,.72))
        if not j: strike(.034,.35,4)
    for j,name in enumerate(('spark','lightning')):
        sound(name,.49+.55*j,.146+j*.044)
        thump(.007,.61+.4*j,87-j*36)
        m.hit('zap1',.003,.25,.18,.34,1.29,.37)
        for k in range(6+j*5):
            dt=m.rnd.uniform(.004,.22+j*.15)
            burst(dt,.038,.21,1800,13500,m.rnd.uniform(-.71,.71))
            ping(dt,m.rnd.uniform(400,1190),.27,.064,m.rnd.uniform(-.4,.4),(1,1.91,3.12),2.07)
        if j:
            strike(.039,.64,3)
            m.hit('metal_hit3',0,.27,.19,.62,.56,.77)
            burst(.068,.74,.33,137,1485)

def voice(t,d,pitches,formants,a,rough=.26,pan=0):
    """A voiced throat with a turbulent airstream and independent resonances."""
    u=np.arange(frames(d))/SR
    drift=np.interp(u,np.linspace(0,d,len(pitches)),pitches)
    air=m.noise.normal(size=len(u))
    drift*=1+.037*np.sin(76*u)+rough*.083*air
    z=np.cumsum(drift)*2*np.pi/SR
    src=signal.sawtooth(z+.32*np.sin(z*.501),.25)+rough*air
    y=0.
    for j,f in enumerate(formants):
        part=filt(src,f*.84,f*1.19,3)
        y+=part/(rms(part)+1e-6)*(.59**j)
    y*=1+.31*np.sin(138*u)
    m.put(t,shape(y,.024,d*.58),a,pan,.46)

def tribe_cues():
    sound('beast',.72,.135)
    voice(.003,.43,[87,132,147,91,68,52],[253,560,1280],.38)
    m.hit('EthnicLargeHand_hit_mp',.003,.35,-.27,.35,1.07,.26)
    for j in range(3):
        burst(.062+.062*j,.081,.16,390,3930,.27-.24*j)
    sound('mech',.73,.136)
    for j,at in enumerate([.002,.068,.151]):
        m.hit('Ratchet1-Crank',at,.26,-.27+j*.22,.21,1.37-.26*j,.089,start=.04*j)
        ping(at,447-85*j,.41,.12,-.17+j*.17,(1,1.32,2.69),.32)
    m.hit('metal_hit2',.174,.38,.25,.38,.84,.38)
    thump(.168,.71,73)
    ping(.211,1480,.24,.17,.04)
    sound('dragon',1.02,.152,.42)
    voice(.017,.71,[77,93,129,132,106,65,45],[161,418,747,2050],.36,.32)
    voice(.056,.49,[132,185,214,127,71],[317,711,1660],.132,.38,-.29)
    thump(.003,.88,46)
    air(.024,.37,.59,83,1670,.29)
    burst(.061,.66,.26,220,4900,0,.15)
    sound('elf',.92,.121,.53)
    for j,n in enumerate([57,64,69,71,76]):
        m.tone('harp',j*.041,n,.56,.28,j*.17-.36,.75,tight=True)
    m.tone('flute',.084,81,.28,.142,.19,.89,v=1)
    m.hit('windchimes_asc',.001,.131,-.29,.52,1.31,.64)
    glitter(.076,.093,.39)
    sound('demon',.87,.143,.45)
    voice(.003,.51,[49,64,74,53,47],[119,183,443,1140],.38,.46)
    m.hit('gongscrape_pp',.006,.26,.31,.47,.63,.51,start=1.13)
    m.hit('chain_grind',.041,.36,-.23,.32,.79,.41)
    ping(.04,47,.61,.69,-.13,(1,1.512,3.012,4.139),1.7)
    sound('elemental',.81,.132)
    air(.001,.34,.39,290,4800,.33)
    for j,n in enumerate([74,81,88,90]):
        ping(.013+j*.043,hz(n),.38,.56,(-1)**j*.24,(1,1.006,2.81,4.12),.014)
    glitter(.091,.146,.36)
    m.hit('vibraring1',0,.18,.21,.56,1.5,.37)
    sound('deep',.94,.14,.48)
    voice(.013,.56,[158,211,243,178,112,81],[211,387,632],.217,.056)
    thump(.003,.63,47)
    m.hit('bubbles4',.003,.24,.27,.44,.81,.47)
    m.hit('bubbles2',.122,.19,-.31,.36,1.41,.36)
    burst(.062,.64,.129,89,560,0,.15)
    ping(.118,464,.27,.63,.08,(1,2.002,3.007),-.077,.86)
    sound('anomaly',.82,.136,.39)
    # Digital offset of the attack in a narrowing stereo staircase.
    for j,dt in enumerate((0,.073,.129,.174,.201,.219)):
        p=(-1)**j*(.47-.063*j)
        m.hit('zap7',dt,.25,p,.16,.66+.11*j,.067,reverse=j%2)
        ping(dt,392+47*j,.28,.083,p,(1,2.1,2.67),-.36)
    m.hit('susCymb1-bow',0,.19,.27,.34,1.14,.21,start=.76,reverse=True)
    thump(.218,.67,63)
    ping(.221,587,.41,.43,-.13,(1,1.014,2.12),1.1)
    sound('taunt',.71,.154)
    m.hit('Anvil_Hit',.003,.26,-.26,.48,.76,.42)
    m.hit('BrakeDrum1',.117,.39,.18,.3,.69,.44)
    thump(.002,.71,62)
    thump(.12,.97,71)
    sound('cleave',.72,.172)
    air(0,.61,.27,156,5170,.26,-.19)
    m.hit('metal_hit7',.057,.32,.29,.37,1.21,.47)
    strike(.098,.69,1)
    burst(.124,.24,.26,622,6500,.49)
    sound('devour',.81,.166)
    air(0,.59,.27,83,1450,.57)
    voice(.019,.38,[72,114,142,76,41],[173,332,683],.27,.42)
    m.hit('bubbles4',.006,.24,.27,.33,1.17,.31)
    m.hit('brick_scrape',.14,.27,-.27,.35,.86,.32)
    strike(.152,.73,0)
    sound('double',.62,.17)
    strike(.003,.72,3)
    strike(.164,.93,0)
    save()

def export():
    pad=np.zeros((frames(.14),2),dtype=np.float32)
    parts=[pad]
    table={}
    pos=len(pad)
    for name,x in bank.items():
        table[name]=[round(pos/SR,6),round(len(x)/SR,6)]
        parts.extend((x,pad))
        pos+=len(x)+len(pad)
    encode(np.concatenate(parts),'sfx','256k')
    body=',\n'.join(f'  {k}: {json.dumps(v)}' for k,v in table.items())
    (ROOT/'src/data/sounds.js').write_text('// Generated by tools/music/effects.py. [offset, length] in seconds.\nexport const SFX = {\n'+body+'\n};\n')
    print(len(table),'cues',pos/SR,'seconds')

if __name__=='__main__':
    ui()
    events()
    melee()
    arcana()
    tribe_cues()
    export()
