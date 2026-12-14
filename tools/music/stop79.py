"""Two orchestral cues for Stop 79. All written bars are in 6/8.

Twelve letters have eight bars apiece. Three notes of the station chime
fall a fourth and rise a fifth. Only the last departure answers in full.
"""
from ensemble import Session, CELLO, VIOLA, SECOND, FIRST, BASS


LETTERS = """
    D9  DF  G9  As  b9   f   G    As
    D   AC  b   bA  G9   DF  e7   A9
    G   A   DF  b9  e    f   G    A
    C   GD  a   F   C    e7  Bb   As
    b   f   G9  DF  e    bF  G    F#
    e7  bF  G   A   b    bA  G9   F#
    b   bA  G   DF  e    bF  G    A
    G9  gm  D   AC  b9   f   G    As
    D   DC  G   gm  DF   b   e    A9
    G9  A   f   b   e7   DF  G    As
    D   AC  b   bA  G    DF  e    A9
    G9  gm  DF  b   e7   As  D9   DA
"""

# Small breaths before the next phrase, expressed as displacements of
# the notated barlines. The last bar hands the clock back to the first.
BREATHS = {
    1:.13,2:.19,3:.12,4:.08,5:.02,6:-.04,7:.04,8:.21,
    9:.22,10:.16,11:.09,12:.02,13:-.02,14:-.08,15:.02,16:.1,
    17:.08,18:.01,19:-.04,20:-.1,21:-.19,22:-.22,23:-.13,
    24:.06,25:.13,26:.14,27:.18,28:.24,29:.11,30:-.09,31:-.03,32:.26,
    33:.35,34:.38,35:.39,36:.42,37:.31,38:.14,39:.03,
    41:-.05,42:-.16,43:-.23,44:-.36,45:-.42,46:-.31,47:-.18,
    49:-.06,50:-.14,51:-.07,52:.07,53:.11,54:.12,55:.2,56:.54,
    57:.7,58:.79,59:.68,60:.47,61:.28,62:.11,63:.02,
    65:-.06,66:-.13,67:-.1,68:.11,69:.17,70:.13,71:.04,
    73:-.08,74:-.13,75:-.21,76:-.27,77:-.33,78:-.26,79:-.16,
    81:.06,82:.08,83:.07,84:.17,85:.12,86:.03,87:.08,88:.28,
    89:.42,90:.36,91:.15,92:-.09,93:-.23,94:-.31,95:-.17
}

CALL = """
    -:2 D5:3! A4:1 E5:5 -:1 |
    F#5:4 E5:2 C#5:4 A4:2, |
    B4:3 D5:1 A4:2 G4:4 F#4:2, |
    E4:8 -:2 A4:2, |
    F#4:3 A4:1 B4:2 D5:4 E5:2 |
    C#5:6 A4:3, -:1 F#4:2 |
    G4:4 B4:2 A4:3 G4:1 F#4:2 |
    E4:6 -:6
"""
HOME = """
    D5:4! A4:2 E5:5 F#5:1, |
    E5:6 C#5:3 A4:1 B4:2 |
    D5:4 F#5:2 B5:3 A5:1 F#5:2 |
    E5:4 D5:2 A4:4 -:2 |
    B4:3 A4:1 G4:2 D5:4 E5:2 |
    F#5:6 A5:4 F#5:2 |
    G5:3 F#5:1 E5:2 B4:2 D5:2 F#5:2 |
    E5:6! C#5:4 A4:2,
"""

def hands(m,b,pattern,inst,volume):
    # Arpeggio voices 0-5 run from the bass upwards, 6-9 repeat the
    # middle register one octave higher. Dots release the hand entirely.
    for k,digits in enumerate(pattern.split()):
        assert len(digits)==6
        for j,key in enumerate(digits):
            if key=='.':
                continue
            i=int(key)
            n=m.voices[b+k][i if i<=5 else i-4] + (12 if i>5 else 0)
            if inst=='harp' and n<42:
                n+=12
            weight = [1,.61,.75,.85,.58,.68][j]
            dur = [11,8,6,6,4,3][j]
            g=volume if isinstance(volume,float) else volume[k]
            m.play(inst,b+k,j*2,n,dur,g*weight,spread=.019 if j==3 else .004)


