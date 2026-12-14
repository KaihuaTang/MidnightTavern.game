"""Midnight Tavern original score and 96-second picture arrangement.
This file also holds the rhythm charts for shop, combat, final, win and lose.
"""
from band import *
from charts import VOICES, CHARTS, parse
import sys

# groove, chart, soloist, keys, bass, brass, strings, drum energy, shift
SETS={
    'shop':(94,[
        ('silk','V','ep',.81,.91,0,0,.74,0),
        ('swing','H','mute',.85,.94,0,0,.78,0),
        ('silk','J','-',1.11,.96,0,1,.74,0),
        ('mist','B','harp',.88,.82,0,1,.46,0),
        ('swing','J','flute',.96,.98,0,0,.79,0),
        ('silk','V','-',1.05,.94,0,1,.81,2),
        ('swing','H','ep',1.05,.96,0,0,.81,0)]),
    'combat':(140,[
        ('break','C','brass',1,1,1,0,1.03,0),
        ('funk','H','lead',1,1,1,1,1,0),
        ('race','V','mute',.81,1,0,2,.94,0),
        ('mist','B','lead',.93,.91,0,1,.71,0),
        ('break','J','ep',.97,1,1,0,1,0),
        ('race','C','brass',.92,1,1,2,1.04,2),
        ('funk','H','trumpet',1,1,1,1,1,0)]),
    'final':(156,[
        ('race','H','unison',.84,1,1,2,1.07,0),
        ('break','B','lead',.82,1,1,2,1.02,0),
        ('race','C','brass',.98,1,1,0,1,0),
        ('half','L','trumpet',.93,1,0,1,.91,0),
        ('climb','B','strings',.89,1,1,2,1,0),
        ('race','H','unison',.9,1,1,2,1.11,2),
        ('break','C','lead',.92,1,1,2,1.04,0)])
}

# interval references in bass charts. > and < approach the next root.
LINES={
'silk':[
'0:r:5 6:5:2 8:8:2 11:5:2 14:<:2',
'0:r:4 5:r:2 8:5:4 14:>:2',
'0:r:6 7:8:2 10:5:2 12:3:2 14:<:2',
'0:r:3 4:5:3 8:8:3 12:5:2 14:>:2'],
'swing':[
'0:r:4 4:3:4 8:5:4 12:<:4',
'0:r:4 4:8:3 7:5:1 8:3:4 12:>:4',
'0:r:4 4:5:4 8:8:4 12:<:4',
'0:r:4 4:3:4 8:5:3 11:8:1 12:5:2 14:>:2'],
'funk':[
'0:r:3 3:8:1 6:5:2 8:r:2 11:8:2 14:<:2',
'0:r:5 5:5:1 6:8:2 9:r:2 12:5:2 15:>:1',
'0:r:2 3:8:2 6:5:2 8:r:3 12:3:2 14:5:2',
'0:r:3 4:5:1 6:8:2 8:r:2 10:8:2 12:5:2 14:<:2'],
'break':[
'0:r:3 3:r:2 6:8:2 8:r:2 11:5:2 14:8:2',
'0:r:2 2:8:1 5:5:2 7:r:3 10:8:2 14:<:2',
'0:r:4 5:5:1 6:r:2 8:8:2 11:5:3 14:>:2',
'0:r:3 3:8:2 6:5:2 8:r:2 10:5:1 12:8:2 14:<:2'],
'race':[
'0:r:3 3:8:1 4:r:2 6:5:2 8:r:3 11:8:1 12:5:2 14:8:2',
'0:r:2 2:r:2 4:8:2 6:5:2 8:r:2 10:8:2 12:5:2 14:>:2',
'0:r:2 3:8:2 6:r:2 8:5:2 10:r:2 12:8:2 14:<:2',
'0:r:2 2:r:2 4:5:2 6:8:2 8:r:2 10:8:2 12:5:2 14:>:2'],
'half':['0:r:6 6:5:2 8:8:6 14:<:2','0:r:7 8:5:6 14:>:2'],
'mist':['0:r:7 8:5:6','0:r:8 12:<:3'],
}
KEYS={
'silk':[[(0,4),(6,3),(11,4)],[(0,7),(9,2),(14,2)],[(0,5),(7,3),(12,4)],[(0,3),(6,5),(12,2)]],
'swing':[[(0,5),(7,3),(13,2)],[(2,2),(6,4),(12,3)],[(0,6),(10,2)],[(2,3),(8,3),(14,2)]],
'funk':[[(0,2),(3,2),(6,2),(11,3)],[(0,4),(6,2),(9,2),(14,2)],[(0,2),(4,2),(7,3),(12,2)],[(0,3),(6,2),(10,2),(14,2)]],
'break':[[(0,3),(6,2),(11,2)],[(0,5),(7,3),(14,2)]],
'race':[[(0,3),(6,2),(12,2)],[(0,6),(10,3),(14,2)]],
'half':[[(0,6),(8,5)],[(0,4),(6,4),(12,3)]],
'mist':[[(0,12)],[(0,7),(9,6)]],
}
KICKS={
'silk':[[0,7,10],[0,6,10,14],[0,3,7,10],[0,6,8]],
'swing':[[0,8],[0,6,10],[0,8],[0,7,10]],
'funk':[[0,3,6,10],[0,6,9,14],[0,3,7,10,14],[0,6,8,11]],
'break':[[0,3,6,10,11],[0,2,7,10,14],[0,5,6,8,11],[0,3,6,10,14]],
'race':[[0,3,6,8,11,14],[0,2,6,8,10],[0,3,7,8,10,14],[0,6,8,11,14]],
'half':[[0,6,11],[0,3,6,14]],'mist':[[0],[0,10]]}

