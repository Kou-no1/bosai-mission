"""Fail-closed Pages staging: only approved, hash-verified runtime files."""
import argparse
import hashlib
import json
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FILES = {
    'index.html', 'guide.html', 'style.css', 'data/content.js', 'engine.js',
    'app.js', 'manifest.webmanifest', 'favicon.png', 'icon-192.png', 'icon-512.png', 'sw.js',
    'assets/room.webp', 'assets/school.webp', 'assets/road.webp', 'assets/town.webp',
    'assets/geo-fault.webp', 'assets/geo-coast.webp', 'assets/geo-volcano.webp',
    'assets/geo-slope.webp',
}
CHECKS = ('deviceQA', 'pwaQA', 'regionalLinkQA', 'accessibilityQA', 'contentReviewQA')


def stage(root, out):
    raw = (root / 'release-manifest.json').read_bytes()
    manifest = json.loads(raw)
    if manifest.get('status') != 'approved-release' or '-rc' in manifest.get('version', '-rc'):
        raise ValueError('Release blocked: a reviewed, approved final version is required.')
    gate = json.loads((root / 'release-approval.json').read_text(encoding='utf-8'))
    if gate.get('approvedManifestSHA256') != hashlib.sha256(raw).hexdigest():
        raise ValueError('Release blocked: approval does not match the manifest.')
    if gate.get('reviewedQuestionCount') != 49 or not all(gate.get(k) is True for k in CHECKS):
        raise ValueError('Release blocked: incomplete review or QA.')
    hashes = manifest.get('sha256', {})
    if set(hashes) != FILES:
        raise ValueError('Unexpected/missing runtime file.')
    for name, digest in hashes.items():
        path = root / name
        if not path.is_file() or not path.resolve().is_relative_to(root.resolve()):
            raise ValueError(f'Invalid file: {name}')
        if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
            raise ValueError(f'Hash mismatch: {name}')
    if out.exists() or out.is_symlink():
        raise ValueError('Staging destination must not already exist.')
    out.mkdir(parents=True)
    for name in sorted(FILES | {'release-manifest.json'}):
        target = out / name
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(root / name, target)
    print('Staged 19 verified runtime files and release manifest. No developer/review files.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--out', type=Path, required=True)
    args = parser.parse_args()
    stage(ROOT, args.out)