def doorway(m):
    # A single piano on the wooden mezzanine. The first statement leaves
    # its downbeat open for the ticket reader. The answering line comes
    # from the platform below.
    m.rain(-.64,14.7,.009)
    hands(m,0,'0.2.4. 0.34.. 01.4.3 0.2... 0.24.3 01.3.. 0.2.4. 01.3..','piano',.255)
    m.phrase(0,'piano',CALL,[.44,.39,.36,.31,.4,.35,.37,.29])
    m.play('box',0,2,'D5',9,.081,.39)
    m.play('box',0,6,'E5',9,.072,.43)
    m.play('harp',2,0,'G3',11,.16,-.49)
    m.play('cello',2,0,'D3',21,.105,.34,attack=.53,swell=.49)
    m.sustain(4,[CELLO,VIOLA],[2,3],[.119,.143,.151,.127])
    m.phrase(6,'clarinet','-:6 D4:4 B3:2 | A3:6 -:3 E4:1 F#4:2',.207)
    m.play('harp',7,9,'A3',6,.146,-.51)
    m.play('harp',7,10,'E4',6,.131,-.42)
    m.play('harp',7,11,'B4',6,.106,-.31)

    m.phrase(8,'clarinet',HOME,[.32,.286,.331,.26,.289,.335,.318,.267],transpose=-12)
    m.sustain(8,[CELLO,VIOLA],[0,3],[.131,.144,.141,.108,.122,.138,.147,.108])
    m.sustain(10,[FIRST],[4],[.073,.062,.079,.076,.089,.085],attack=.46)
    hands(m,8,'01.4.3 0.23.4 01243. 0.2.4. 01.43. 01.23. 01243. 0.2...','piano',.231)
    m.phrase(11,'harp','-:6 D5:2 A4:2 F#4:2 | G4:6 -:6',.174,-.44)
    m.phrase(14,'flute','-:6 B4:3 D5:1 E5:2 | C#5:7 -:5',.122,.16)
    m.play('piano',15,10,'A4',5,.16)


def windows(m):
    # The click of timetable shutters resolves into a two-beat dance.
    # Calls pass from oboe to flute. Rest the winds for the minor turn.
    m.phrase(16,'oboe','''
        -:2 D5:2. B4:2. G4:3 A4:1 B4:2 |
        C#5:2. -:2 E5:2 A4:3 -:3 |
        -:2 F#4:2 A4:2 E5:2. D5:3 -:1 |
        C#5:6, -:6 |
        B4:4 E5:2 D5:3 B4:1 G4:2 |
        A4:2. C#5:2. E5:2. A5:4 F#5:2 |
        G5:3 F#5:1 D5:2 B4:2 A4:2 G4:2 |
        E4:7 -:5
    ''',.228,.13)
    m.phrase(18,'flute','-:10 A4:2 | B4:2 D5:2 F#5:2 E5:3 D5:1 B4:2',.198,-.21)
    for j,b in enumerate(range(16,24)):
        ns=m.voices[b]
        for st,idx in [(0,0),(6,1),(10,2)]:
            m.play('cpizz',b,st,ns[idx]+(12 if ns[idx]<36 else 0),5,.286 if st==0 else .181,.4)
        for st in ([2,6,8] if j%2==0 else [2,4,8]):
            m.play('vpizz',b,st,ns[3]+12,4,.137,-.35)
            m.play('vpizz',b,st,ns[4]+12,4,.091,-.62)
        for st in [0,4,6,10]:
            m.hit('wood_click_pp',m.at(b,st),.047 if st%6==0 else .026,
                  -.33 if st%6 else .24,.46,1.11 if st%6 else .87,.125,hi=4500)
        m.chord('piano',b,0,9,.124,(2,4))
    m.play('glock',19,6,'E6',6,.073,.47)
    m.play('glock',23,0,'E6',8,.082,.34)
    m.sustain(20,[VIOLA],[3],[.087,.114,.129,.126])

    m.phrase(24,'flute','''
        -:2 G4:2 C5:2 E5:3 G5:1 E5:2 |
        D5:3 B4:1 A4:2 G4:4 -:2 |
        C5:3 E5:1 G5:2 A5:4 E5:2 |
        C5:6 -:6 |
        E5:3 G5:1 E5:2 D5:2 C5:2 B4:2 |
        B4:6 G4:2 E4:3 -:1 |
        F4:4 A4:2 D5:5 C5:1 |
        B4:5 A4:3 -:4
    ''',[.264,.22,.247,.231,.218,.21,.274,.222],-.16)
    m.phrase(26,'clarinet','-:8 E4:2 G4:2 | A4:3 G4:1 E4:2 F4:4 A3:2 | G3:5 -:7',.175,.18)
    hands(m,24,'01243. 01.4.3 012453 01.4.. 01.43. 012.3. 01.243 0.2...','harp',.237)
    m.sustain(24,[CELLO,VIOLA,SECOND],[0,3,4],[.122,.099,.128,.117,.101,.095,.127,.088])
    m.chord('piano',27,6,6,.123,(3,4,5))
    m.chord('piano',30,0,11,.16,(0,2,3,4))
    m.chord('piano',31,0,10,.155,(0,2,3,4))
    m.play('box',31,6,'A4',10,.122,.36)


