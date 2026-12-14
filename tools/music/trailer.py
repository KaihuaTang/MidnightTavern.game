"""The Moment You Board / 登车那一刻. Picture edit in film/boarding.md.

Forty-eight 4/4 bars. Sync effects live on the effects stem. Impact
downbeats, half-second breaths and the logo reveal are part of this score.
"""
import numpy as np
from band import seconds, TAU
from studio import SR, shape, hz, filt
from ensemble import Session, CELLO, VIOLA, SECOND, FIRST, BASS, HORN, HIGH_HORN
from nightline import SIGNAL, drum, pocket, train, stabs, answer, blow


CUT = '''
    d dC Bb As
    d Bb g X
    g C F Bb g C As X
    d7 dC Bb G g Bb As X
    D AC b DF G As
    Bb X
    d dC Bb G g dA Bb X
    Bb X
    D G D D
    D D
'''


def rails(m,end,dur,g):
    # Bowed steel. Three octave trajectories take turns as the train
    # climbs. A sliding window hides each change of register.
    t=seconds(dur)
    x=np.zeros((len(t),2))
    for j in range(3):
        u=(t/dur+j/3)%1
        f=hz('D2')*2**(u*5)
        z=TAU*np.cumsum(f)/SR
        fade=np.sin(np.pi*u)**2
        for ch in range(2):
            bend=1+(ch-.5)*.005
            y=np.sin(z*bend)+.57*np.sin(z*2.042*bend)+.23*np.sin(z*4.93*bend)
            y+=.08*np.sin(z*7.137*bend)
            x[:,ch]+=fade*y
    x=filt(x,126,3970)
    env=(t/dur)**1.77
    m.put(end-dur,shape(x*env[:,None],.1,.051),g,0,.47)
    m.hit('susCymb1-bow',end-dur,g*.47,.38,.71,1.12,dur,attack=dur*.61,release=.09)
    m.whoosh(end-dur*.49,dur*.49,g*.6,212,7510,-.21,at=.89)


def descent(m,b,shift,g):
    # Dense low brass and overdriven bass shadow the slow-pitched descent
    # of the platform bell. The trombone is left free for the main line.
    t=m.at(b)
    n=m.voices[b][0]+shift
    u=seconds(1.83)
    z=TAU*hz(n)*(u+.068*(1-np.exp(-u/.039)))
    wave=np.sin(z)+.42*np.sin(2*z)+.28*np.sin(3*z+.5)+.17*np.sin(5*z)
    x=np.tanh(1.91*wave)*np.exp(-u*1.62)
    m.put(t,shape(x,.007,.29),g,0,.32)
    m.hit('gongHit_f',t+.039,g*.61,.37,.66,.64,1.83,hi=1850)


def arrival(m):
    m.rain(0,8.13,.021)
    m.hit('gongHit_p',0,.134,-.27,.74,.83,3.07)
    m.play('bell',0,0,'D5',24,.299,.24)
    m.play('bell',0,8,'E5',19,.16,-.46)
    m.boom(0,.42,2.81,'D2',.68)
    m.phrase(0,'piano','''
        -:2 D5:4 A4:2 E5:7 -:1 |
        F5:4 E5:2 C5:5 A4:3 -:2 |
        -:2 D5:4 A4:2 F5:5 D5:3 |
        E5:7 -:9
    ''',[.33,.27,.301,.289],.037)
    m.phrase(1,'horn','-:6 A3:4 C4:4 D4:2 | F4:6 C4:2 D4:6 -:2 | B3:5 A3:5 -:6',
             .147,-.26)
    m.sustain(0,[BASS,CELLO,VIOLA],[0,2,3],[.099,.116,.13,.141],attack=.37)
    m.sustain(2,[FIRST],[4],[.082,.119],attack=.52)
    for b in [1,2,3]:
        m.hit('LogDrumLo',m.at(b),.129,.31,.41,1.29,.76)
        m.hit('wood_click_mp',m.at(b,8),.082,-.33,.32,.83,.19)
    rails(m,7.86,2.86,.173)
    m.rise(4,1.24,.164)