def drums(m,b,g,i,a,fill=0,stop=16):
    def hit(at,k,v,p=0):
        if at<stop: m.drum(k,b+at/4,v*a,p)
    soft=g in ('silk','swing','mist')
    v=KICKS[g][i%len(KICKS[g])]
    for at in v:
        hit(at,'k' if soft else 'K',(.86 if at==0 else .57 if at-1 in v else .73))
    if g=='mist':
        if i%2: hit(8,'r',.39,-.17)
        for j in range(4): hit(j*4+2,'m',.076,.47)
        return
    if g=='swing':
        # Triplet skip on the ride. A quiet hi-hat foot marks two and four.
        for j in (0,4,6.67,8,12,14.67):
            hit(j,'R',.143 if j%4==0 else .086,.38)
        for j in (4,12): hit(j,'h',.095,-.38)
    else:
        for j in range(0,16,2):
            if j>11 and fill==2: continue
            opening=j==14 and not fill and i%2==0 or j==6 and i%4==1
            k='o' if opening else 'H' if j%4==0 else 'h'
            hit(j,k,(.126 if opening else .083 if j%4==0 else .061),-.24)
        if g in ('silk','funk','break','half'):
            for j in (1,3,5,7,9,11,13,15):
                if j%4==1 and i%2: continue
                hit(j,'m' if soft or g=='funk' else 'h',.033 if j%4==1 else .052,.45)
        if g=='race' and i>=4:
            for j in range(0,16,4): hit(j,'b' if j==0 else 'R',.093,.45)
    accents=(8,) if g=='half' else (4,12)
    for j in accents:
        if fill==2 and j>=12: continue
        hit(j,'r' if soft else 'S' if g in ('break','race','half') else 's',.44 if soft else .635,-.06)
    for j in ((3,7,10,15) if i%2 else (2,5,9,13)):
        if (fill and j>10) or (soft and j<7): continue
        hit(j,'g',m.rnd.uniform(.064,.158),-.12)
    if g in ('silk','funk') and i%4 in (1,2,3):
        for j,k in ([(3,'6'),(6,'5'),(10,'4'),(14,'5')] if i%2 else [(7,'5'),(11,'4'),(14,'6'),(15,'5')]):
            hit(j,k,.126 if j%2 else .177,.34 if k=='4' else -.38)
    if fill==1:
        for j,k,v in ((11,'g',.15),(13,'1',.26),(14,'s',.39),(15,'2',.28)):
            hit(j,k,v,.28-j%2*.42)
    elif fill==2:
        for at,k,v,p in [(10,'s',.35,-.13),(11,'g',.26,-.11),(12,'1',.51,-.45),(13,'2',.48,-.1),(14,'3',.57,.36),(15,'s',.44,.1)]:
            hit(at,k,v,p)

