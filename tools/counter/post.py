"""Print At the Counter, an uncut mouse demonstration with in-game audio.
--proof monitors the 60 Hz pointer rehearsal. --verify rechecks the final print.
"""
import json
import os
import sys
import subprocess
from pathlib import Path
from hashlib import sha256
import av
import soundfile as sf
import numpy as np
from scipy import ndimage

ROOT=Path(__file__).resolve().parents[2]
sys.path[:0]=[str(ROOT),str(ROOT/'tools/cinema')]
from soundstage import FF,HZ,at,db,smooth,foley,decode,meter
from tools.music.foyer import render as counter_stem

proof='--proof' in sys.argv
work=ROOT/'.work/counter'
src=work/('proof' if proof else 'raw')
take=json.loads((src/'take.json').read_text(encoding='utf-8'))
seconds,fps=take['seconds'],take['fps']
events=take['events']
wav=work/('monitor.wav' if proof else 'print.wav')
master=ROOT/'dist/MidnightTavern_Counter.mp4'
subs=master.with_suffix('.zh-en.srt')
artist='制作人 · 总设计 汤凯华 / Producer & Lead Designer · Kaihua Tang | Midnight Tavern · GPT-6.3-Astra'
title='零时酒馆 · 柜台实录 / Midnight Tavern · At the Counter'
digest=lambda p:sha256(p.read_bytes()).hexdigest()

def validate():
    source=subprocess.check_output(['node','--input-type=module','-e',
        'import {verifiedCaptureHash} from "./tools/pack.mjs";console.log(verifiedCaptureHash())'],cwd=ROOT,text=True).strip()
    assert source==take['source'] and digest(ROOT/'tools/counter/record.mjs')==take['movement']
    assert take['setup']['webgl'] and take['full']!=proof
    assert (seconds,fps)==(20,60)
    assert len(take['clicks'])==6 and take['path'][0][1:]==take['path'][-1][1:]
    flags=take['flags']
    steps=['glint','flip','drag','visor','captured','open','allEight','tug','resistance','guard','letGo','newSpread']
    assert all(flags[a][0]<=flags[b][0] for a,b in zip(steps,steps[1:])),flags
    assert flags['captured'][0]<flags['tug'][0]<flags['guard'][0]<flags['captured'][1]
    assert flags['allEight'][1]-flags['allEight'][0]>fps*3
    assert flags['captured'][1]-flags['captured'][0]>fps*5
    cues=['purr','part','unfurl','snare','strain','guard','fold']
    assert [e['name'] for e in events if e['name'] in cues]==cues
    end=0
    for a,b,zh,en in take['beats']:
        assert end<=a<b<=seconds and len(zh)/(b-a)<10 and len(en)/(b-a)<21
        end=b
    if not proof:
        assert abs(take['setup']['dpr']-1.2)<.001
        assert all((src/f'{i:04d}.png').stat().st_size>80000 for i in range(seconds*fps))
    print('Verified the pointer path, three clicks, twelve actions and seven captions')

def mix():
    n=at(seconds)
    music=decode(ROOT/'public/audio/title.mp3')[:n].copy()
    # Leave the playing order and stereo position of each live cue intact.
    # Lift the quieter tissue sounds and make room for them in the score.
    cassette=[e for e in events if e.get('bank')!='foyer']
    trim={'foil':-2.,'tick':-3.,'strain':1.,'part':2.6,'unfurl':2.4,'fold':2.,'snare':2.9,'guard':2.}
    signals=[(e['t'],e['name'],e['vol']*db(trim.get(e['name'],1.7)),e['pan'])
             for e in events if e.get('bank')=='foyer']
    fx=foley(cassette,take,seconds)
    counter=counter_stem(signals,seconds,rate=HZ)
    assert counter.shape==fx.shape==music.shape==(n,2) and abs(counter).max()>.05
    print('Music / interface / counter',meter(music),meter(fx),meter(counter))
    fx+=counter
    energy=np.mean(fx.reshape(-1,480*2)**2,axis=1)**.5
    peak=ndimage.gaussian_filter1d(ndimage.maximum_filter1d(energy,14),8)
    duck=np.interp(np.arange(n),np.arange(len(peak))*480,1.-np.minimum(.27,1.94*peak))
    u=np.arange(n)/HZ
    music*=((smooth(u/.27)*smooth((seconds-u)/1.24))*duck)[:,None]
    fx*=smooth((seconds-u)/.28)[:,None]
    premix=music*.60+fx*1.1
    total=premix*db(-15.3-meter(premix)[0])
    peak=ndimage.maximum_filter1d(np.max(np.abs(total),axis=1),at(.042))
    coeff=ndimage.gaussian_filter1d(np.minimum(1.,.766/np.maximum(.01,peak[::32])),9)
    total*=np.interp(np.arange(n),np.arange(len(coeff))*32,coeff)[:,None]
    assert np.isfinite(total).all() and np.max(abs(total[-5:]))<.001 and np.max(abs(total))<.9
    print('Print LUFS-I, LU range, dBTP',meter(total))
    sf.write(wav,total,HZ,subtype='PCM_24')

