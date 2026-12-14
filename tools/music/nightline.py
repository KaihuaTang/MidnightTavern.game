"""Night Line 79, the title band and rhythm sections for the picture score."""
import numpy as np
from band import kit, pluck, solo, seconds, TAU
from studio import frames, hz, shape, pitch, filt
from ensemble import Session, CELLO, SECOND, FIRST, VIOLA, BASS


TITLE = '''
    d dC Bb As d dC g X
    g C F Bb e As d7 d7
    Bb C d dC Bb g As X
    D AC b bA G DF e A
    e bF G A Bb C As X
    d7 dC Bb G g Bb As x
'''

# Ruler positions for the four drummers' feels. Each kick gets an
# independent bass note length. 0, 7 and 12 are intervals above the
# written bass. '>' anticipates the next bass by a chromatic approach.
POCKET = {
    'roof':[
        '0/0/3 3/12/2 6/0/2 8/0/2 11/7/2 14/>/2',
        '0/0/5 5/12/1 6/7/2 9/0/3 12/12/2 15/>/1',
        '0/0/3 4/7/2 6/12/2 8/0/3 11/12/2 14/7/2',
        '0/0/5 6/7/2 8/12/2 11/7/2 14/>/2'],
    'rail':[
        '0/0/3 3/0/2 6/12/2 8/0/2 10/12/1 11/0/2 14/7/2',
        '0/0/2 2/12/1 5/7/1 6/0/2 8/12/2 10/7/2 13/0/2 15/>/1',
        '0/0/3 3/12/1 4/0/2 6/7/1 7/0/2 10/12/2 12/0/2 14/7/2',
        '0/0/2 2/12/1 3/0/2 6/0/2 8/12/2 11/0/2 14/>/2'],
    'slow':[
        '0/0/7 7/12/2 10/7/3 14/0/2',
        '0/0/6 6/7/2 10/12/4 15/>/1'],
    'brawl':[
        '0/0/3 3/12/1 4/0/2 6/0/2 8/0/2 10/12/1 11/0/2 13/7/1 14/0/2',
        '0/0/2 2/12/1 4/0/3 7/12/1 8/0/2 10/7/2 12/0/2 14/12/2',
        '0/0/3 3/12/1 4/0/1 5/0/2 7/7/1 8/0/2 10/12/2 12/0/2 14/7/2',
        '0/0/2 2/12/1 4/0/2 6/0/2 8/0/3 11/7/2 14/>/2']
}
KICK = {
    'roof':[(0,6,10),(0,6,9,12),(0,3,8,11),(0,6,8,14)],
    'rail':[(0,3,6,8,11,14),(0,2,6,10,13),(0,3,7,10,12),(0,3,6,8,11)],
    'slow':[(0,7,10),(0,6,10)],
    'brawl':[(0,3,6,8,11,14),(0,2,7,8,12),(0,5,7,10,12),(0,4,6,8,11,14)]
}


def drum(m,b,s,k,g,pan=0):
    lag = 0
    if k not in 'Kk':
        lag = m.rnd.uniform(-.004,.005)
        if k in 'Ssrg':
            lag += .009
        if k in 'oHh':
            lag += .004
    wet = .093 if k in 'KkHh' else .39 if k in 'Ss' else .24
    m.put(m.at(b,s)+lag,kit()[k],g*m.rnd.uniform(.948,1.029),pan,wet)