def low(m,b,g,i,a,c,nxt,stop):
    r,ns=VOICES[c]
    nextroot=VOICES[nxt][0]
    third=4 if c in ('b','f','eb','ab','db','dm7','x','A','C','F','D','G','E','B') else 3
    offsets={'r':r,'8':r+12,'5':r+(6 if c=='e' else 7),'3':r+third,'>':nextroot+1,'<':nextroot-1}
    v=LINES[g][i%len(LINES[g])]
    for item in v.split():
        at,k,d=item.split(':')
        j=int(at)
        if j>=stop: break
        strength=(.59 if j==0 else .43 if k=='8' else .38 if j%2 else .51)
        bend=(-1 if i%2 else 1)*.124 if k=='8' and j%4 else 0
        if k=='r' and j==0 and i%4==2: bend=-.138
        m.note('up' if g in ('silk','swing') else 'bass',b+j/4,offsets[k],min(stop-j,int(d))*.222,a*strength,0,bend)

def chords(m,b,g,i,a,c,stop,soloist):
    soft=g in ('silk','swing','mist')
    for at,d in KEYS[g][i%len(KEYS[g])]:
        if at>=stop: break
        ns=VOICES['A' if c=='as' and at>=8 else c][1]
        if at and d<=3 and i%2==1: ns=ns[1:]
        v=a*(.136 if soft else .146)*(.89 if at>0 else 1)*(.84 if soloist=='ep' else 1)
        for j,n in enumerate(ns):
            m.note('ep',b+at/4,n,min(stop-at,d)*.219,v*(.93+.05*j),-.38+.174*j,.55 if soft else 1,.011*j)
    if soloist in ('-','harp') or g=='mist':
        ns=VOICES[c][1]
        seq=(0,2,1,3,2,1) if i%2 else (1,2,3,0,1,2)
        for j,k in enumerate(seq):
            at=2+j*2
            if at>=stop: break
            m.note('ep',b+at/4,ns[k]+(12 if j>=3 else 0),.74,a*.093,.43,.75)

