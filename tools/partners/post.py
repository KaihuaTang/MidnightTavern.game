"""Night Partners · 9:16 gameplay spot, 60 frames per second, 48 kHz stereo.
Use --monitor on proof contact frames, --verify on an existing release print.
"""
import json
from pathlib import Path
import os
import sys
import subprocess
from hashlib import sha256

import av
import numpy as np
from scipy import ndimage
import soundfile as sf

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT))
sys.path.insert(0,str(ROOT/'tools/cinema'))
from soundstage import FF,HZ,at,db,smooth,air,thump,foley,room,decode,meter
from tools.music.foyer import render as counter_stem

work=ROOT/'.work/partners'
monitor='--monitor' in sys.argv
frames=work/('proof' if monitor else 'raw')
plan=json.loads(((frames if monitor else work)/'plan.json').read_text())
seconds=plan['SECONDS']
fps=plan['FPS']
assert (seconds,fps)==(24,60)
artist=plan['credit']['zh']+' / '+plan['credit']['en']+' | Midnight Tavern · GPT-6.3-Astra'
wav=work/('monitor.wav' if monitor else 'print.wav')
stem='MidnightTavern_NightPartners'
master=ROOT/'dist'/(stem+'.mp4')
subs=master.with_suffix('.zh-en.srt')
shots=[json.loads((frames/(s['key']+'.json')).read_text()) for s in plan['shots']]
chapters=['绢羽 · Kinu','一张车票 · Tickets','橘猫店长 · Boss Cat','焰尾 · Firetrail','破盾 · Shatter','末班车 · Last train','零时酒馆 · Midnight Tavern']
times=[s['from'] for s in plan['shots']]+[22,24]
digest=lambda path:sha256(path.read_bytes()).hexdigest()
def validate():
    source=subprocess.check_output(['node','--input-type=module','-e',
        'import {verifiedCaptureHash} from "./tools/pack.mjs";console.log(verifiedCaptureHash())'],cwd=ROOT,text=True).strip()
    assert source==plan['hash']
    last=0
    for s,fr in zip(plan['shots'],shots,strict=True):
        assert fr['info']['webgl'] and fr['hash']==source and fr['lo']==last
        assert fr['hi']==s['to']*fps and fr['key']==s['key']
        last=fr['hi']
        if 'venue' in s:assert fr['info']['round']==s['round'] and fr['info']['duel']
        assert fr['toolsHash']==plan['toolsHash']
        if monitor:continue
        assert (fr['width'],fr['height'],fr['frames'])==(1080,1920,fr['hi']-fr['lo'])
        assert fr['last']['triangles']>10000
        assert all((frames/f'{n:04d}.png').stat().st_size>2000 for n in range(fr['lo'],fr['hi']))
    assert last==fps*seconds
    assert all(k in shots[i]['flags'] for k,i in [('pilotBlink',0),('visor',0),('flip',1),('visor',5)])
    assert shots[-1]['flags']['credit']==plan['credit']['zh']
    # The moving arm itself must cross behind the ticket and return to
    # the front before the player tugs it. All times below are local frames.
    action=shots[2]
    flags=action['flags']
    beats=['catBlink','iris','arms','snare','coil','tug','rescue','released','carry']
    assert all(k in flags for k in beats),flags
    assert all(flags[a][0]<flags[b][0] for a,b in zip(beats,beats[1:])),flags
    assert flags['coil'][1]-flags['coil'][0]>=fps*.5,flags
    assert flags['rescue'][0]<flags['snare'][1]<flags['rescue'][1],flags
    assert flags['carry'][1]-flags['carry'][0]>=fps*.4
    expected=['purr','part','unfurl','snare','strain','guard','fold']
    assert [c['name'] for c in action['sounds'] if c['name'] in expected]==expected
    end=0
    for a,b,zh,en in plan['captions']:
        assert end<=a<b<=seconds and len(zh)/(b-a)<10 and len(en)/(b-a)<21
        end=b
    print('Validated six WebGL takes, eight arms, card wrap, Kinu rescue, carry, captions and credits')