def carbon(m):
    # The rejected request. A low voice darkens the repeated call by a
    # minor third. The clock advances before the band returns.
    m.rain(m.at(30),21,.011)
    m.phrase(32,'cello','''
       B3:4 F#3:2 C#4:5 D4:1 |
       C#4:4 A3:2 E3:4 -:2 |
       D3:3 F#3:1 G3:2 B3:4 A3:2 |
       F#3:8 -:4 |
       E3:3 G3:1 B3:2 D4:4 F#4:2 |
       C#4:6 B3:4 A3:2 |
       B3:3 D4:1 G4:2 F#4:4 E4:2 |
       C#4:6 -:6
    ''',[.252,.217,.229,.195,.239,.24,.271,.228],.23)
    hands(m,32,'0.2.4. 0..34. 0.2.4. 0..3.. 0.24.3 0..43. 0.2.43 01.3..','piano',.218)
    m.sustain(32,[VIOLA],[3],[.076,.088,.094,.097,.092,.13,.138,.13])
    m.sustain(36,[SECOND,FIRST],[4,5],[.062,.087,.091,.086])
    m.phrase(35,'box','-:4 A4:2 D5:3 A4:1 F#4:2 | G4:6 -:6',.158,.41)
    m.phrase(39,'piano','-:6 A#4:2 C#5:2 E5:2',.232)
    m.phrase(40,'clarinet','''
        G4:4 E4:2 B4:5 -:1 |
        A4:3 F#4:1 D4:2 B3:4 -:2 |
        B3:4 D4:2 A4:4 G4:2 |
        E4:8 -:4 |
        F#4:3 D4:1 B3:2 F#4:4 B4:2 |
        A4:4 F#4:2 D4:4 F#4:2 |
        G4:3 A4:1 B4:2 D5:4 E5:2 |
        F#5:7 -:5
    ''',.262,-.16,v=2)
    m.sustain(40,[BASS,CELLO,VIOLA],[0,1,3],[.124,.14,.155,.146,.147,.151,.173,.181])
    m.sustain(44,[SECOND,FIRST],[4,5],[.091,.099,.129,.142])
    hands(m,40,'012434 012434 012454 012434 012434 012434 012454 01245.','piano',.223)
    for b in range(40,48):
        g=.11+.015*(b-40)
        for s in [0,6]:
            m.hit('EthnicLargeHand_hit_mp',m.at(b,s),g*(1 if s==0 else .59),.18,.52,.82,.66)
            m.play('cshort',b,s,m.voices[b][0]+12,3,g,.29)
        if b>=44:
            for s in (2,4,8,10):
                m.play('vshort',b,s,m.voices[b][3]+12,2,g*.58,-.52)
    m.rise(48,2.91,.194)


