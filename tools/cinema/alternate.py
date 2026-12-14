"""Optional VP9 edition for browsers without an offline H.264 decoder.

The embedded player always offers the original MP4 for download. This second
track is made directly from the same PNG frames and 24-bit stereo mix.
"""
import json
import os
import subprocess
import sys
from hashlib import sha256

import av
import numpy as np

from chapters import FRAMES, FPS, SECONDS, edit, metadata
from mix import BASE, WORK, FF, HZ, decode, meter

master = BASE / 'dist/MidnightTavern_Trailer.mp4'
out = WORK / 'alternate.webm'
tmp = WORK / 'alternate.part.webm'
measured = json.loads((WORK / 'measured.json').read_text())
assert measured['sha256'] == sha256(master.read_bytes()).hexdigest()
assert measured['samples'] == SECONDS * HZ and measured['frames'] == FRAMES
if '--verify' not in sys.argv:
    clips = [json.loads((WORK / 'raw' / (s['key']+'.json')).read_text()) for s in edit['shots']]
    assert len({c['hash'] for c in clips}) == 1
    assert sum(c['count'] for c in clips) == FRAMES
    cuts = ','.join(str(s['from']) for s in clips if s['from'])
    args = [
        FF, '-hide_banner', '-nostdin', '-v', 'warning', '-progress', 'pipe:1', '-stats_period', '12', '-y',
        '-threads', '3', '-framerate', str(FPS), '-start_number', '0', '-i', str(WORK/'raw/%04d.png'),
        '-i', str(WORK/'trailer.wav'), '-f', 'ffmetadata', '-i', metadata(WORK/'chapters.txt'),
        '-map', '0:v', '-map', '1:a', '-map_chapters', '2', '-filter_threads', '2',
        '-vf', 'scale=1920:1080:flags=lanczos+accurate_rnd+full_chroma_int:out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1,setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709',
        '-t', str(SECONDS), '-r', str(FPS), '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuv420p',
        '-deadline', 'good', '-cpu-used', '2', '-b:v', '3550k', '-auto-alt-ref', '1', '-lag-in-frames', '25',
        '-row-mt', '1', '-threads', '6', '-tile-columns', '2', '-g', '60',
        '-force_key_frames', cuts, '-colorspace', 'bt709', '-color_primaries', 'bt709',
        '-color_trc', 'bt709', '-color_range', 'tv', '-c:a', 'libopus', '-b:a', '192k', '-ar', str(HZ),
        '-metadata', 'title=零时酒馆 · Midnight Tavern | Station 79',
        '-metadata', 'artist=制作人 · 总设计 汤凯华 / Producer & Lead Designer Kaihua Tang | Implementation · GPT-6.3-Astra',
        '-metadata', 'copyright=CC BY-SA 3.0. Includes adaptations from RINGFALL and the SCP Wiki. See manual.',
        str(tmp)
    ]
    # Linux WPE needs a direct, seekable data URL for WebM on file URLs.
    # At 60 MiB encoded it plays. At 72 MiB that browser rejects it.
    # Give VP9 two passes over the same 1440p frames to budget space by
    # scene complexity, keeping caption resolution, duration and Opus intact.
    log = ['-passlogfile', str(WORK / 'vp9-1080')]
    first = args[:args.index('-map')] + ['-map','0:v'] + args[args.index('-filter_threads'):args.index('-c:a')]
    first[first.index('-cpu-used') + 1] = '4'
    if '--retry-final' not in sys.argv:
        subprocess.run(first + log + ['-pass','1','-an','-f','null',os.devnull], check=True)
    subprocess.run(args[:-1] + log + ['-pass','2',str(tmp)], check=True)
    assert tmp.stat().st_size < 45*1024**2, 'Oversized WebM fallback'
    os.replace(tmp, out)
assert out.stat().st_size < 45*1024**2

# Compare each frame of the alternate decode with its time-matched master,
# including the bottom fifth of the picture where dialogue is lettered.
with av.open(str(out)) as alt, av.open(str(master)) as ref:
    a = alt.streams.audio[0].codec_context
    v = alt.streams.video[0]
    assert (a.name, a.sample_rate, a.layout.name) == ('opus', HZ, 'stereo')
    assert (v.codec_context.name, v.codec_context.width, v.codec_context.height, v.average_rate) == ('vp9',1920,1080,FPS)
    v.codec_context.thread_count = 3
    ref.streams.video[0].codec_context.thread_count = 3
    assert abs(alt.duration / av.time_base - SECONDS) < .05
    errors = []
    for i, (frame, source) in enumerate(zip(alt.decode(video=0), ref.decode(video=0), strict=True)):
        assert abs(frame.time - source.time) < .014
        luma = lambda q: q.reformat(384,216,'gray').to_ndarray().astype('f')
        delta = np.abs(luma(frame) - luma(source))
        errors.append([float(delta.mean()), float(delta[-43:].mean())])
    assert len(errors) == FRAMES
    mean, captions = np.mean(errors, axis=0)
    worst = np.max(errors, axis=0)
    print('WebM / MP4 mean luma difference at 384x216', mean, 'caption area', captions, 'worst frames', worst)
    assert mean < 2.85 and captions < 2.85 and max(worst) < 14.

sound = decode(out)[:SECONDS*HZ]
reference = decode(master)[:SECONDS*HZ]
assert sound.shape == reference.shape == (SECONDS*HZ, 2)
corr = float(np.corrcoef(sound[::16].ravel(), reference[::16].ravel())[0,1])
lufs, span, peak = meter(sound)
assert corr > .94 and abs(lufs-measured['lufsI']) < .6 and peak < -.5
print('Audio correlation', round(corr,4), 'Loudness', lufs, 'Peak', peak)
payload = {
    'sha256': sha256(out.read_bytes()).hexdigest(), 'mp4': measured['sha256'],
    'bytes': out.stat().st_size, 'frames': FRAMES, 'dimensions': [1920,1080],
    'fps': FPS, 'codec': 'VP9 + Opus', 'samples': len(sound), 'lufsI': lufs,
    'truePeak': peak, 'audioCorrelationToMP4': round(corr,5),
    'lumaMeanDelta': round(float(mean),4), 'letteringLumaMeanDelta': round(float(captions),4)
}
(WORK/'alternate.json').write_text(json.dumps(payload, indent=2)+'\n')
print('Verified the alternate VP9 edition.',payload['bytes'],'bytes')