def mix():
    music,rate=sf.read(ROOT/'film/partners-score.wav',dtype='float32')
    assert rate==HZ and music.shape==(at(seconds),2)
    cues=[item.copy() for s in shots for item in s['sounds']]
    # Place the foil and suction cups on the left at the ticket. Answer
    # from Kinu's receiver at the right. Match her short reaction delay.
    counter=[]
    for cue in cues:
        if cue.get('bank')=='foyer':
            name=cue['name']
            gain,pan={'tick':(-6,-.16),'ticket':(-2,-.19),'foil':(-1,-.21),'purr':(3,.02),'part':(2,.06),
                      'unfurl':(1,.16),'snare':(3.1,-.37),'strain':(2.7,-.31),
                      'guard':(3.5,.34),'fold':(2,.16)}[name]
            if name=='guard':cue['t']+=.145
            if name=='foil' and (cue['t']<6 or 12<cue['t']<14):gain-=6
            cue.update(trim=gain,pan=pan)
            counter.append((cue['t'],name,cue['vol']*db(gain),pan))
            continue
        cue['trim']={'rail':-5.5,'hover':-7.,'wings':1.6,'portal':2.5,'keeper':-.4,
                     'cat':1.7,'glass':.68,'shield':.35,'death':-2}.get(cue['name'],0)
    # The two title swipes have different mechanics. Open on ticket enamel
    # and end with a hand stamp, a bell and the shop owner's answer.
    fx_marks=[
      (.06,'rain',-.19,-10,1.07),(.24,'watch',-.25,-8,1.1),(.80,'rail',.23,-12,.79),
      (1.92,'mech',-.31,-6,.88),(2.64,'sign',-.25,-9,.87),(3.53,'focus',.18,-9,1.16),
      (5.77,'shuffle',-.18,-6,1.14),(6.38,'draw',.33,-6,.93),(7.37,'deal',-.34,-5,.92),
      (8.21,'dish',.23,-11,1.13),(9.39,'watch',-.31,-8,.91),(9.78,'watch',.3,-9,.76),
      (12.74,'deep',-.26,-10,.88),(14.39,'focus',.16,-9,1.26),(15.38,'draw',-.33,-7,1.1),
      (15.77,'dragon',-.19,-4,.87),(16.86,'burn',.42,-4,.92),(17.98,'draw',-.23,-7,.87),
      (18.72,'ice',.27,-5,.92),(19.92,'depart',-.23,-7,1.27),(21.68,'splitflap',.18,-5,.91),
      (22.01,'punch',-.15,-2,1.04),(22.24,'gold',.22,-7,1.04),(22.86,'cat',-.06,-1,1.01)]
    for t,k,pan,gain,speed in fx_marks:
        cues.append(dict(t=t,name=k,vol=1.,pan=pan,rate=speed,trim=gain))
    fx=foley([c for c in cues if c.get('bank')!='foyer'],plan,seconds)
    counter_mix=counter_stem(counter,seconds,rate=HZ)
    assert counter_mix.shape==fx.shape and np.isfinite(counter_mix).all() and abs(counter_mix).max()>.05
    fx+=counter_mix
    print('Counter',len(counter),'events',meter(counter_mix))
    for i,(t,span,level) in enumerate([(1.98,.75,-35),(2.58,.59,-36),(5.99,.62,-31),
             (7.96,.62,-33),(11.96,.81,-34),(14.33,.57,-34),(15.98,.59,-29.5),
             (16.52,.42,-32.5),(17.98,.47,-32),(18.61,.47,-32),(19.97,.71,-32),(22,.58,-33)]):
        air(fx,t-span*.55,span,level,1 if i%2 else -1)
    for t,gain,base in [(1.99,-21,54),(2.53,-24,58),(5.99,-23,51),(8,-24,62),
                         (12.04,-19,44),(14.27,-23,54),(16,-22,52),(16.425,-17.8,47),
                         (18.49,-17.2,51),(20.03,-22,56),(22,-18.2,45)]:
        thump(fx,t,gain,base)
    room(fx)
    fx[-at(.37):]*=smooth(np.linspace(1.,0.,at(.37)))[:,None]
    energy=np.mean(fx.reshape(-1,480*2)**2,axis=1)**.5
    peak=ndimage.gaussian_filter1d(ndimage.maximum_filter1d(energy,12),8)
    duck=np.interp(np.arange(len(fx)),np.arange(len(peak))*480,1.-np.minimum(.27,1.68*peak))
    premix=music*duck[:,None]+fx*.89
    print('Music / Foley',meter(music),meter(fx))
    total=premix*db(-14.45-meter(premix)[0])
    peak=ndimage.maximum_filter1d(np.max(np.abs(total),axis=1),at(.048))
    coeff=ndimage.gaussian_filter1d(np.minimum(1.,.768/np.maximum(.01,peak[::32])),9)
    total*=np.interp(np.arange(len(total)),np.arange(len(coeff))*32,coeff)[:,None]
    total=np.clip(total,-.790,.790)
    print('Print LUFS-I, LU range, dBTP',meter(total),'L/R',round(np.corrcoef(total.T)[0,1],3))
    assert np.max(abs(total[-3:]))<.003
    sf.write(wav,total,HZ,subtype='PCM_24')
    (work/('monitor.json' if monitor else 'mix.json')).write_text(json.dumps(cues,indent=2)+'\n')


def stamp(t):
    ms=round(t*1000)
    return f'00:00:{ms//1000:02},{ms%1000:03}'
def captions():
    return ''.join(f'{i}\n{stamp(a)} --> {stamp(b)}\n{zh}\n{en}\n\n'
                   for i,(a,b,zh,en) in enumerate(plan['captions'],1))