def wheel(m):
    # First large statement. The short string desks answer a broad line
    # in unison cellos and horns. Let the last bar breathe without a fill.
    line='''
        B4:4! F#4:2 C#5:5 D5:1 |
        F#5:6 D5:2 C#5:2 B4:2 |
        A4:4 G4:2 D5:4 E5:2 |
        F#5:6 A5:3 F#5:1 D5:2 |
        E5:4 B4:2 G5:4 F#5:2 |
        D5:4 B4:2 F#4:3 A4:1 B4:2 |
        D5:3 E5:1 F#5:2 A5:4 G5:2 |
        E5:7 -:5
    '''
    m.phrase(48,'horn',line,.282,-.28,-12,v=2)
    m.phrase(48,'cello',line,.187,.32,-12,v=3)
    m.phrase(48,'violin',line,[.129,.146,.165,.192,.221,.194,.229,.158],-.43,v=2)
    m.sustain(48,[BASS,VIOLA,SECOND],[0,3,4],[.16,.134,.172,.151,.164,.147,.175,.116],v=2)
    hands(m,48,'012454 012434 012454 012434 012454 012434 012454 01.4..','harp',.212)
    for j,b in enumerate(range(48,56)):
        n=m.voices[b][0]
        m.play('sub',b,0,n,9,.241)
        m.play('piano',b,0,n,9,.273)
        for s in ([0,4,6,10] if b<55 else [0]):
            m.play('cshort',b,s,n+12,3,.173 if s%6==0 else .089,.41)
            m.play('vshort',b,s,m.voices[b][3]+12,2,.119,-.58)
        m.hit('BDrumNewhit_v5',m.at(b),.217,.04,.57,.89,1.19)
        if b<55:
            m.hit('EthnicLargeHand_hit_ff',m.at(b,6),.196,.27,.66,.91,.61)
            m.hit('Snare2-taps',m.at(b,6),.078,-.27,.53,.76,.41)
            if j%2:
                m.hit('EthnicLargeMallet',m.at(b,10),.133,-.29,.42,1.18,.61)
    m.crash(48,0,.177)
    m.crash(52,0,.133)
    m.boom(m.at(48),.36,2.39,'B1')
    m.hit('windchimes_slowDesc',m.at(54,4),.11,.62,.79,.86,2.31)

    m.rain(m.at(55),17.94,.013)
    m.phrase(56,'piano','''
        -:3 D5:3 A4:2 E5:4 |
        D5:4 Bb4:2 G4:5 -:1 |
        F#4:8 -:2 A4:2 |
        E4:6 -:6 |
        -:2 D4:2 F#4:2 A4:3 B4:1 D5:2 |
        C#5:6 -:6 |
        B4:4 D5:2 F#5:4 A5:2, |
        E5:8 -:4
    ''',[.344,.301,.297,.29,.312,.288,.337,.326])
    hands(m,56,'0.2... 01.4.. 0.2.4. 01..3. 0..24. 01.4.. 0.243. 0.2...','piano',.198)
    m.sustain(58,[CELLO],[2],[.083,.109,.112,.103,.117,.128])
    m.sustain(60,[VIOLA,SECOND],[3,4],[.072,.074,.082,.099])
    m.phrase(61,'flute','-:4 A4:2 F#4:4 E4:2 | D4:6 -:6',.154,-.11)
    m.play('box',63,0,'E5',11,.095,.27)