def kinu(m):
    blow(m,4,g=.94)
    descent(m,4,0,.37)
    m.crash(4,0,.197)
    m.sustain(4,[BASS,VIOLA,SECOND],[0,3,4],[.121,.152,.165,.184],v=2)
    m.phrase(4,'horn','''
        D4:6! A3:3 -:1 E4:4 F4:2 |
        D4:4 C4:2 Bb3:4 F3:2 D4:4 |
        G4:4 D4:2 Bb3:2 G3:3 Bb3:1 D4:4 |
        E4:6 C#4:3 -:7
    ''',.254,-.24,v=3)
    for b in range(4,8):
        train(m,b,.113+.012*(b-4),12 if b==7 else 16)
        m.play('sub',b,0,m.voices[b][0],13,.291)
        if b>4:
            blow(m,b,g=.51+(b-5)*.087)
        for i in range(0,12 if b==7 else 16,4 if b<6 else 2):
            drum(m,b,i,'g',.091+.039*(b-4)+i*.009,.16)
        stabs(m,b,[0,6,11] if b<7 else [0,4,8],.149)
    m.hit('Snare2-rollSN_v5',12,.203,.24,.53,.92,3.43,attack=2.81,release=.079)
    rails(m,15.61,2.731,.191)
    m.hit('Ratchet1',15.72,.141,-.27,.17,1.24,.157)


def table(m):
    # A new solo for this edit. Keep the bar centre open for shop foley.
    m.crash(8,0,.184)
    m.phrase(8,'mute','''
        D5:3! Bb4:1 A4:2 G4:2 -:2 D4:1 F4:1 G4:2 A4:2 |
        E5:3 G5:1 E5:2 D5:3 C5:2 -:5 |
        -:2 A4:2 C5:3 E5:1 F5:4 E5:2 C5:2 |
        D5:5 -:1 F5:2 A5:4 -:4 |
        G5:3! F5:1 D5:2 Bb4:2 D5:3 F5:1 G5:4 |
        E5:4 C5:2 G4:3 A4:2 -:5 |
        B4:3 D5:1 E5:2 A5:4 G5:2 E5:2 D5:2 |
        C#5:4 A4:3 E4:3 -:6
    ''',.324,.08)
    for b in range(8,16):
        stop=12 if b==15 else 16
        pocket(m,b,'roof' if b<12 else 'rail',.884,1 if b in (11,14) else 0,stop)
        for s,d in ([(0,4),(6,3),(11,4)] if b%2==0 else [(0,6),(9,2),(14,2)]):
            if s<stop:
                m.chord('keys',b,s,d,.159,(2,3,4,5),roll=.011,v=2)
        if b in [9,11,13]:
            for s,k in [(11,3),(12,4),(14,5)]:
                answer(m,b,m.voices[b][k]+12,s,1.72,.203,-.32)
        if b>=12:
            train(m,b,.119,stop)
            stabs(m,b,[0,6,11],.131)
    m.crash(12,0,.17)
    m.sustain(12,[VIOLA,SECOND],[3,4],[.097,.11,.123,.157])
    rails(m,31.47,2.12,.246)
    m.hit('EthnicLargeSticks_hit_fff',31.26,.36,.19,.48,.83,.216)


def duel(m):
    line=SIGNAL+'''|
        G5:2! F5:2 D5:3 A4:1 Bb4:2 D5:2 F5:3 G5:1 |
        A5:4 F5:2 D5:3 C5:2 A4:1 Bb4:2 D5:2 |
        E5:3 A4:1 B4:2 D5:2 E5:3 G5:1 A5:3 G5:1 |
        E5:4 C#5:2 A4:4 -:6
    '''
    m.phrase(16,'trumpet',line,.271,.143,v=2)
    m.phrase(16,'brass',line,.218,.29,-12,v=3)
    m.phrase(16,'violin',line,.186,-.46,v=2)
    m.sustain(16,[VIOLA,SECOND],[3,4],[.142,.117,.143,.131,.144,.158,.149,.127],v=2)
    for b in range(16,24):
        stop=12 if b==23 else 16
        pocket(m,b,'brawl',.917,1 if b==19 else 0,stop)
        train(m,b,.144,stop)
        stabs(m,b,[0,6] if b%2==0 else [3,8],.146)
    for b,g in [(16,.93),(18,.67),(20,.87),(22,.71),(23,.92)]:
        blow(m,b,g=g)
        m.crash(b,0,.213*g)
    descent(m,16,0,.31)
    descent(m,20,0,.27)
    m.rise(20,1.21,.141)
    rails(m,47.37,2.37,.172)