def encode():
    subs.write_text(captions(),encoding='utf-8')
    idx=[';FFMETADATA1']
    for title,lo,hi in zip(chapters,times[:-1],times[1:],strict=True):
        idx+=['[CHAPTER]','TIMEBASE=1/1000',f'START={lo*1000}',f'END={hi*1000}','title='+title]
    metadata=work/'cues.ffmeta'
    metadata.write_text('\n'.join(idx)+'\n',encoding='utf-8')
    tmp=work/'spot.mp4'
    force=','.join(map(str,times[1:-1]))
    cmd=[FF,'-y','-hide_banner','-nostdin','-loglevel','warning','-progress','pipe:1','-stats_period','13',
         '-threads','3','-framerate',str(fps),'-start_number','0','-i',str(frames/'%04d.png'),'-i',str(wav),
         '-f','ffmetadata','-i',str(metadata),'-map','0:v','-map','1:a','-map_chapters','2',
         '-filter_threads','3','-vf','scale=1080:1920:flags=lanczos+accurate_rnd+full_chroma_int:out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1,setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709',
         '-c:v','libx264','-profile:v','high','-preset','slow','-threads','7','-crf','17.5',
         '-x264-params','colorprim=bt709:transfer=bt709:colormatrix=bt709:aq-mode=3:aq-strength=.89:deblock=-1,-1',
         '-force_key_frames',force,'-g','120','-keyint_min','18','-colorspace','bt709','-color_primaries','bt709',
         '-color_trc','bt709','-color_range','tv','-pix_fmt','yuv420p','-t',str(seconds),'-r',str(fps),
         '-c:a','aac','-b:a','256k','-ar',str(HZ),'-ac','2','-movflags','+faststart',
         '-metadata','title=零时酒馆 · 夜班搭档 / Midnight Tavern · Night Partners',
         '-metadata','artist='+artist,
         '-metadata','copyright=CC BY-SA 3.0. Includes adaptations from RINGFALL and the SCP Wiki. See the manual.',str(tmp)]
    subprocess.run(cmd,check=True)
    os.replace(tmp,master)

def verify():
    assert subs.read_text(encoding='utf-8')==captions()
    buf=master.read_bytes()
    assert 0<buf.index(b'moov')<buf.index(b'mdat')
    with av.open(str(master)) as mp4:
        assert mp4.metadata['artist']==artist
        video,audio=mp4.streams.video[0],mp4.streams.audio[0]
        cv,ca=video.codec_context,audio.codec_context
        assert [cv.width,cv.height,cv.name,cv.format.name,video.average_rate]==[1080,1920,'h264','yuv420p',60]
        assert (ca.sample_rate,ca.name,ca.layout.name)==(48000,'aac','stereo')
        assert (cv.colorspace,cv.color_trc,cv.color_primaries)==(1,1,1)
        assert abs(mp4.duration/av.time_base-seconds)<.015
        for ch,title,t in zip(mp4.chapters(),chapters,times[:-1],strict=True):
            assert ch['metadata']['title']==title and abs(t-ch['start']*float(ch['time_base']))<.001
        prior=None
        bright=[]
        motion=[]
        cv.thread_count=4
        for i,frame in enumerate(mp4.decode(video=0)):
            assert abs(i/fps-frame.time)<.00015
            y=frame.reformat(width=216,height=384,format='gray').to_ndarray().astype('f')
            bright.append(float(y.mean()))
            if prior is not None:motion.append(float(np.mean(abs(y-prior))))
            prior=y
    assert len(bright)==seconds*fps
    dark=[i for i,v in enumerate(bright) if v<5.]
    assert all(i<13 or i>1420 for i in dark)
    flat=np.flatnonzero(np.asarray(motion)<.011)
    longest=max(len(g) for g in np.split(flat,np.flatnonzero(np.diff(flat)>1)+1))
    assert longest<15
    pcm=decode(master)[:seconds*HZ]
    assert pcm.shape==(1152000,2)
    corr=float(np.corrcoef(pcm.T)[0,1])
    loud,span,peak=meter(pcm)
    assert -15.8<loud<-13.4 and peak<-1. and .1<corr<.989
    real,_=sf.read(wav)
    match=float(np.corrcoef(real.reshape(-1),pcm.reshape(-1))[0,1])
    assert match>.98
    meta=dict(file=master.name,sha256=digest(master),bytes=master.stat().st_size,game=plan['hash'],capture=plan['toolsHash'],
      dimensions=[1080,1920],frames=len(bright),seconds=seconds,fps=fps,colorspace='BT.709',chapters=chapters,
      subtitles=len(plan['captions']),srt=digest(subs),medianBrightness=round(float(np.median(bright)),2),
      meanFrameChange=round(float(np.mean(motion)),3),longestFreeze=int(longest),audioFrames=len(pcm),
      loudness=loud,lra=span,truePeak=peak,correlation=round(corr,3),mixCorrelation=round(match,4),
      artist=artist,gameSounds=sum(len(s['sounds']) for s in shots),
      counterSounds=sum(c.get('bank')=='foyer' for s in shots for c in s['sounds']),
      shots=[dict(**s['info'],first=s['lo'],last=s['hi']-1,triggers=s['flags'],triangles=s['last']['triangles']) for s in shots])
    (ROOT/'docs/verification/night-partners.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(master.name,meta['sha256'],len(bright),'frames,',len(pcm),'audio frames',loud,'LUFS-I',peak,'dBTP')

if __name__=='__main__':
    validate()
    if '--verify' not in sys.argv:mix()
    if not monitor:
        if '--verify' not in sys.argv:encode()
        verify()