def pocket(m,b,feel,g=1,fill=0,stop=16):
    j=b%len(POCKET[feel])
    root=m.voices[b][0]
    nxt=m.voices[(b+1)%m.bars][0]
    soft=feel=='slow'
    tight=feel in ('rail','brawl')
    def play(s,k,v,p=0):
        if s<stop:
            drum(m,b,s,k,g*v,p)
    kicks=KICK[feel][j]
    for s in kicks:
        play(s,'k' if soft else 'K',.92 if not s else .62 if s-1 in kicks else .79)
    for s in ([8] if soft else [4,12]):
        play(s,'s' if soft else 'S' if tight else 's',.69 if tight else .54,.038)
        if feel=='brawl' and s<stop:
            m.hit('EthnicLargeSticks_hit_mf',m.at(b,s)+.017,.184*g,-.28,.58,.89,.37)
    if b%2 and not soft:
        play(3,'g',.104,-.19)
        play(9,'g',.123,-.13)
    for s in range(0,16,2):
        if s>=12 and fill==2:
            continue
        if soft:
            play(s,'R' if s%4==0 else 'm',.093 if s%4==0 else .071,.42)
        else:
            opened=s==14 and b%2==0 or s==6 and b%4==1
            play(s,'o' if opened else 'H' if s%4==0 else 'h',.119 if opened else .089 if s%4==0 else .064,-.43)
            if tight:
                play(s+1,'m',.052 if s%4 else .069,.52)
                if s%4==2 and b%2:
                    play(s+1,'h',.069,-.39)
    if not tight and not soft:
        play(5,'5',.165,.49)
        play(11,'4',.13,-.44)
        play(14,'6',.186,.34)
    if fill:
        for s,k,v,p in ([(11,'g',.19,-.13),(13,'1',.26,-.42),(14,'2',.33,.06),(15,'3',.44,.31)]
                       if fill==1 else [(10,'S',.36,0),(11,'1',.31,-.41),(12,'S',.59,.03),
                                        (13,'2',.36,-.24),(13.5,'2',.21,-.21),(14,'3',.42,.18),
                                        (15,'3',.58,.46)]):
            play(s,k,v,p)
    for item in POCKET[feel][j].split():
        s,interval,d=item.split('/')
        s=int(s)
        if s>=stop:
            continue
        n = nxt+1 if interval=='>' else root+int(interval)
        # Keep inversions of the written harmony intact above slash bass.
        if interval=='7' and m.chords[b] in ('bA','AC','DF','dC','bF'):
            n = m.voices[b][1]
        d = min(int(d),stop-s)*m.unit
        amp = g*(.664 if not s else .54 if int(d/m.unit)>=2 else .439)
        y = pluck(n,int(tight),-.39 if interval=='>' else 0)[:frames(d+.041)].copy()
        t = m.at(b,s)+(.006 if s not in kicks else 0)
        m.put(t,shape(y,0,.069),amp,0,.071)
        if not tight:
            m.tone('bpizz',t+.007,n,d+.086,.45*amp,-.08,.23,v=3,release=.115,tight=True)
        else:
            # Parallel octave fuzz rides above the kick.
            u=seconds(d+.04)
            phase=TAU*hz(n)*u
            wave=np.tanh(2.47*(np.sin(phase)+.34*np.sin(phase*2+.21)))*np.exp(-u*1.8)
            m.put(t,shape(filt(wave,49,1330),.008,.071),amp*.52,0,.09)


def train(m,b,g,stop=16):
    # Short bows 3+3+2 against the drum kit's backbeat.
    a=m.voices[b]
    for j,s in enumerate([0,2,3,5,6,8,10,11,13,14]):
        if s>=stop:
            return
        strong=s in (0,3,6,8,11,14)
        n=a[[2,4,3,4,2,3,4,2,4,3][j]]
        while n<61:
            n+=12
        m.play('vshort',b,s,n,1.83,g*(1.05 if strong else .57),-.47,wet=.44)
        if strong:
            m.play('cshort',b,s,a[0]+12,2.26,g*1.37,.37,wet=.41)
    if b%2==1 and stop==16:
        m.play('vshort',b,15,a[4]+12,1.42,g*.59,-.33)


def stabs(m,b,steps,g):
    for s in steps:
        a=m.voices[b]
        m.play('blast',b,s,a[0]+12,3.16,g,.31,v=3,wet=.51)
        m.play('hornstab',b,s,a[3],3.28,g*.91,-.32,v=2,wet=.52)
        m.play('stacc',b,s,a[4]+12,2.73,g*.84,-.15,v=2,wet=.49)


