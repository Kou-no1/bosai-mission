"""Validate RC26 on a disposable copy, never edit, push, publish or approve the repository.
Missing binary assets do not prevent checking the planned source and data contracts.
The full projected release and browser tests require all four authentic image files.
"""
import argparse
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
from activate_rc26_artwork import CAT, ROOT, PLAN, assets, digest, planned, safe_path

def check_intake(root):
    present, missing = [], []
    for a in CAT['assets']:
        p = safe_path(root, a['path'])
        if not p.exists():
            missing.append(a['path'])
            continue
        if not p.is_file():
            raise ValueError('Expected image file: ' + a['path'])
        b = p.read_bytes()
        if (len(b) != a['bytes'] or digest(b) != a['sha256']
                or b[:4] != b'RIFF' or b[8:12] != b'WEBP'):
            raise ValueError('Wrong or modified artwork: ' + a['path'])
        present.append(a['path'])
    return present, missing

def run(args, root):
    subprocess.run(args, cwd=root, check=True)

def project(browser):
    present, missing = check_intake(ROOT)
    print(f'RC26 intake: {len(present)}/4 exact assets registered.', flush=True)
    for name in missing:
        print('MISSING ' + name, flush=True)
    # Validate every anchor and the exact RC25 runtime before creating the test copy.
    changes = planned(ROOT)
    if browser and missing:
        print('SKIPPED projected browser QA: original artwork is not fully registered.', flush=True)
        return
    with tempfile.TemporaryDirectory(prefix='bosai-rc26-qa-') as folder:
        target = Path(folder) / 'projection'
        shutil.copytree(ROOT, target, ignore=shutil.ignore_patterns(
            '.git', '_review', '__pycache__', 'node_modules', '.pytest_cache'))
        for rel, content in changes.items():
            p = safe_path(target, rel)
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_bytes(content.encode('utf-8'))
        m = json.loads((target/'release-manifest.json').read_bytes())
        assert m['version'] == 'v1.0.0-rc26-dev'
        assert m['status'] == 'unapproved-release-candidate'
        assert len(m['sha256']) == 27
        # Even without images, verify every available manifest byte, including source changes.
        for rel, expected in m['sha256'].items():
            if rel in missing:
                continue
            if digest(safe_path(target, rel).read_bytes()) != expected:
                raise ValueError('Projected runtime hash mismatch: ' + rel)
        if missing:
            print('SOURCE-ONLY: no placeholder assets are created; full asset/browser gate remains pending.', flush=True)
        else:
            assets(target, None)
            run([sys.executable, 'tools/check_release.py'], target)
        if browser:
            run([sys.executable, 'tests/pwa_http_test.py'], target)
            print('PASS projected RC26 browser/PWA with 4 exact new images; no deployment.', flush=True)
            return
        for f in ['app.js', 'engine.js', 'data/content.js', 'sw.js']:
            run(['node', '--check', f], target)
        tests = sorted(str(p.relative_to(target)) for p in (target/'tests').glob('*.test.cjs'))
        if missing:
            tests.remove('tests/rc26_artwork.test.cjs')
        run(['node', '--test', *tests], target)
        # Generate the projected inventory, explicitly unapproved even before bytes arrive.
        run(['node', 'tools/review_inventory.cjs', '--out', '_review_rc26_projection'], target)
        if not missing:
            run([sys.executable, 'tests/release_gate_test.py'], target)
            print('PASS projected RC26 full source, asset and gate unit QA; browser separate.', flush=True)
        else:
            print('PASS projected RC26 source/data/review QA; exact new-asset, release gate and browser checks PENDING.', flush=True)

if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('--browser', action='store_true')
    project(p.parse_args().browser)
