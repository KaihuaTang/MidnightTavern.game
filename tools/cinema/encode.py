"""Encode the uncompressed offline game capture and mastered stereo score."""
import json, os, subprocess
from mix import WORK, BASE, FF
from chapters import metadata, edit, FPS, SECONDS, FRAMES

frames=WORK/'raw'
clips=[json.loads((frames/(s['key']+'.json')).read_text()) for s in edit['shots']]
assert all(c['count']==c['hi']-c['lo'] for c in clips)
assert len({c['hash'] for c in clips})==1
subprocess.run(['node','tools/cinema/continuity.mjs'],cwd=BASE,check=True)
assert all(c['info']['gl'] is True and c['width']>=1920 and c['height']*16==c['width']*9 for c in clips)
assert clips[0]['lo']==0 and clips[-1]['hi']==FRAMES
assert all(a['hi']==b['lo'] for a,b in zip(clips,clips[1:]))
assert all((frames/f'{i:04d}.png').stat().st_size>2400 for i in range(FRAMES))
chapter_pts=','.join(str(float(s['from'])) for s in clips if s['from'])
out=BASE/'dist/MidnightTavern_Trailer.mp4'
tmp=WORK/'master.mp4'
# Two passes through the original game frames keep the 96 second MP4 below
# the GitHub object ceiling while giving more data to complex battle shots.
inputs=[FF,'-hide_banner','-nostdin','-v','warning','-progress','pipe:1','-stats_period','14','-y',
 '-threads','4','-framerate',str(FPS),'-start_number','0','-i',str(frames/'%04d.png')]
video=['-filter_threads','3',
 '-vf','scale=1920:1080:flags=lanczos+accurate_rnd+full_chroma_int:out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1,setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709',
 '-t',str(SECONDS),'-r',str(FPS),'-c:v','libx264','-pix_fmt','yuv420p','-profile:v','high','-preset','slow',
 '-b:v','7936k','-passlogfile',str(WORK/'h264-1080'),
 '-x264-params','colorprim=bt709:transfer=bt709:colormatrix=bt709:aq-mode=3:aq-strength=0.81:deblock=-1,-1',
 '-g','60','-keyint_min','12','-force_key_frames',chapter_pts,
 '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-threads','7']
subprocess.run([*inputs,*video,'-pass','1','-an','-f','null',os.devnull],check=True)
args=[*inputs,'-i',str(WORK/'trailer.wav'),'-f','ffmetadata','-i',metadata(WORK/'chapters.txt'),
 '-map','0:v','-map','1:a','-map_chapters','2',*video,
 '-pass','2','-c:a','aac','-b:a','256k','-ar','48000','-movflags','+faststart',
 '-metadata','title=零时酒馆 · MIDNIGHT TAVERN',
 '-metadata','artist=制作人 · 总设计 汤凯华 / Producer & Lead Designer Kaihua Tang | Implementation · GPT-6.3-Astra',
 '-metadata','copyright=CC BY-SA 3.0 · Includes adaptations from RINGFALL and the SCP Wiki. See the accompanying manual for full credits.',
 '-metadata','description=第 79 站实机预告片 · Station 79 Gameplay Trailer | 简体中文 · English',
 '-metadata:s:a','title=The Moment You Board · Original stereo score and game effects',str(tmp)]
subprocess.run(args,check=True)
assert tmp.stat().st_size<100*1024**2
os.replace(tmp,out)
print(out.name,out.stat().st_size)