def answer(m,b,n,step,d,g,p):
    # A short non-tempered scoop into a deliberately dry analogue reply.
    y=solo(pitch(n),-.69)[:frames(m.unit*d+.126)].copy()
    m.put(m.at(b,step),shape(y,0,.127),g,p,.39)
    m.put(m.at(b,step+3),y,g*.153,-p,.81)


def blow(m,b,s=0,g=1,n=None):
    t=m.at(b,s)
    drum(m,b,s,'K',g*.636)
    m.hit('BDrumNewhit_v7',t,g*.456,-.05,.56,.857,1.64)
    m.hit('EthnicLargeMallet',t+.012,g*.48,.28,.53,.76,.84)
    m.hit('EthnicLargeSticks_hit_fff',t+.017,g*.292,-.39,.63,1.15,.81)
    m.hit('BrakeDrum1_Hammer',t+.009,g*.147,-.28,.52,.82,.94,hi=4300)
    m.boom(t,.82*g,1.62,n or m.voices[b][0],1.64)


SIGNAL = '''
    D5:3! A4:2 -:1 E5:4 F5:2 E5:2 C5:2 |
    D5:5 A4:2 C5:1 -:2 E5:3 D5:3, |
    -:2 F5:3 D5:1 C5:2 A4:3 Bb4:2 D5:3 |
    E5:6 -:2 D5:3 B4:1 A4:3 -:1
'''
RUN = '''
    F5:3! D5:2 C5:1 -:2 A4:3 C5:2 D5:3 |
    E5:4 G5:2 E5:2 D5:3 C5:1 B4:2 G4:2 |
    A4:3 D5:1 E5:2 F5:2 A5:4 E5:2 F5:2 |
    E5:4 C5:2 D5:5 -:3 A4:2 |
    Bb4:3 D5:2 F5:1 -:2 A5:3 F5:2 D5:3 |
    G5:4 F5:2 D5:2 Bb4:3 A4:1 G4:2 Bb4:2 |
    B4:2 D5:2 E5:3 A5:1 -:2 G5:2 E5:2 D5:2 |
    C#5:7 -:1 A4:3 C#5:1 E5:2 C#5:2
'''


def ignition(m):
    # Front-of-house bell and ignition. The station's three speaking
    # pitches are the first three notes of the horn section's answer.
    m.rain(-.54,9.79,.014)
    m.play('bell',0,0,'D5',21,.261,.36)
    m.play('bell',0,6,'E5',13,.136,-.36)
    m.phrase(0,'horn',SIGNAL,.29,-.21,-12,v=2)
    m.phrase(0,'mute',SIGNAL,.239,.14)
    m.phrase(0,'piano',SIGNAL,.244,.031,v=2)
    m.sustain(0,[CELLO,VIOLA],[2,3],[.154,.131,.172,.166],v=2)
    blow(m,0,g=.84)
    for b in range(4):
        pocket(m,b,'slow',.678+.071*b)
        m.chord('keys',b,0,8,.143)
        m.chord('keys',b,10,4,.131,(2,3,4))
    m.rise(4,1.23,.214)
    m.crash(4,0,.221)
    m.phrase(4,'trumpet','''
       D5:3! A4:2 -:1 E5:4 F5:2 A5:3 G5:1 |
       E5:3 D5:1 C5:2 A4:2 -:2 C5:2 D5:2 E5:2 |
       F5:3 D5:1 Bb4:2 G4:2 D5:3 F5:1 A5:2 G5:2 |
       E5:4 C#5:2 A4:4 -:6
    ''',.296,.12,v=2)
    for b in range(4,8):
        stop=12 if b==7 else 16
        pocket(m,b,'rail',.916,1 if b==6 else 0,stop)
        train(m,b,.139,stop)
        stabs(m,b,[0,6] if b==7 else [0,6,11],.148)
    answer(m,7,'E4',10,2,.21,-.21)
    m.hit('Ratchet1-Crank',m.at(7,12),.121,-.24,.27,1.13,.27)
    m.hit('wood_click_mp',m.at(7,15),.209,.31,.21,.91,.117)


