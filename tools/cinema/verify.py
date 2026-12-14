import av, json, numpy as np, re
from mix import meter, decode, BASE, WORK
from chapters import chapters, edit, FRAMES, SECONDS, FPS
out=BASE/'dist/MidnightTavern_Trailer.mp4'
subs=(BASE/'dist/MidnightTavern_Trailer.zh-en.srt').read_text()
blocks=subs.strip().split('\n\n')
assert len(blocks)==len(edit['captions'])
prev=0
for i,b in enumerate(blocks):
    n,times,zh,en=b.splitlines()
    assert int(n)==i+1 and re.search(r'[一-鿿]',zh) and re.search(r'[A-Za-z]',en)
    stamps=re.findall(r'00:(\d\d):(\d\d),(\d\d\d)',times)
    a,z=[int(m)*60+int(s)+.001*int(ms) for m,s,ms in stamps]
    assert prev<=a<z<=SECONDS
    lo,hi,title,translation,*_=edit['captions'][i]
    assert zh==title and en==translation and abs(lo-a)+abs(hi-z)<.0015
    assert z-a>=1.3 and len(en)/(z-a-.15)<=19 and len(zh)/(z-a-.15)<=10
    prev=z
data=out.read_bytes()
assert data.find(b'moov')<data.find(b'mdat')
del data
with av.open(str(out)) as container:
    v=container.streams.video[0]
    a=container.streams.audio[0]
    assert [v.codec_context.width,v.codec_context.height,v.average_rate,v.codec_context.format.name,v.codec_context.name]==[1920,1080,30,'yuv420p','h264']
    assert [a.codec_context.sample_rate,a.codec_context.name,a.codec_context.layout.name]==[48000,'aac','stereo']
    actual=container.chapters()
    assert len(actual)==len(chapters)
    for (start,title),end,ch in zip(chapters,[t for t,_ in chapters[1:]]+[SECONDS],actual,strict=True):
        assert title==ch['metadata']['title']
        assert abs(ch['start']*float(ch['time_base'])-start)<.0005
        assert abs(ch['end']*float(ch['time_base'])-end)<.0005
    print(len(actual),'bilingual chapter marks')
    t=container.duration/av.time_base
    assert abs(t-SECONDS)<.025
    print('1080p30',v.codec_context.profile,SECONDS,'seconds',a.codec_context.sample_rate,'Hz',v.frames,'video frames')
    bright=[];motion=[];previous=None
    for index,frame in enumerate(container.decode(video=0)):
        assert abs(frame.time-index/30)<.0001
        small=frame.reformat(160,90,'gray').to_ndarray().astype('f')
        bright.append(float(small.mean()))
        if previous is not None:motion.append(float(np.abs(small-previous).mean()))
        previous=small
    assert len(bright)==FRAMES
    flat=[i+1 for i,delta in enumerate(motion) if delta<.016 and bright[i]>8 and i<FRAMES-20]
    print('Near-stationary frames',flat[:36])
    longest=max([len(block) for block in np.split(flat,np.where(np.diff(flat)>1)[0]+1)])
    print('Longest near-identical section',longest)
    assert longest<15, 'Unexpected freeze'
    assert v.codec_context.colorspace==1 and v.codec_context.color_trc==1 and v.codec_context.color_primaries==1
    dark=[i for i,x in enumerate(bright) if x<5]
    assert all(i<16 or 82.74*FPS<=i<=84.06*FPS or i>95.6*FPS for i in dark)
    print('Low-light transition frames',dark)
    print('Image brightness median',round(float(np.median(bright)),1),'Motion (average frame delta)',round(float(np.mean(motion)),2))
    snaps=sorted([(d,i+1) for i,d in enumerate(motion)],reverse=True)
    print('Strongest cut/impacts',[(round(x[1]/30,2),round(x[0],1)) for x in snaps[:12]])
    (WORK/'qc.json').write_text(json.dumps({'brightness':bright,'delta':motion}))
pcm=decode(out)[:48000*SECONDS]
assert len(pcm)==SECONDS*48000
assert np.max(np.abs(pcm[round(83.08*48000):round(83.92*48000)]))<.0001
coherence=float(np.corrcoef(pcm.T)[1,0])
print('L/R correlation',round(coherence,3))
assert .15<coherence<.989
lufs,lra,peak=meter(pcm)
print(lufs,'LUFS-I',lra,'LU range',peak,'dBTP')
assert -15.8<lufs<-13.8 and peak<-1.0
print('OK · all frames decoded · fast start · stereo · 31 bilingual cues')



from hashlib import sha256
(WORK/'measured.json').write_text(json.dumps({
    'sha256':sha256(out.read_bytes()).hexdigest(), 'seconds':t, 'frames':len(bright),
    'dimensions':[1920,1080], 'video':'H.264 High / 4:2:0 / 30 fps / BT.709',
    'audio':'AAC stereo / 48000 Hz', 'samples':len(pcm), 'lufsI':float(lufs),
    'truePeak':float(peak), 'correlation':round(coherence,3), 'longestFreeze':longest, 'range':float(lra), 'chapters':len(actual),
    'subtitles':len(blocks), 'fastStart':True,'darkFrames':dark,
    'medianBrightness':round(float(np.median(bright)),1),'meanAbsFrameChange':round(float(np.mean(motion)),2)
},indent=2)+'\n')