def stamp(t):
    ms=round(t*1000)
    return f'00:00:{ms//1000:02},{ms%1000:03}'
def captions():
    return ''.join(f'{i}\n{stamp(a)} --> {stamp(b)}\n{zh}\n{en}\n\n'
                   for i,(a,b,zh,en) in enumerate(take['beats'],1))

def encode():
    temp=work/'counter.mp4'
    cmd=[FF,'-y','-hide_banner','-nostdin','-loglevel','warning','-progress','pipe:1','-stats_period','15',
         '-framerate',str(fps),'-start_number','0','-threads','3','-i',str(src/'%04d.png'),'-i',str(wav),
         '-map','0:v','-map','1:a','-filter_threads','3','-vf',
         'scale=1920:1080:flags=lanczos+accurate_rnd+full_chroma_int:out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1,setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709',
         '-c:v','libx264','-profile:v','high','-preset','slow','-threads','6','-crf','16.5',
         '-x264-params','colorprim=bt709:transfer=bt709:colormatrix=bt709:aq-mode=3:aq-strength=.9:deblock=-1,-1',
         '-g','120','-keyint_min','18','-colorspace','bt709','-color_primaries','bt709',
         '-color_trc','bt709','-color_range','tv','-pix_fmt','yuv420p','-t',str(seconds),
         '-c:a','aac','-b:a','256k','-ar',str(HZ),'-ac','2','-movflags','+faststart',
         '-metadata','title='+title,'-metadata','artist='+artist,
         '-metadata','copyright=CC BY-SA 3.0. Includes adaptations from RINGFALL and the SCP Wiki. See the manual.',str(temp)]
    subprocess.run(cmd,check=True)
    assert temp.stat().st_size<100*1024*1024
    os.replace(temp,master)
    subs.write_text(captions(),encoding='utf-8')

def verify():
    assert subs.read_text(encoding='utf-8')==captions()
    buf=master.read_bytes()
    assert 0<buf.index(b'moov')<buf.index(b'mdat')
    with av.open(str(master)) as mp4:
        assert mp4.metadata['artist']==artist and mp4.metadata['title']==title
        video,audio=mp4.streams.video[0],mp4.streams.audio[0]
        cv,ca=video.codec_context,audio.codec_context
        assert [cv.width,cv.height,cv.name,cv.format.name,video.average_rate]==[1920,1080,'h264','yuv420p',60]
        assert (ca.sample_rate,ca.name,ca.layout.name)==(48000,'aac','stereo')
        assert (cv.colorspace,cv.color_trc,cv.color_primaries)==(1,1,1)
        assert abs(mp4.duration/av.time_base-seconds)<.015
        prior=None
        bright=[]
        motion=[]
        cv.thread_count=4
        for i,frame in enumerate(mp4.decode(video=0)):
            assert abs(i/fps-frame.time)<.00015
            y=frame.reformat(width=384,height=216,format='gray').to_ndarray().astype('f')
            bright.append(float(y.mean()))
            if prior is not None:motion.append(float(np.mean(abs(y-prior))))
            prior=y
    assert len(bright)==seconds*fps and min(bright)>10.
    flat=np.flatnonzero(np.asarray(motion)<.011)
    longest=max(len(g) for g in np.split(flat,np.flatnonzero(np.diff(flat)>1)+1))
    assert longest<4
    pcm=decode(master)[:seconds*HZ]
    assert pcm.shape==(at(seconds),2)
    corr=float(np.corrcoef(pcm.T)[0,1])
    loud,span,peak=meter(pcm)
    assert -16.6<loud<-14.4 and peak<-1. and .1<corr<.998
    real,sr=sf.read(wav)
    match=float(np.corrcoef(real.reshape(-1),pcm.reshape(-1))[0,1])
    assert sr==HZ and match>.98
    meta=dict(file=master.name,sha256=digest(master),bytes=master.stat().st_size,game=take['source'],
      capture=take['movement'],setup=take['setup'],dimensions=[1920,1080],frames=len(bright),seconds=seconds,
      fps=fps,colorspace='BT.709',subtitles=len(take['beats']),srt=digest(subs),
      medianBrightness=round(float(np.median(bright)),2),meanFrameChange=round(float(np.mean(motion)),3),
      longestFreeze=int(longest),audioFrames=len(pcm),loudness=loud,lra=span,truePeak=peak,
      correlation=round(corr,3),mixCorrelation=round(match,4),artist=artist,gameSounds=len(events),
      counterSounds=sum(e.get('bank')=='foyer' for e in events),triggers=take['flags'],buttons=take['clicks'])
    (ROOT/'docs/verification/counter.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(master.name,meta['sha256'],len(bright),'frames,',len(pcm),'audio frames',loud,'LUFS-I',peak,'dBTP')

if __name__=='__main__':
    validate()
    if '--verify' not in sys.argv:mix()
    if not proof:
        if '--verify' not in sys.argv:encode()
        verify()

