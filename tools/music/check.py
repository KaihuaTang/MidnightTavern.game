"""Decode the release masters and check tempo, levels, stereo and cue boundaries."""
import json
from studio import *


LENGTHS = {'sfx':78.041, 'accents':76.54, 'title':48*240/108, 'story':192,
           'dawn':48, 'shop':56*240/94, 'combat':96, 'final':56*240/156,
           'win':12, 'lose':12, 'film':96}


def decode(name):
    if name=='film':
        path=ROOT/'film/midnight-score.wav'
        x,rate=sf.read(path,dtype='float32')
        assert sf.info(path).subtype=='PCM_24'
        assert rate==48000 and x.shape==(4608000,2)
        assert not np.any(x[83*rate:84*rate]),'logo break'
        return signal.resample_poly(x,147,160,axis=0)
    data=subprocess.check_output([FFMPEG,'-v','error','-i',str(OUT/(name+'.mp3')),
                                  '-f','f32le','-ac','2','-ar','44100','-'])
    return np.frombuffer(data,dtype='<f4').reshape(-1,2)


def db(x):
    return 20*np.log10(max(1e-8,float(x)))


def check_fx(name,x):
    accent=name=='accents'
    src='accents.js' if accent else 'sounds.js'
    table=(ROOT/'src/data'/src).read_text()
    table={k:json.loads(v) for k,v in re.findall(r'^  (\w+): (\[[^\]]+\])',table,re.M)}
    assert len(table)==(44 if accent else 78)
    fast={'swarm':.50,'spring':.16,'land':.17,'crack':.17}
    if accent:
        path=ROOT/'film/accents.wav'
        y,rate=sf.read(path,dtype='float32')
        assert sf.info(path).subtype=='PCM_24'
        assert rate==48000 and y.shape==(3673920,2)
        master=signal.resample_poly(y,147,160,axis=0)
        assert len(master)==len(x)
        assert all(table[k][1]==d for k,d in fast.items())
    last=0
    for k,(start,span) in table.items():
        i=frames(start)
        j=i+frames(span)
        assert i-last==frames(.14) and j<=len(x)
        pad=x[last+frames(.047):i-frames(.047)]
        assert db(rms(pad))<-71,(k,'bleed')
        last=j
        y=x[i:j]
        onset=np.flatnonzero(np.abs(y).max(1)>.01)[0]/SR
        assert onset<(.003 if k in fast else .02 if accent else .06)
        assert .03<level(y,.042)<.25,(k,onset)
        if accent:
            assert np.corrcoef(master[i:j].ravel(),y.ravel())[0,1]>.94,k
        print(f'{k:11} {onset*1000:4.1f} ms  {db(level(y,.042)):5.1f} dB body  {db(np.max(abs(y))):5.1f} dB peak')
    assert len(x)-last==frames(.14)
    return set(table)


def measure(x):
    f,p=signal.welch(x.mean(1),fs=SR,nperseg=8192)
    edges=(0,90,160,400,1000,2500,6500,18000)
    energy=[10*np.log10(p[(f>=i)&(f<j)].sum()/p.sum()) for i,j in zip(edges,edges[1:])]
    print('relative band dB',np.round(energy,1),'side/mid %.2f dB'%db(rms(x[:,0]-x[:,1])/rms(x[:,0]+x[:,1])))
    loudness=lufs(x)
    print('I %.1f LUFS, LRA %.1f LU, true peak %.1f dBTP'%loudness)
    assert loudness[-1]<-1.5 and -22<loudness[0]<-14.8


def film_levels(x):
    print('film RMS / 2 seconds',[round(float(db(rms(y))),1) for y in np.split(x,48)])
    for t in (31.5,47.5,63.5,83):
        assert db(rms(x[frames(t+.09):frames(t+.46)]))<-39,t
    for t in (8,16,24,32,36,40,44,46,60,61,62,62.5,63,64,68,72,76,78,79,80,81,82,84,88,90):
        hit=db(rms(x[frames(t):frames(t+.075)]))
        assert hit>-18.2,t
        print('Hit %4.1f s  %5.1f dB RMS'%(t,hit))


if __name__=='__main__':
    keys=set()
    for name,span in LENGTHS.items():
        x=decode(name)
        print(name, len(x), 'frames', len(x)/SR)
        assert np.isfinite(x).all() and np.abs(x).max()<.96
        assert abs(len(x)-frames(span))<=1
        assert rms(x[:,0]-x[:,1])>.001
        if name in ('sfx','accents'):
            names=check_fx(name,x)
            assert not keys.intersection(names)
            keys.update(names)
        elif name=='film':
            film_levels(x)
        else:
            assert max(abs(x[-1]-x[0]))<.01
            assert np.corrcoef(x.T)[0,1]>.37
        measure(x)
    print('Audio checks passed.',len(keys),'unique effects.')
