"""Package the folder edition and rebuildable project. Run after the full build."""
import argparse
from hashlib import sha256
import json
import os
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZipInfo, ZIP_STORED, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / 'dist'
SOURCE = DIST / 'MidnightTavern_Source.zip'
PLAYER = DIST / 'MidnightTavern_Player.zip'
PROJECT = 'MidnightTavern-Source'
FOLDER = 'MidnightTavern'
GAME = 'MidnightTavern.html'
CHECKS = 'SHA256SUMS.txt'
MANIFESTS = ('manifest.json', 'travel-manifest.json')
MANUAL = 'MidnightTavern_Manual.pdf'
TRAILER = 'MidnightTavern_Trailer.mp4'
TRAILER_SUBS = 'MidnightTavern_Trailer.zh-en.srt'
COMPANION = 'MidnightTavern_PlayTheTurn.html'
SPOT = 'MidnightTavern_NightPartners.mp4'
SHORT_SUBS = 'MidnightTavern_NightPartners.zh-en.srt'
COUNTER = 'MidnightTavern_Counter.mp4'
COUNTER_SUBS = 'MidnightTavern_Counter.zh-en.srt'
POSTERS = [f'MidnightTavern_{lang}_{layout}4K.jpg' for layout in ('', 'Vertical_') for lang in ('zh', 'en')]
BONUS = [COMPANION, SPOT, SHORT_SUBS, COUNTER, COUNTER_SUBS, TRAILER_SUBS, *POSTERS]
BLOCK = 1024 * 1024


def require(condition, message):
    if not condition:
        raise ValueError(str(message))


def read_json(path):
    return json.loads(path.read_text(encoding='utf-8'))


def digest(path):
    h = sha256()
    with path.open('rb') as stream:
        for block in iter(lambda: stream.read(BLOCK), b''):
            h.update(block)
    return h.hexdigest()


def check_names(names):
    seen = set()
    for name in names:
        require(name and not any(c in name for c in '\\:\r\n\0')
                and all(p not in ('', '.', '..') for p in name.split('/')), f'Unsafe path {name!r}')
        require(name.casefold() not in seen, f'Duplicate path {name}')
        seen.add(name.casefold())


def source_files(replays):
    paths = [ROOT / name for name in (
        'package.json', 'package-lock.json', '.gitattributes', '.gitignore', 'LICENSE',
        'README.md', 'README.zh-CN.md', 'index.html', 'game.js', 'game.css', 'requirements-production.txt')]
    for folder in ['tools', 'docs', 'tests', 'src', 'public', 'film', 'art', '.github']:
        base = ROOT / folder
        if folder == '.github' and not base.exists():
            continue
        require(base.is_dir() and not base.is_symlink(), base)
        for path in base.rglob('*'):
            if '__pycache__' in path.parts or path.name == '.DS_Store' or path.suffix in {'.tmp', '.part', '.pyc', '.log'}:
                continue
            require(not path.is_symlink(), path)
            if path.is_file():
                paths.append(path)
    # The PDF and film originals are already in public/exhibit. Include the
    # reference manifests so a clean build can be compared without a network.
    paths.extend(DIST / name for name in [*MANIFESTS, *BONUS, *replays])
    return {p.relative_to(ROOT).as_posix(): p for p in sorted(paths)}


def travel_files(root, full):
    dist = root / 'dist'
    folder = dist / FOLDER
    # Recreate the expected inventory in memory, including wrapped resources.
    # The builder rejects missing files, extras, links and changed content.
    subprocess.run(['node', 'tools/travel.mjs', '--verify'], cwd=root, check=True)
    report = read_json(dist / 'travel-manifest.json')
    record = 'assets/checksums.json'
    local = read_json(folder / record)
    local['files'].append({'path': record, 'size': (folder / record).stat().st_size,
                           'sha256': digest(folder / record)})
    local['totalBytes'] = sum(entry['size'] for entry in local['files'])
    require(report == local, 'travel-manifest.json differs from the verified folder')
    require(report['file'] == full['file'] == GAME and report['version'] == full['version']
            == read_json(root / 'package.json')['version'], 'Release versions or entry points differ')
    require(report['bytes'] < 1024 * 1024, 'Expected a small launcher')
    for field in ('count', 'assetBytes'):
        require(report[field] == full[field], f'Asset totals differ for {field}')

    def assets(data):
        return sorted((a['key'], a['size'], a['sha256']) for a in data['assets'])

    require(assets(report) == assets(full), 'Folder and standalone resources differ')
    names = [entry['path'] for entry in report['files']]
    check_names(names)
    require(GAME in names and all(n == GAME or n.startswith('assets/') for n in names), 'Unexpected folder layout')
    return {name: folder / name for name in names}


