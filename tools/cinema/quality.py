"""Compare the whole decoded trailer with a Lanczos resize of the capture.
Requires FFmpeg with libvmaf. Each frame is compared with the same game tick.
"""
import json
import subprocess
from hashlib import sha256

from chapters import BASE, WORK, FRAMES, FPS
from soundstage import FF

movie=BASE/'dist/MidnightTavern_Trailer.mp4'
reference=WORK/'raw'/'%04d.png'
report=WORK/'vmaf.json'
capture=json.loads((WORK/'raw/junction.json').read_text())
sha=sha256(movie.read_bytes()).hexdigest()
measured=json.loads((WORK/'measured.json').read_text())
assert measured['sha256']==sha and movie.stat().st_size<100*1024**2
vf='scale=1920:1080:flags=lanczos+accurate_rnd+full_chroma_int:out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1,setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709'
args=[FF,'-nostdin','-v','warning','-progress','pipe:1','-stats_period','25','-threads','3','-i',str(movie),
      '-threads','4','-framerate',str(FPS),'-i',str(reference),'-filter_complex_threads','4',
      '-filter_complex',f'[1:v]{vf}[ref];[0:v][ref]libvmaf=n_threads=6:log_fmt=json:log_path={report.name}',
      '-an','-f','null','-']
subprocess.run(args,cwd=WORK,check=True)
data=json.loads(report.read_text())
scores=[row['metrics']['vmaf'] for row in data['frames']]
assert len(scores)==FRAMES
mean=sum(scores)/FRAMES
assert mean>92,mean
minimum=min(scores)
qc=dict(game=capture['hash'],movie=sha,bytes=movie.stat().st_size,frames=len(scores),
        comparedWith='Every original 2560 × 1440 game capture, resized to 1920 × 1080, BT.709 limited range',
        libvmaf=data['version'],mean=round(mean,3),p01=round(sorted(scores)[len(scores)//100],3),
        minimum=round(minimum,3),lowestFrame=scores.index(minimum))
print(qc)
(BASE/'docs/verification/trailer-quality.json').write_text(json.dumps(qc,ensure_ascii=False,indent=2)+'\n')

