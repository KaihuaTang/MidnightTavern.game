"""One edit list for frame counts, chapters, mix automation and captions."""
from pathlib import Path
import json

BASE = Path(__file__).resolve().parents[2]
WORK = BASE / '.work/film'
edit = json.loads((WORK / 'edit.json').read_text(encoding='utf-8'))
chapters = [(t, z + ' · ' + e) for t, z, e in edit['chapters']]
FPS = 30
SECONDS = edit['shots'][-1]['to']
FRAMES = round(SECONDS * FPS)
assert (len(edit['shots']), FRAMES, SECONDS) == (46, 2880, 96)
assert (len(chapters), len(edit['captions'])) == (11, 31)
assert all(a['to'] == b['from'] for a, b in zip(edit['shots'], edit['shots'][1:]))

def metadata(path):
    lines = [';FFMETADATA1']
    for (start, title), end in zip(chapters, [t for t, _ in chapters[1:]] + [SECONDS], strict=True):
        lines.extend(['[CHAPTER]', 'TIMEBASE=1/1000', f'START={round(start*1000)}', f'END={round(end*1000)}', f'title={title}'])
    path.write_text('\n'.join(lines)+'\n', encoding='utf-8')
    return str(path)

