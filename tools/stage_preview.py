"""Stage only the explicitly requested RC12 supervised public trial.

This does NOT approve or deploy the reviewed final edition. No development or
review records are included; the approved source bytes are verified first.
"""
import argparse
import hashlib
import json
import shutil
from pathlib import Path
from stage_release import FILES

ROOT = Path(__file__).resolve().parents[1]
BASE_VERSION = 'v1.0.0-rc12'
VERSION = BASE_VERSION + '-preview'
SOURCE_SHA256 = 'bec684857fe74310c0f09b809644448f799b50bba000ffaac6539ba40394a413'
NOTICE = '試験公開版：教材の専門家レビュー・学校端末での実地確認は未完了です。先生や保護者と内容を確認しながら学習にお使いください。実際の災害時には使用せず、安全確保と公的情報を優先してください。'


def replace_once(text, old, new):
    if text.count(old) != 1:
        raise ValueError('Unexpected source template: ' + old)
    return text.replace(old, new, 1)


def stage(root, out):
    raw = (root / 'release-manifest.json').read_bytes()
    manifest = json.loads(raw)
    if hashlib.sha256(raw).hexdigest() != SOURCE_SHA256:
        raise ValueError('Trial approval applies only to the exact RC12 source manifest.')
    if manifest['version'] != BASE_VERSION or manifest['status'] != 'unapproved-release-candidate':
        raise ValueError('Unexpected trial source status.')
    if set(manifest['sha256']) != FILES:
        raise ValueError('Unexpected runtime file list.')
    for name, digest in manifest['sha256'].items():
        file = root / name
        if not file.is_file() or not file.resolve().is_relative_to(root.resolve()):
            raise ValueError('Invalid source file: ' + name)
        if hashlib.sha256(file.read_bytes()).hexdigest() != digest:
            raise ValueError('Source hash mismatch: ' + name)
    if out.exists() or out.is_symlink():
        raise ValueError('Staging destination already exists.')
    out.mkdir(parents=True)
    for name in sorted(FILES):
        dst = out / name
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(root / name, dst)
    for name in ('index.html', 'guide.html'):
        file = out / name
        html = file.read_text(encoding='utf-8')
        html = replace_once(html, '<head>', '<head><meta name="robots" content="noindex,nofollow">')
        if name == 'index.html':
            html = replace_once(html, '教材試作 v1.0候補 RC12', '試験公開版 RC12')
            html = replace_once(html, '<aside class="notice">', '<aside class="notice"><strong>' + NOTICE + '</strong> ')
        else:
            html = replace_once(html, 'ローカル公開候補 v1.0.0-rc12（正式公開前）', '試験公開版 v1.0.0-rc12（正式版ではありません）')
            html = replace_once(html, '<aside class="intro-note">', '<aside class="intro-note"><p><strong>' + NOTICE + '</strong></p>')
        file.write_text(html, encoding='utf-8')
    worker = out / 'sw.js'
    worker.write_text(replace_once(worker.read_text(encoding='utf-8'), BASE_VERSION, VERSION), encoding='utf-8')
    result = {
        'version': VERSION,
        'status': 'public-trial-unreviewed',
        'sourceVersion': BASE_VERSION,
        'sourceManifestSHA256': SOURCE_SHA256,
        'independentReviewedQuestionCount': 0,
        'deviceQA': False,
        'sha256': {name: hashlib.sha256((out / name).read_bytes()).hexdigest() for name in sorted(FILES)}
    }
    (out / 'release-manifest.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print('PASS: 19 runtime files, preview labels, noindex, distinct cache and manifest. No final release approval.')


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('--out', type=Path, required=True)
    stage(ROOT, p.parse_args().out)