def morning(m):
    # A horn answers over a moving bass. Alternate the harp's lower
    # register and the piano so the third beat never feels quantised.
    m.phrase(64,'horn','''
        A3:3 D4:1 F#4:2 E4:4 D4:2 |
        C4:6 A3:3 F#3:1 A3:2 |
        B3:3 D4:1 E4:2 G4:4 D4:2 |
        Bb3:4 A3:2 G3:5 -:1 |
        A3:4 D4:2 E4:4 F#4:2 |
        D4:6 -:2 F#3:2 A3:2 |
        B3:3 E4:1 F#4:2 G4:3 F#4:1 E4:2 |
        C#4:6 -:6
    ''',.254,-.21)
    m.phrase(66,'oboe','-:6 B4:4 A4:2 | G4:4 D5:2 E5:4 D5:2 | A4:6 -:6',.143,.16)
    m.phrase(69,'oboe','-:6 A4:4 F#4:2 | E4:4 G4:2 B4:4 D5:2 | E5:6 C#5:4 A4:2',.163,.11)
    m.sustain(64,[CELLO,VIOLA],[0,3],[.139,.123,.127,.119,.132,.123,.146,.131])
    hands(m,64,'01.4.3 0.2.4. 01.43. 01.4.. 0.2.4. 01.43. 012.43 01.2..','piano',.216)
    hands(m,64,'..3.4. .2.34. ..3..4 ..3.4. .2.34. ..3..4 ...5.. ..3457','harp',.167)
    m.sustain(68,[FIRST],[4],[.073,.066,.103,.114],attack=.33)

    m.phrase(72,'oboe','''
        D5:4 B4:2 G4:3 A4:1 B4:2 |
        C#5:3 B4:1 A4:2 E5:4 C#5:2 |
        E5:4 F#5:2 C#5:3 A4:1 F#4:2 |
        B4:6 -:6 |
        B4:4 G4:2 E4:2 F#4:2 G4:2 |
        A4:3 D5:1 E5:2 F#5:4 A5:2 |
        G5:3 F#5:1 E5:2 D5:4 A4:2 |
        B4:6 A4:4 -:2
    ''',.249,.19)
    m.phrase(74,'flute','-:8 A5:2 F#5:2 | D5:3 E5:1 F#5:2 A5:3 F#5:1 D5:2 | E5:6 -:6',.174,-.26)
    m.sustain(72,[BASS,CELLO,VIOLA],[0,1,3],[.111,.129,.132,.147,.16,.157,.171,.167])
    m.sustain(76,[SECOND,FIRST],[4,5],[.096,.114,.118,.139],v=2)
    hands(m,72,'012454 012434 012454 012434 012454 012434 012454 01245.','piano',.211)
    for j,b in enumerate(range(72,80)):
        for s in range(0,12,2):
            g=(.087+.011*j)*(1 if s%6==0 else .63)
            m.play('vshort',b,s,m.voices[b][3+s%4//2]+12,2,g,-.61)
        for s in (0,6):
            m.hit('EthnicLargeHand_hit_mp',m.at(b,s),.116+.009*j,.28,.53,.83,.67)
    m.rise(80,3.22,.197)
    m.hit('susCymb1-cresc-Short',m.at(78),.113,.37,.76,1.16,3.99)


def next_shift(m):
    m.phrase(80,'violin',HOME,[.278,.246,.303,.243,.282,.317,.342,.269],-.41,v=2)
    m.phrase(80,'horn',HOME,[.25,.232,.28,.239,.224,.27,.286,.243],-.19,-12,v=2)
    m.phrase(80,'piano',HOME,.289,.13,v=2)
    m.phrase(84,'flute','-:6 D5:4 E5:2 | F#5:6 A5:4 F#5:2 | G5:3 F#5:1 E5:2 B4:2 D5:2 F#5:2 | E5:6 -:6',.168,.31)
    m.sustain(80,[BASS,CELLO,VIOLA,SECOND],[0,1,3,4],[.165,.144,.173,.144,.167,.19,.176,.144],v=2)
    hands(m,80,'012454 012434 012457 012434 012454 012457 012454 0124..','harp',.276)
    for j,b in enumerate(range(80,88)):
        n=m.voices[b][0]
        m.play('sub',b,0,n,10,.279)
        m.play('piano',b,0,n,11,.319)
        m.hit('BDrumNewhit_v5',m.at(b),.233,.04,.64,.83,1.48)
        for s in ([0,4,6,10] if b<87 else [0]):
            m.play('cshort',b,s,n+12,3,.18 if s%6==0 else .121,.41)
        if b<87:
            m.hit('EthnicLargeHand_hit_ff',m.at(b,6),.23,.17,.69,.95,.81)
            m.hit('Snare2-HitSN_v3',m.at(b,6),.117,-.27,.71,.86,.57)
    m.crash(80,0,.19)
    m.crash(84,0,.142)
    m.boom(m.at(80),.48,2.58,'D2')
    m.play('bell',80,0,'D5',16,.218,.37)
    m.play('bell',84,0,'G5',16,.156,.39)

    # Unfold the borrowed minor IV before the final, still open fifth.
    m.phrase(88,'clarinet','''
        D4:4 A3:2 E4:5 D4:1 |
        Bb3:6 G3:4 -:2 |
        A3:3 D4:1 E4:2 F#4:4 E4:2 |
        D4:6 -:6 |
        B3:4 G3:2 E4:4 D4:2 |
        A3:6 -:6
    ''',[.256,.248,.231,.198,.217,.191],-.09)
    m.sustain(88,[CELLO,VIOLA,SECOND],[0,3,4],[.138,.126,.111,.095,.097,.079,.064,.053])
    m.phrase(91,'piano','-:6 F#4:3 A4:1 B4:2 | G4:6 B4:4 D5:2 | E5:7 -:5 | A4:6 -:6',.245)
    hands(m,88,'0.24.. 0.2.4. 0.24.. 0.2... 01.4.. 0..24. 0.2.4. 0.1...','piano',.213)
    m.play('box',94,6,'D5',12,.142,.33)
    m.rain(m.at(93),6.91,.009)


def story():
    m=Session(LETTERS,60,7901,True,12,BREATHS)
    for part in [doorway,windows,carbon,wheel,morning,next_shift]:
        part(m)
    rides=[(m.at(i),g) for i,g in [(0,.41),(6,.04),(9,.2),(16,-.23),(29,-.33),
           (32,-.31),(38,.13),(45,.09),(49,-.12),(54,.04),(56,-.55),
           (63,.27),(71,.17),(80,.11),(86,.47),(88,-.26),(93,.01),(96,.41)]]
    return m.print_score('story',rides,.693,3.83,-18.1)


def dawn():
    """One-way ticket. A three-bar approach, a fourteen-bar answer and a coda."""
    chart='''
        bF G9 As
        D AC b bA G DF e A9
        G9 gm DF b e7 As
        D9 G9 gd D DA D D
    '''
    m=Session(chart,60,7902,False,12,{
        4:.12,5:.14,6:.01,7:-.17,8:-.21,9:-.09,10:.13,11:.48,
        12:.69,13:.58,14:.41,15:.22,16:.18,17:.46,18:.59,19:.57,
        20:.48,21:.34,22:.15
    })
    # The rails and whistle come from the separate departure cue. First
    # beat at the destination is exactly 6 seconds after the wheels turn.
    m.phrase(0,'piano','-:1 B3:5 F#4:3 D5:3 | B4:4 G4:2 D5:4 A4:2 | E5:6 -:6',.321)
    m.sustain(0,[BASS,CELLO,VIOLA,SECOND],[0,2,3,4],[.089,.141,.182],swell=.53)
    m.sustain(1,[FIRST],[5],[.091,.135],attack=.42)
    m.play('horn',1,6,'D4',15,.17,-.26,swell=.67)
    hands(m,0,'0..2.. 01.3.4 012457','harp',.209)
    m.rise(3,2.01,.147)
    m.hit('windchimes_asc',m.at(2,3),.083,.41,.76,1.07,2.98)

    line='''
        D5:4! A4:2 E5:4 F#5:2 |
        E5:6 C#5:3 E5:1 A5:2 |
        F#5:3 E5:1 D5:2 B4:4 D5:2 |
        A4:6 -:2 F#4:2 A4:2 |
        B4:3 D5:1 E5:2 G5:4 A5:2 |
        F#5:6 E5:2 D5:2 A4:2 |
        B4:4 D5:2 F#5:3 G5:1 B5:2 |
        A5:4 E5:2 C#5:4 -:2
    '''
    m.phrase(3,'violin',line,[.273,.291,.248,.214,.252,.269,.293,.24],-.39,v=2)
    m.phrase(3,'horn',line,.204,-.18,-12,v=2)
    m.phrase(3,'piano',line,.271,.16)
    m.phrase(6,'clarinet','-:4 D4:2 F#4:3 E4:1 D4:2 | G4:6 -:6',.154,.16)
    m.phrase(8,'flute','-:6 E5:2 D5:2 A4:2 | B4:4 D5:2 F#5:3 G5:1 B5:2 | A5:4 E5:2 C#5:4 -:2',.132,.21)
    m.sustain(3,[BASS,CELLO,VIOLA,SECOND],[0,1,3,4],[.177,.162,.142,.121,.176,.143,.182,.151],v=2)
    hands(m,3,'012454 012434 012457 01.4.3 012454 012434 012457 0124..','harp',.236)
    hands(m,3,'0.2..4 0.2.4. 0.2..4 0.2... 0.2..4 0.2.4. 0.2..4 0.2...','piano',.257)
    for b in range(3,11):
        m.play('sub',b,0,m.voices[b][0],10,.212)
    m.crash(3,0,.116)
    m.boom(m.at(3),.317,2.58,'D2')
    m.hit('BDrumNewhit_v3',m.at(7),.174,.01,.74,.84,1.42)
    m.hit('susCymb1-hit_mp',m.at(9),.109,-.57,.74,1.19,2.61)

    m.phrase(11,'cello','''
       D4:4 A3:2 E4:4 D4:2 |
       Bb3:6 G3:4 -:2 |
       A3:3 D4:1 F#4:2 E4:4 D4:2 |
       B3:6 -:4 A3:2 |
       G3:3 B3:1 D4:2 E4:3 F#4:1 G4:2 |
       E4:6 D4:4 A3:2
    ''',[.223,.212,.231,.198,.237,.207],.31)
    m.phrase(13,'clarinet','-:6 A4:4 F#4:2 | D4:6 -:6 | -:6 B4:4 D5:2 | B4:6 A4:4 -:2',.141,-.11)
    m.sustain(11,[VIOLA,SECOND],[3,4],[.117,.091,.088,.081,.109,.119])
    hands(m,11,'0.24.. 01.4.. 0.24.. 0..24. 01.243 01.4..','piano',.236)
    m.play('box',11,0,'D5',13,.122,.27)
    m.play('box',11,6,'E5',11,.106,.42)
    m.play('harp',16,6,'E4',9,.127,-.42)

    # Last response stays at the piano. A single suspended E finally
    # settles to D. Reserve the closing seconds for room decay.
    m.phrase(17,'piano','''
        F#5:4 E5:2 C#5:4 A4:2 |
        B4:3 D5:1 A4:2 G4:4 F#4:2 |
        G4:4 Bb4:2 E5:5 -:1 |
        D5:11 -:1
    ''',[.31,.29,.279,.328])
    m.sustain(17,[CELLO,VIOLA],[2,3],[.107,.102,.089,.075],attack=.23)
    hands(m,17,'0.24.. 0.2.4. 0.24.. 0..2..','piano',.214)
    m.chord('piano',20,4,13,.131,(3,4,5),roll=.092)
    m.play('box',21,0,'A4',10,.153,.11)
    m.play('piano',21,6,'D4',16,.192)
    m.play('harp',21,6,'D3',17,.129,-.27)
    m.play('piano',21,6,'D2',17,.13)
    return m.print_score('dawn',[(0,-1.3),(3,-.9),(6,.79),(14,.41),(21,.53),
                          (23,-.63),(32,.02),(40,-.91),(44,-1.4),(47,-3.9)],.68,4.1,-17.6)
