"""Fail-closed Pages staging: only approved, hash-verified runtime files."""
import argparse
import hashlib
import json
import shutil
import subprocess
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FILES = {
    'index.html', 'guide.html', 'style.css', 'data/content.js', 'engine.js',
    'app.js', 'manifest.webmanifest', 'favicon.png', 'icon-192.png', 'icon-512.png', 'sw.js',
    'assets/room.webp', 'assets/school.webp', 'assets/road.webp', 'assets/town.webp',
    'assets/geo-fault.webp', 'assets/geo-coast.webp', 'assets/geo-volcano.webp',
    'assets/geo-slope.webp',
    'assets/review-quake-classroom.webp',
    'assets/review-quake-road.webp',
    'assets/review-lightning-schoolyard.webp',
    'assets/review-corridor-before-fire.webp',
    'assets/review-quake-after-classroom.webp',
    'assets/review-fire-call-safe.webp',
    'assets/family-emergency-bag.webp',
    'assets/family-disaster-meeting.webp',
    'assets/science-volcano-cutaway.webp',
}
CHECKS = ('deviceQA', 'pwaQA', 'regionalLinkQA', 'accessibilityQA', 'contentReviewQA',
          'printQA', 'assetRightsQA', 'learnerUsabilityQA', 'ownerApprovalQA')


def validate_review(root, raw, gate):
    if gate.get('schemaVersion') != 2:
        raise ValueError('Release blocked: review schema v2 is required.')
    if gate.get('approvedManifestSHA256') != hashlib.sha256(raw).hexdigest():
        raise ValueError('Release blocked: approval does not match the manifest.')
    if not all(gate.get(k) is True for k in CHECKS):
        raise ValueError('Release blocked: incomplete review or QA.')
    # Generate the expected rows from the exact verified runtime; never trust a count alone.
    inv = json.loads(subprocess.check_output(['node', str(Path(__file__).with_name('review_inventory.cjs')), '--root', str(root)]))
    if gate.get('approvedInventorySHA256') != inv['inventorySHA256'] or inv['manifestSHA256'] != hashlib.sha256(raw).hexdigest():
        raise ValueError('Release blocked: approval does not match review inventory.')
    if gate.get('reviewedQuestionCount') != inv['counts']['question']:
        raise ValueError('Release blocked: incomplete question review.')
    expected = {r['id']: r['sha256'] for r in inv['rows']}
    actual = gate.get('reviewedItems')
    if not isinstance(actual, list) or len(actual) != len(expected):
        raise ValueError('Release blocked: review item count mismatch.')
    seen = set()
    for row in actual:
        if not isinstance(row, dict) or not isinstance(row.get('id'), str):
            raise ValueError('Release blocked: invalid review row.')
        item = row['id']
        if item in seen or item not in expected or row.get('sha256') != expected[item] or row.get('decision') != 'accepted':
            raise ValueError('Release blocked: stale, duplicated, missing or unaccepted review item: ' + item)
        try:
            reviewed = date.fromisoformat(row.get('reviewDate', ''))
        except (TypeError, ValueError) as exc:
            raise ValueError('Release blocked: missing review date: ' + item) from exc
        if reviewed.isoformat() != row['reviewDate'] or reviewed > date.today():
            raise ValueError('Release blocked: invalid review date: ' + item)
        seen.add(item)
    if seen != set(expected):
        raise ValueError('Release blocked: missing review items.')


def stage(root, out):
    raw = (root / 'release-manifest.json').read_bytes()
    manifest = json.loads(raw)
    if manifest.get('status') != 'approved-release' or '-rc' in manifest.get('version', '-rc'):
        raise ValueError('Release blocked: a reviewed, approved final version is required.')
    hashes = manifest.get('sha256', {})
    if set(hashes) != FILES:
        raise ValueError('Unexpected/missing runtime file.')
    for name, digest in hashes.items():
        path = root / name
        if not path.is_file() or not path.resolve().is_relative_to(root.resolve()):
            raise ValueError(f'Invalid file: {name}')
        if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
            raise ValueError(f'Hash mismatch: {name}')
    approval = root / 'release-approval.json'
    if not approval.is_file():
        raise ValueError('Release blocked: independent review and owner approval are absent.')
    validate_review(root, raw, json.loads(approval.read_text(encoding='utf-8')))
    if out.exists() or out.is_symlink():
        raise ValueError('Staging destination must not already exist.')
    out.mkdir(parents=True)
    for name in sorted(FILES | {'release-manifest.json'}):
        target = out / name
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(root / name, target)
    print('Staged 28 verified runtime files and release manifest. No developer/review files.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--out', type=Path, required=True)
    args = parser.parse_args()
    stage(ROOT, args.out)