def strings(m,b,c,i,kind,stop):
    r,ns=VOICES[c]
    if kind==1:
        for j,n in enumerate(ns):
            m.note('pad',b,n+12,stop/4,.047,-.55+j*.34)
        for j,(k,n,p) in enumerate((('viola',ns[0]+12,.31),('violin',ns[2]+12,-.35))):
            m.tone(k,m.at(b),n+m.shift,stop*m.beat/4,.079,p,.78,attack=.22,release=.34,swell=.57)
    elif kind==2:
        for j in range(8):
            if 2*j>=stop: break
            n=[r+12,r+19,r+24,r+19][j%4]
            if c=='e' and j%2: n-=1
            m.note('cshort',b+j*.5,n,.63,.165 if j%2==0 else .108,.33)
            if j%2==1: m.note('vshort',b+j*.5,ns[j//2]+12,.54,.107,-.39)
        if i%2==0:
            m.note('violin',b,ns[-1]+12,stop/4,.098,-.28)

def section(m,b,c,i,g,soloist,stop):
    ns=VOICES[c][1]
    hits=[(6,2),(11,2)] if i%4==0 else [(7,2),(10,2),(14,2)] if i%4==1 else [(0,3),(6,2)] if i%4==2 else [(4,2),(12,3)]
    if soloist in ('brass','unison'): hits=hits[-1:]
    for at,d in hits:
        if at>=stop: break
        ns=VOICES['A' if c=='as' and at>=8 else c][1]
        for j,(k,n) in enumerate((('blast',ns[0]),('stacc',ns[2]),('stacc',ns[-1]+12))):
            m.note(k,b+at/4,n,d*.265,.138 if j<2 else .107,.29-.31*j)

def phrase(m,b,line,who,stop=16,level=1):
    if who=='-': return
    for at,n,d,style in parse(line):
        if at>=stop: break
        d=min(d,stop-at)
        dur=d*.237
        v=level*(1.11 if style=='!' else .86 if d<2 else .93 if d<3 else 1)
        t=b+at/4
        if who=='ep':
            m.note('ep',t,n,dur+.079,v*.307,.1,1.08)
            if d>=4: m.note('harp',t,n+12,dur+.48,v*.093,.29)
        elif who=='harp':
            m.note('harp',t,n,dur+.98,v*.29,.17)
            if d>2: m.note('glock',t,n+12,dur+.67,v*.068,-.23)
        elif who=='strings':
            m.note('violin' if d>2 else 'vshort',t,n,dur,v*.34,-.22)
            m.note('viola',t,n-12,dur,v*.203,.26)
            if d>=4: m.note('lead',t,n,dur,v*.123,.15,-1)
        elif who in ('mute','flute','trumpet'):
            m.note(who,t,n,dur,v*(.316 if who=='mute' else .355),.067,1)
            if d>2:
                m.note('echo',t,n,dur,v*.115,-.12,-1 if style=='~' else 0)
            if who=='mute' and style=='~':
                m.note('mute',t-.151,n-2,.11,v*.143,.04,1)
        elif who=='lead':
            m.note('lead',t,n,dur,v*.373,-.07,-1 if style=='~' else 0)
            if d>2: m.note('trumpet',t,n,dur,v*.143,.21,1)
        elif who in ('brass','unison'):
            m.note('stacc' if d<=2 else 'trumpet',t,n,dur+.062,v*.298,-.143,2)
            m.note('blast' if d<=2 else 'brass',t,n-12,dur+.086,v*.217,.236)
            if who=='unison': m.note('lead',t,n,dur,v*.213,.019,-1 if style=='~' else 0)
        else: raise ValueError(who)

def crash(m,b,gain=.27):
    m.hit('cymbal-crash1_mp',m.at(b),gain,-.24,.61,1.14,1.96)
    m.hit('BDrumNewhit_v7',m.at(b),gain*.95,0,.24,1.1,1.06)

def lift(m,b,d,gain=.21):
    t,dur=m.at(b),d*m.beat
    m.hit('susCymb1-hit_mp',t-dur,gain,.36,.58,.9,dur,reverse=True,attack=dur*.42,release=.063)
    m.whoosh(t-dur*.81,dur*.98,gain*.68,160,2350,-.11,at=.81)

def bar(m,idx,setting,sub,nxt,stop=16,fill=None):
    g,grid,who,keys,bass,horns,pad,energy,shift=setting
    m.shift=shift
    i=sub%8
    b=idx*4
    c,line=CHARTS[grid][i]
    if g=='climb':
        g='half' if i<4 else 'race'
        energy*=.68+.055*i
        if i>=4:
            for j in range(16):
                if i<6 and j%2: continue
                if j<stop: m.drum('g',b+j/4,(.087+.024*(i-4)+j*.007),-.21)
    m.swing={'silk':.038,'funk':.021,'break':.016}.get(g,0)
    if fill is None:
        fill=1 if i==3 else 2 if i==7 else 0
    drums(m,b,g,i,energy,fill,stop)
    low(m,b,g,i,bass,c,nxt,stop)
    chords(m,b,g,i,keys,c,stop,who)
    if pad: strings(m,b,c,i,pad,stop)
    if horns: section(m,b,c,i,g,who,stop)
    phrase(m,b,line,who,stop)
    if i==0 and g not in ('silk','mist','swing'):
        crash(m,b,.231)
    if i==7 and g not in ('silk','mist','swing'):
        lift(m,b+4,2,.154)
    if c=='as' and stop>=12:
        # Resolve the suspension as the melody reaches C sharp.
        for j,n in enumerate(VOICES['A'][1]):
            m.note('ep',b+2.5,n,.92,.121,.32-.16*j,.78)

def loop(name):
    bpm,rows=SETS[name]
    m=Band(len(rows)*8,bpm,99+bpm,True)
    if name=='shop':
        m.rain(-.93,32*m.beat+1.27,.021)
        m.rain(m.length-32*m.beat,32*m.beat+.65,.016)
    for s,setting in enumerate(rows):
        print(name,'section',s+1,flush=True)
        for i in range(8):
            nxt=CHARTS[(rows[(s+1)%len(rows)] if i==7 else setting)[1]][(i+1)%8][0]
            stop=12 if s==len(rows)-1 and i==7 else 16
            bar(m,s*8+i,setting,i,nxt,stop)
        if setting[0] in ('mist','silk') and rows[(s+1)%len(rows)][0] not in ('silk','mist','swing'):
            lift(m,32*(s+1),4,.191)
    if name in ('combat','final'):
        m.boom(0,.93,1.08,'D2')
        m.hit('EthnicLargeSticks_hit_fff',0,.37,0,.33,1.12,.71)
    return m.printmix(name)

def results(name):
    win=name=='win'
    m=Band(6,120,41 if win else 42,False)
    if win:
        for i,c in enumerate(('g','C','b','as','dm7')):
            b=i*4
            m.shift=0
            if i<4:
                drums(m,b,'funk',i,.93,2 if i==3 else 0,14 if i==3 else 16)
                low(m,b,'funk',i,.92,c,('C','b','as','dm7')[i],16)
                section(m,b,c,i,'funk','honor',16)
            else:
                m.drum('K',b,.9)
                m.note('bass',b,38,4,.51)
            strings(m,b,c,i,1,16)
            for j,n in enumerate(VOICES[c][1]):
                m.note('ep',b,n,3.6,.183,.24-j*.17,1,j*.031)
            line=['0:D5:3! 3:A4:2 6:C5:2 8:E5:3 11:D5:4','0:G5:5 7:E5:2 10:D5:2 12:C5:3','0:F5:4 6:D5:2 8:A4:3 11:Bb4:3','0:E5:4 6:D5:2 8:C#5:2 10:A4:3','0:D5:12!'][i]
            phrase(m,b,line,'unison')
        crash(m,0)
        lift(m,16,2,.3)
        crash(m,16,.34)
        m.boom(8,.86,1.81,'D2')
        m.hit('BellTree_Stroke1',8,.166,.43,.72,1.26,2.31)
        for j,n in enumerate((50,57,62,66,69,73,76,81,86)):
            m.note('harp',16+j*.167,n,3,.18,-.6+j*.14)
    else:
        m.rain(0,11.89,.046)
        m.hit('gongHit_p',0,.29,-.18,.48,.73,3.4)
        m.boom(0,.74,2.47,'D2')
        for i,c in enumerate(('b','g','e','x','d')):
            b=i*4
            m.note('up',b,VOICES[c][0],3,.47)
            strings(m,b,c,i,1,16)
            for j,n in enumerate(VOICES[c][1]):
                m.note('ep',b,n,3.76,.163,-.28+j*.16,.5,j*.067)
            line=['0:D5:5 7:A4:3 12:C5:3','0:Bb4:6 8:A4:3 12:G4:3','0:F4:6 8:E4:3 12:D4:3','0:C#4:10','0:D4:11'][i]
            phrase(m,b,line,'mute',level=.83)
        m.note('harp',17.5,76,4,.144,.43)
    return m.printmix(name)

if __name__=='__main__':
    from nightline import title
    from stop79 import story,dawn
    from trailer import trailer
    sessions={'title':title,'story':story,'dawn':dawn,'film':trailer}
    for name in sys.argv[1:] or [*SETS,'win','lose',*sessions]:
        if name in SETS: loop(name)
        elif name in ('win','lose'): results(name)
        elif name in sessions: sessions[name]()
        else: raise ValueError(name)