def receipts(m):
    line='''
        D5:5 A4:3 E5:6 F#5:2 |
        E5:6 C#5:2 A4:5 B4:3 |
        D5:4 F#5:2 B5:5 A5:3 F#5:2 |
        E5:4 D5:5 -:2 A4:3 F#4:2 |
        G4:3 B4:1 D5:4 A5:5 F#5:3 |
        E5:6 D5:2 B4:4 A4:4
    '''
    m.phrase(24,'piano',line,.341,.11)
    m.phrase(24,'cello',line,[.071,.101,.126,.153,.178,.19],.34,-12,v=1)
    m.phrase(26,'violin','|'.join(line.split('|')[2:]),[.079,.132,.16,.184],-.41)
    m.sustain(24,[BASS,VIOLA,SECOND],[0,3,4],[.067,.088,.119,.146,.162,.184])
    m.sustain(27,[HORN,HIGH_HORN],[2,3],[.111,.149,.161],swell=.47)
    m.rain(47.98,8.17,.014)
    for b in range(24,30):
        m.play('piano',b,0,m.voices[b][0],13,.243)
        m.chord('harp',b,5,8,.161,(2,3,4),roll=.093)
    m.play('box',24,0,'D5',13,.131,.37)
    m.play('box',24,8,'E5',11,.102,-.38)
    m.play('bell',28,0,'G5',13,.129,.31)
    m.hit('windchimes_asc',55.06,.089,.51,.76,1.04,2.82)
    rails(m,59.97,2.17,.139)


def climb(m):
    # 60, 61, 62, 62.5, 63, then a single empty beat.
    for i,(b,s) in enumerate([(30,0),(30,8),(31,0),(31,4),(31,8)]):
        blow(m,b,s,.63+.087*i)
        stabs(m,b,[s],.18+.033*i)
        drum(m,b,s,'S',.23+.07*i)
    for b in [30,31]:
        stop=16 if b==30 else 12
        for i in range(stop):
            gain=.085+.006*i+.087*(b-30)
            drum(m,b,i,'g',gain,.14)
            if i%2==0:
                m.play('vshort',b,i,m.voices[b][3]+12,2,gain,-.47)
        m.chord('trem',b,0,stop,.154,(4,5),v=1,attack=.131,swell=.38)
    m.hit('Snare2-rollSN_v5',60.07,.24,.24,.59,.81,3.41,attack=2.87,release=.026)
    rails(m,63.48,3.31,.33)


def crossing(m):
    # The longest high violin line belongs to the final return. Brass
    # doubles the station call from below the octave. Reserve the crown
    # of the last bar for the two camera blows.
    line='''
        D5:3! A4:2 -:1 E5:4 F5:2 A5:3 G5:1 |
        E5:4 D5:2 A4:2 C5:3 D5:1 E5:2 F5:2 |
        D5:3 F5:2 A5:3 C6:4 A5:2 F5:2 |
        G5:4 D5:2 B4:2 E5:3 G5:1 B5:2 A5:2 |
        Bb5:3! A5:1 G5:2 D5:2 F5:3 A5:1 G5:2 F5:2 |
        E5:2 D5:2 A4:3 D5:1 E5:3 F5:1 A5:4 |
        F5:3 D5:1 Bb4:2 C5:2 D5:3 F5:1 A5:4 |
        E5:4 C#5:2 A4:2 E5:4 A5:4
    '''
    m.phrase(32,'violin',line,.283,-.44,v=2)
    m.phrase(32,'horn',line,.248,-.18,-12,v=3)
    m.phrase(32,'trumpet',line,.207,.131,v=2)
    m.sustain(32,[BASS,CELLO,VIOLA,SECOND],[0,1,3,4],[.142,.136,.158,.147,.169,.157,.17,.176],v=2)
    for b in range(32,40):
        pocket(m,b,'brawl',.97,1 if b==35 else 2 if b==39 else 0)
        train(m,b,.151)
        stabs(m,b,[0,6,11] if b%2==0 else [3,8],.152)
    for b,s,g in [(32,0,1.03),(34,0,.79),(36,0,.93),(38,0,.73),(39,0,.79),(39,8,.89)]:
        blow(m,b,s,g)
        m.crash(b,s,.224*g)
    descent(m,32,0,.41)
    descent(m,36,0,.34)
    m.play('bell',32,0,'D5',18,.183,.44)
    m.rise(36,1.17,.179)
    rails(m,79.89,2.42,.198)

    for i,(b,s,n) in enumerate([(40,0,'D5'),(40,8,'F5'),(41,0,'E5')]):
        blow(m,b,s,1.01+.106*i)
        stabs(m,b,[s],.31)
        m.play('trumpet',b,s,n,5,.332,.18,v=2)
        m.play('violin',b,s,n,6,.289,-.43,v=2)
        drum(m,b,s,'S',.64)
        m.crash(b,s,.22+.027*i)
    descent(m,41,0,.56)


