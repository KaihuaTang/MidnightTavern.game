"""Cache the CC0 VSCO 2 Community Edition recordings used to render the score."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
import re
import subprocess
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[2]
CACHE = ROOT / '.work/music/instruments'
OLD = ROOT.parent / '.work/instruments'
def where(row):
    old = OLD / row['path']
    return old if old.is_file() and old.stat().st_size==row['size'] else CACHE / row['path']
REV = '440300901dfe9275fd84e0b7763af1f8443ae62e'
SAMPLES = {
    # name: (recording folder, filename regex). C3 in the source is middle C.
    'violin': ('Strings/Violin Section/susVib', '_v[12]'),
    'trem': ('Strings/Violin Section/Trem', '_v1'),
    'vpizz': ('Strings/Violin Section/Pizz', '_v[12]_rr1'),
    'cpizz': ('Strings/Cello Section/pizzT', '_v2_'),
    'bassbow': ('Strings/Solo Contrabass/SusNV', '_v[13]_'),
    'clarinet': ('Woodwinds/Clarinet/susLong', '_v[12]_rr1_sum'),
    'oboe': ('Woodwinds/Oboe/Vib', '_v1_Main'),
    'horn': ('Brass/F Horn/sus', '_v[123]_'),
    'hornstab': ('Brass/F Horn/stac', '_v2_rr[12]'),
    'viola': ('Strings/Viola Section/susvib', '_v[12]_'),
    'cello': ('Strings/Cello Section/susvib', '_v[13]'),
    'vshort': ('Strings/Violin Section/Spic', '_v2_'),
    'cshort': ('Strings/Cello Section/spic', '_v2_'),
    'bpizz': ('Strings/Solo Contrabass/Pizz', '_v[13]_'),
    'harp': ('Strings/Harp', '.'),
    'flute': ('Woodwinds/Flute/susvib', '_v1'),
    'brass': ('Brass/Tenor Trombone/sus', '_v[23]_'),
    'blast': ('Brass/Tenor Trombone/stac', '_v3_'),
    'trumpet': ('Brass/Trumpet/susvib', '_v[12]_'),
    'mute': ('Brass/Trumpet/harmonM-sus', '_v[13]_'),
    'stacc': ('Brass/Trumpet/stac', '_v[23]_rr[12]'),
    'glock': ('Percussion/Glock', '.'),
    'bell': ('Percussion', '^TB_hit'),
}
DRUMS = {
    'Percussion': r'^(Claves1_Hit_v2|Conga-HitN_v2|Quinto-HitN_v2|Tumba-HitN_v2|susCymb1-hitstick_(mp|pp)|susCymb1-hit-bell_mf|BDrumNewhit_v[357]|BellTree_Stroke[12]|Anvil_Hit1_v2|BrakeDrum1_Hammer_v2|LogDrum(Hi|Lo)_MedM_v2|Ratchet1-Crank|Snare2-HitSN_v[35]|Snare2-rollSN_v5|Snare2-taps_v3|Tamb1-Hit_v1|Tamb1-Shake|Triangle6-Hit_v1|bassdrum_rub1|cymbal-crash1_(ff|mp)|gongHit_(f|p)\.|gongscrape_pp|susCymb1-(hit_(mp|fff)|bow-2|cresc-(Median|Short))|timpsnaretenor_ff\.)',
    'VSCO 1 Percussion/drums/other/ethnic/giant/hand': 'Hand_hit_(ff|mp)',
    'VSCO 1 Percussion/drums/other/ethnic/giant/mallet': 'Mallet_hit_ff',
    'VSCO 1 Percussion/drums/other/ethnic/giant/sticks': 'Sticks_hit_(fff|mf)',
    'VSCO 1 Percussion/varWood': r'^(slapstick[12]|slapstick_quiet1|wood_click_(mp|pp_1)|maraca[12]|tambourine_(Down|up))\.',
    'VSCO 1 Percussion/varMetal/various': r'^(windchimes_(asc1|slowDesc1)|bell_tree_scrape1|Fing_Cymb|cabasa_[12])\.',
    'Miscellania Raw/Misc 1': r'^(zap[17]|alien[25]|vibraring[13]|bubbles[24]?|glass_break[13]|metal_hit[237]|brick_scrape|chain_grind)\.',
}
def wget(url):
    return subprocess.check_output(['curl','--retry','3','--retry-delay','1','-fsSL',url])

def index():
    p = (OLD if (OLD/'list.json').exists() else CACHE)/'list.json'
    if not p.exists():
        CACHE.mkdir(parents=True, exist_ok=True)
        p.write_bytes(wget(f'https://api.github.com/repos/sgossner/VSCO-2-CE/git/trees/{REV}?recursive=1'))
    d = json.loads(p.read_bytes())
    assert d['sha'] == REV
    patterns = {k: (n,pat) for n,(k,pat) in SAMPLES.items()}
    for row in d['tree']:
        if row['path'].lower().endswith('.wav'):
            folder,filename = row['path'].rsplit('/',1)
            if folder in patterns:
                name,pat = patterns[folder]
                if re.search(pat,filename,re.I):
                    yield name,row
            if folder in DRUMS and re.search(DRUMS[folder],filename):
                yield 'drum',row

def fetch(row):
    p = where(row)
    if p.exists() and p.stat().st_size == row['size']:
        blob = f"blob {row['size']}\0".encode()+p.read_bytes()
        if hashlib.sha1(blob).hexdigest()!=row['sha']:
            raise ValueError(f'Corrupt sample cache at {p}')
        return
    data = wget(f'https://raw.githubusercontent.com/sgossner/VSCO-2-CE/{REV}/'+quote(row['path']))
    if hashlib.sha1(f'blob {len(data)}\0'.encode()+data).hexdigest() != row['sha']:
        raise ValueError(row['path'])
    p.parent.mkdir(parents=True,exist_ok=True)
    p.write_bytes(data)

if __name__ == '__main__':
    from collections import Counter
    rows = list(index())
    print(Counter(i for i,r in rows))
    print('%.1f MB' % (sum(r['size'] for i,r in rows) / 1e6))
    with ThreadPoolExecutor(6) as pool:
        jobs = [pool.submit(fetch,r) for i,r in rows]
        for n,j in enumerate(jobs):
            j.result()
            if n % 50 == 0: print(n+1)