def verify_release():
    full = read_json(DIST / 'manifest.json')
    require(full['version'] == read_json(ROOT / 'package.json')['version'], 'Stale standalone build')
    require((DIST / GAME).stat().st_size == full['bytes'] and digest(DIST / GAME) == full['sha256'], GAME)
    require(full['count'] > full['coreCount'], 'Missing embedded publications')
    files = travel_files(ROOT, full)
    records = ROOT / 'docs/verification'
    art = read_json(records / 'art-audit.json')
    require(not art['errors'] and art['offline']['sha256'] == full['sha256'], 'Stale or failed art audit')
    report = read_json(records / 'game-capture.json')
    require(report['game'] == full['coreSHA256'] and report['distribution'] == full['sha256']
            and report['embedded'] == full['count'] - full['coreCount'], 'Stale capture report')
    portrait = read_json(records / 'night-partners.json')
    require(portrait['game'] == report['game'], 'Stale Night Partners report')
    counter = read_json(records / 'counter.json')
    require(counter['game'] == report['game'] and counter['frames'] == 1200, 'Stale At the Counter report')
    expected = {
        COMPANION: read_json(records / 'play-the-turn.json')['sha256'],
        SPOT: portrait['sha256'], SHORT_SUBS: portrait['srt'], TRAILER_SUBS: report['subtitles'],
        COUNTER: counter['sha256'], COUNTER_SUBS: counter['srt'],
        MANUAL: report['manual']['sha256'], TRAILER: report['media']['sha256'],
    }
    require(sorted(p['file'] for p in report['posters']) == sorted(POSTERS), 'Expected four posters')
    expected.update({p['file']: p['sha256'] for p in report['posters']})
    replays = ['Replays/' + name for _, name, _ in report['sources']]
    check_names(replays)
    require(len(replays) == 6 and all(n.count('/') == 1 and n.endswith('.json') for n in replays),
            'Expected six distinct replay files')
    expected.update({'Replays/' + name: check for _, name, check in report['sources']})
    for name, check in expected.items():
        # A fresh Source extraction has one copy of each publication, in
        # public/exhibit. Existing dist copies always have to match.
        if name in (MANUAL, TRAILER) and not (DIST / name).exists():
            continue
        require(digest(DIST / name) == check, name)
    for name in (MANUAL, TRAILER, 'alternate.webm'):
        check = report['media']['alternate']['sha256'] if name == 'alternate.webm' else expected[name]
        require(digest(files['assets/exhibit/' + name]) == check, name)
    return files, replays


def player_files(files, replays):
    result = {**files, 'START.txt': ROOT / 'docs/START.txt', 'LICENSE': ROOT / 'LICENSE'}
    for path in sorted((ROOT / 'docs/licenses').rglob('*')):
        if path.is_file() and not path.name.startswith('.'):
            result[path.relative_to(ROOT).as_posix()] = path
    for name in BONUS:
        folder = 'Posters' if name in POSTERS else 'Subtitles' if name.endswith('.srt') else 'Extras'
        result[folder + '/' + name] = DIST / name
    result.update({name: DIST / name for name in replays})
    return result


def checksum_bytes(hashes):
    return ''.join(f'{check}  {name}\n' for name, check in hashes.items()).encode('utf-8')