def logo(m):
    # After the last empty second, D major. The cat's reply has room
    # between a pair of pizzicatos and the final closing keys.
    line='''
        D5:4! A4:2 -:2 E5:4 F#5:4 |
        G5:3 F#5:1 E5:2 D5:6 B4:2 A4:2 |
        F#5:4 A5:4 E5:5 C#5:3 |
        D5:12 -:4
    '''
    m.phrase(42,'violin',line,.259,-.48,v=2)
    m.phrase(42,'horn',line,.247,-.21,-12,v=2)
    m.phrase(42,'trumpet',line,.181,.151,v=2)
    m.phrase(42,'piano',line,.271,.062,v=2)
    m.sustain(42,[BASS,CELLO,VIOLA,SECOND],[0,1,3,4],[.213,.17,.187,.159],v=2)
    for b,g in [(42,1.19),(44,.88),(45,.78)]:
        blow(m,b,g=g)
        m.play('bell',b,0,'D5',18,.233*g,.42)
        m.crash(b,0,.261*g)
        m.play('sub',b,0,'D2',14,.36)
    for b in [42,43,44]:
        for s in (0,6,8,14):
            m.play('cshort',b,s,m.voices[b][0]+12,3,.179,.39)
        drum(m,b,8,'S',.452)
        m.chord('keys',b,0,13,.17,(2,3,4,5))
    m.hit('BellTree_Stroke1',90.077,.171,-.47,.74,1.29,2.011)
    for i,n in enumerate([50,57,62,66,69,73,76,81,86]):
        m.play('harp',45,i*1.058,n,14,.149,-.58+i*.129)
    m.play('cpizz',46,0,'D3',6,.22,.27)
    m.play('vpizz',46,3,'A4',4,.119,-.44)
    m.play('box',46,4,'E5',8,.143,-.09)
    m.play('piano',47,0,'D4',10,.201,.03)
    m.play('cpizz',47,0,'D3',7,.139,.27)
    m.play('box',47,0,'D5',12,.131,.34)


def trailer():
    m=Session(CUT,120,7904,False)
    assert len(m.chords)==48 and m.length==96
    for cue in [arrival,kinu,table,duel,receipts,climb,crossing,logo]:
        cue(m)
    # The stem is premixed for the foley side chain in tools/cinema.
    # Preserve a beat of air on each cut and a full second before the logo.
    rides=[(0,.58),(2,-.62),(7.46,-.62),(7.91,-1.54),(8,.77),(9,-.67),
           (15.39,.12),(15.73,-5),(15.97,-3),(16,-.91),(24,-.73),
           (31.44,-.62),(31.53,-21),(31.98,-21),(32,.84),(36,.38),(45,.62),
           (47.43,.79),(47.53,-23),(47.97,-23),(48,-.31),(50,-.47),(55,-.69),
           (59.67,.36),(60,.74),(63.43,1.77),(63.53,-26),(63.98,-26),(64,1.67),
           (70,1.18),(76,1.73),(80,1.91),(82.83,2.01),(82.999,-120),
           (83.994,-120),(84,1.64),(85,.54),(88,.74),(90,1.27),
           (91.91,-.64),(92,-2.39),(94,-1.47),(95.69,-5.2)]
    return m.print_score('film',rides,.536,2.93,-15.8)
