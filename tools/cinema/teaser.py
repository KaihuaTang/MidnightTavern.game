"""Inline GitHub preview of the two foyer shots. Reuses directed game frames."""
import json
import subprocess
from chapters import BASE, WORK
from soundstage import FF


def main():
    source = json.loads((BASE / 'dist/manifest.json').read_text())['coreSHA256']
    frames = WORK / 'raw'
    owner, pilot = (json.loads((frames / (key + '.json')).read_text()) for key in ('owner', 'pilot'))
    assert source == owner['hash'] == pilot['hash']
    assert owner['hi'] == pilot['lo']
    count = pilot['hi'] - owner['lo']
    assert count == 180
    gallery = BASE / 'docs/gallery'
    gallery.mkdir(exist_ok=True)
    output = gallery / 'doorman.webp'
    subprocess.run([
        FF, '-y', '-v', 'error', '-nostdin', '-threads', '3', '-framerate', '30',
        '-start_number', str(owner['lo']), '-i', str(frames / '%04d.png'), '-t', '6',
        '-filter_threads', '3', '-vf',
        'fps=15,scale=736:414:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p',
        '-c:v', 'libwebp_anim', '-an', '-loop', '0', '-quality', '72',
        '-compression_level', '4', str(output)
    ], check=True)
    assert output.read_bytes().count(b'ANMF') == 90
    print(output.name, output.stat().st_size)


if __name__ == '__main__':
    main()