def counter(m):
    # Percussion drops onto the small kit. The muted solo is dry against
    # a stereo pair of brushed cymbals and the coin-like piano answers.
    m.phrase(8,'mute','''
        -:2 D4:2 G4:2 A4:3 Bb4:2 D5:3 F5:2 |
        E5:3 G5:1 E5:2 D5:3 C5:2 -:5 |
        A4:2. -:1 C5:2 A4:1 G4:2 E4:3 G4:1 A4:4 |
        D5:5 -:1 C5:2 A4:3 -:5 |
        -:2 B4:2 E5:3 F#5:1 G5:4 E5:2 D5:2 |
        B4:3 A4:1 G4:2 E4:2 A4:4 -:2 G4:2 |
        F4:2. A4:2. D5:3 E5:1 -:2 C5:2 A4:2 F4:2 |
        D4:6 -:10
    ''',.349,.087)
    for b in range(8,16):
        pocket(m,b,'roof',.885,2 if b==15 else 1 if b==11 else 0)
        for s,d in ([(0,4),(6,3),(11,4)] if b%2==0 else [(0,6),(9,2),(14,2)]):
            m.chord('keys',b,s,d,.189,(2,3,4,5),roll=.008,v=2)
        if b in [9,11,13]:
            for s,k in [(11,3),(12,4),(14,5)]:
                answer(m,b,m.voices[b][k]+12,s,1.72,.206,-.31)
    m.phrase(15,'piano','-:4 F4:2 A4:2 D5:2 E5:2 F5:3 A5:1',.278,.12)
    m.sustain(12,[SECOND,FIRST],[3,4],[.079,.089,.121,.149])
    m.rise(16,2.17,.197)


def express(m):
    m.crash(16,0,.216)
    m.crash(20,0,.184)
    m.phrase(16,'violin',RUN,.242,-.37,v=2)
    m.phrase(16,'horn',RUN,.209,-.16,-12,v=2)
    m.phrase(16,'trumpet',RUN,[.151,.166,.182,.131,.192,.197,.228,.214],.196,v=2)
    m.sustain(16,[CELLO,VIOLA],[2,3],[.149,.151,.142,.121,.13,.146,.14,.124],v=2)
    for b in range(16,24):
        stop=12 if b==23 else 16
        pocket(m,b,'rail',.96,1 if b==19 else 0,stop)
        train(m,b,.138,stop)
        stabs(m,b,[0,6] if b%2==0 else [3,8,11],.132)
    m.hit('BellTree_Stroke1',m.at(23,9),.157,.59,.81,1.16,2.34)


def letter(m):
    m.phrase(24,'piano','''
        D5:5 A4:3 E5:6 F#5:2 |
        E5:6 C#5:2 A4:5 B4:3 |
        D5:4 F#5:2 B5:5 A5:3 F#5:2 |
        E5:4 D5:6 -:6 |
        B4:3 A4:1 G4:4 D5:6 E5:2 |
        F#5:5 A5:3 F#5:5 -:3 |
        G5:3 F#5:1 E5:3 B4:1 -:2 D5:3 F#5:3 |
        E5:8 C#5:4 A4:4
    ''',.337,.114)
    m.phrase(26,'clarinet','-:8 F#4:4 A4:4 | D5:5 A4:3 F#4:4 D4:4 | G4:6 -:10',.17,-.094)
    m.play('box',24,0,'D5',13,.132,.48)
    m.play('box',24,8,'E5',13,.116,-.36)
    m.sustain(24,[CELLO,VIOLA,SECOND],[0,3,4],[.141,.12,.126,.119,.137,.143,.151,.163])
    for b in range(24,32):
        m.play('piano',b,0,m.voices[b][0],14,.232)
        m.chord('harp',b,4,9,.124,(2,3,4),roll=.127)
        if b>=28:
            pocket(m,b,'slow',.557+.056*(b-28))
    m.rise(32,1.46,.154)