def pack(destination, folder, files):
    check_names([*files, CHECKS])

    def info(name):
        member = ZipInfo(folder + '/' + name, date_time=(2026, 12, 14, 0, 0, 0))
        member.create_system = 3
        member.external_attr = 0o100644 << 16
        return member

    hashes = {}
    with ZipFile(destination, 'w') as archive:
        for name, path in files.items():
            require(path.is_file() and not path.is_symlink(), path)
            member = info(name)
            member.compress_type = ZIP_STORED if path.suffix in {
                '.png', '.mp3', '.webp', '.mp4', '.webm', '.woff2', '.jpg', '.pdf'
            } else ZIP_DEFLATED
            h = sha256()
            with path.open('rb') as src, archive.open(member, 'w') as target:
                for block in iter(lambda: src.read(BLOCK), b''):
                    h.update(block)
                    target.write(block)
            hashes[name] = h.hexdigest()
        checks = checksum_bytes(hashes)
        archive.writestr(info(CHECKS), checks)
    with ZipFile(destination) as archive:
        require(archive.namelist() == [folder + '/' + n for n in [*files, CHECKS]], destination)
        require(archive.read(folder + '/' + CHECKS) == checks, CHECKS)
        for name, expected in hashes.items():
            with archive.open(folder + '/' + name) as source:
                h = sha256()
                for block in iter(lambda: source.read(BLOCK), b''):
                    h.update(block)
                require(h.hexdigest() == expected, name)
    print('Verified', destination.name, len(files), 'files plus checksums,', destination.stat().st_size, 'bytes', flush=True)
    return hashes


def rebuild(source, offline):
    with TemporaryDirectory(prefix='midnight-release-') as temp:
        with ZipFile(source) as archive:
            archive.extractall(temp)
        work = Path(temp) / PROJECT
        npm = shutil.which('npm')
        require(npm, 'npm is required for source verification')
        env = dict(os.environ)
        env.pop('NODE_PATH', None)
        env.pop('DISPLAY', None)
        if offline:
            env['npm_config_offline'] = 'true'

        def run(*args):
            subprocess.run(args, check=True, cwd=work, env=env)

        # Force regeneration even when a reference copy is supplied in Source.
        generated = ['index.html', 'game.js', 'game.css', *['dist/' + name for name in MANIFESTS]]
        for name in generated:
            (work / name).unlink()
        run(npm, 'ci', '--no-audit', '--no-fund', *(['--offline'] if offline else []))
        run(npm, 'run', 'build', '--', '--full', '--keep-fonts')
        for name in [*generated, 'dist/' + GAME, *['dist/' + n for n in BONUS]]:
            require(digest(work / name) == digest(ROOT / name), f'Build differs for {name}')
        travel_files(work, read_json(work / 'dist/manifest.json'))
        run(npm, 'test')
        run('node', 'tools/cinema/sessions.mjs')
        run('node', 'tools/seat/report.mjs')
        run('node', 'tests/release.mjs')
        run('node', 'tests/travel.mjs', '--compare')
        run('node', 'tests/whole-match.mjs', f'dist/{FOLDER}/{GAME}')
        run('node', 'tests/play-the-turn.mjs', '--low')
        print('Isolated build matched both editions, both manifests and all three static site files.', flush=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--verify-source', action='store_true', help='Rebuild in isolation and run Node and Chromium checks.')
    parser.add_argument('--offline', action='store_true', help='Use only an already populated npm cache.')
    parser.add_argument('--source-only', action='store_true')
    args = parser.parse_args()
    files, replays = verify_release()
    # Leave the last known-good archives intact if any validation fails.
    with TemporaryDirectory(prefix='.release-', dir=DIST) as temp:
        stage = Path(temp)
        source = stage / SOURCE.name
        pack(source, PROJECT, source_files(replays))
        if args.verify_source:
            rebuild(source, args.offline)
        if args.source_only:
            source.replace(SOURCE)
            return
        player = stage / PLAYER.name
        hashes = pack(player, FOLDER, player_files(files, replays))
        report = read_json(DIST / 'travel-manifest.json')
        require({name: hashes[name] for name in files} == {f['path']: f['sha256'] for f in report['files']},
                'The player ZIP differs from travel-manifest.json')
        outputs = [source, player]
        for name in (MANUAL, TRAILER):
            if not (DIST / name).exists():
                shutil.copyfile(files['assets/exhibit/' + name], stage / name)
                outputs.append(stage / name)
        names = [GAME, MANUAL, TRAILER, *BONUS, *replays, *MANIFESTS]
        sums = {name: digest(stage / name if (stage / name).exists() else DIST / name) for name in names}
        sums.update({FOLDER + '/' + name: hashes[name] for name in files})
        sums.update({p.name: digest(p) for p in (source, player)})
        (stage / CHECKS).write_bytes(checksum_bytes(sums))
        for path in [*outputs, stage / CHECKS]:
            path.replace(DIST / path.name)


if __name__ == '__main__':
    main()