def rush(m):
    # Break the ostinato into pairs of sixteenths and exchange the
    # pitch order between desks as the harmony slips back into D minor.
    m.phrase(32,'horn','''
        B3:4 G3:2 E3:2 F#3:4 G3:4 |
        A3:3 B3:1 D4:4 F#4:6 E4:2 |
        D4:4 B3:2 G3:2 A3:4 B3:4 |
        C#4:6 A3:2 E4:4 -:4 |
        F4:4 D4:2 Bb3:2 C4:4 D4:4 |
        E4:3 G4:1 E4:4 D4:5 C4:3 |
        B3:3 D4:1 E4:4 A4:5 G4:3 |
        E4:4 C#4:2 A3:4 -:6
    ''',.262,-.21,v=2)
    m.sustain(32,[BASS,VIOLA],[0,3],[.117,.126,.141,.159,.181,.183,.19,.171])
    m.sustain(36,[FIRST],[5],[.103,.12,.137,.143])
    for b in range(32,40):
        stop=12 if b==39 else 16
        train(m,b,.116+(b-32)*.012,stop)
        pocket(m,b,'slow' if b<36 else 'brawl',.616+(b-32)*.051,1 if b==35 else 0,stop)
        if b>=36:
            for s in range(0,stop,2 if b<38 else 1):
                drum(m,b,s,'g',.091+(b-36)*.048+s*.009,.13)
            stabs(m,b,[0,6,11],.151)
    m.rise(40,3.66,.233)
    m.hit('Snare2-rollSN_v5',m.at(38),.19,.2,.57,1.01,3.96,attack=3.4)
    blow(m,39,8,.64)


def doors(m):
    m.crash(40,0,.242)
    m.crash(44,0,.21)
    blow(m,40,g=.83)
    # The shop's jazz call and Kinu's rising fifth meet in the same bar.
    line=SIGNAL+'''|
        G5:3! F5:1 D5:2 Bb4:2 G4:3 A4:1 Bb4:2 D5:2 |
        F5:4 D5:2 C5:2 A4:3 C5:1 D5:4 |
        E5:3 A4:2 B4:1 D5:2 A5:4 G5:2 E5:2 |
        C#5:4 A4:2 E4:4 -:3 A4:2 C#5:1
    '''
    m.phrase(40,'trumpet',line,.272,.147,v=2)
    m.phrase(40,'brass',line,.206,.29,-12,v=3)
    m.phrase(40,'violin',line,.194,-.44,v=2)
    m.sustain(40,[VIOLA,SECOND],[3,4],[.132,.117,.143,.131,.144,.158,.149,.127],v=2)
    for b in range(40,48):
        stop=12 if b==47 else 16
        pocket(m,b,'brawl',1,1 if b==43 else 0,stop)
        train(m,b,.147,stop)
        stabs(m,b,[0,6] if b%2==0 else [3,8],.156)
    m.hit('susCymb1-hit_mp',m.at(47,10),.132,.31,.69,1.23,.83,reverse=True,release=.052)


def title():
    m=Session(TITLE,108,7903,True)
    for section in [ignition,counter,express,letter,rush,doors]:
        section(m)
    rides=[(m.at(b),db) for b,db in [(0,.36),(3,.12),(5,-.16),(8,.22),(14,.04),(17,-.11),
           (23,0),(24,-.86),(29,-.39),(33,.03),(39,.23),(40,.36),(46,.24),(48,.36)]]
    return m.print_score('title',rides,.483,2.49,-16.6)
