"""Guarded local activation of one full-resolution WebP asset. Never pushes or deploys."""
import argparse
import hashlib
import json
from pathlib import Path
import zipfile

ROOT=Path(__file__).resolve().parents[1]
HERE=Path(__file__).resolve().parent
CAT=json.loads((HERE/'rc29_scene_art.json').read_text(encoding='utf-8'))
PLAN=json.loads((HERE/'rc29_activation_plan.json').read_text(encoding='utf-8'))
def digest(data):return hashlib.sha256(data).hexdigest()
def safe_path(root,rel):
    p=root/rel
    if p.is_symlink() or not p.resolve().is_relative_to(root):
        raise ValueError('Unsafe path: '+rel)
    return p
def assets(root,bundle):
    result={}
    if bundle:
        with zipfile.ZipFile(bundle) as z:
            for a in CAT['assets']:
                rel=a['path']
                if z.namelist().count(rel)!=1 or z.getinfo(rel).file_size!=a['bytes']:
                    raise ValueError('Missing/duplicate/wrong size ZIP asset: '+rel)
                result[rel]=z.read(rel)
    else:
        for a in CAT['assets']:
            result[a['path']]=safe_path(root,a['path']).read_bytes()
    for a in CAT['assets']:
        b=result[a['path']]
        if len(b)!=a['bytes'] or digest(b)!=a['sha256'] or b[:4]!=b'RIFF' or b[8:12]!=b'WEBP':
            raise ValueError('Asset hash/header mismatch: '+a['path'])
    return result
def planned(root):
    m=json.loads(safe_path(root,'release-manifest.json').read_bytes())
    if m['version']!=CAT['baseRuntimeVersion'] or m['status']!='unapproved-release-candidate' or len(m['sha256'])!=27:
        raise ValueError('Expected the exact RC28.1 development runtime, not main or another release.')
    for rel,h in m['sha256'].items():
        if digest(safe_path(root,rel).read_bytes())!=h:raise ValueError('RC28.1 hash mismatch '+rel)
    changed={}
    for item in PLAN['edits']:
        rel=item['path'];p=safe_path(root,rel)
        s=changed.get(rel,p.read_bytes().decode('utf-8'))
        if s.count(item['from'])!=1:raise ValueError('Patch anchor missing/duplicate: '+rel+' '+item['from'][:80])
        changed[rel]=s.replace(item['from'],item['to'],1)
    for rel,s in PLAN['newFiles'].items():
        if safe_path(root,rel).exists():raise ValueError('New target already exists: '+rel)
        changed[rel]=s
    m['version']=CAT['targetRuntimeVersion']
    for rel in m['sha256']:
        if rel in changed:m['sha256'][rel]=digest(changed[rel].encode('utf-8'))
    for a in CAT['assets']:m['sha256'][a['path']]=a['sha256']
    if len(m['sha256'])!=28:raise ValueError('Runtime count mismatch')
    changed['release-manifest.json']=json.dumps(m,ensure_ascii=False,indent=2)+'\n'
    return changed
def main():
    p=argparse.ArgumentParser()
    mode=p.add_mutually_exclusive_group(required=True)
    mode.add_argument('--plan',action='store_true');mode.add_argument('--apply',action='store_true')
    p.add_argument('--bundle',type=Path);p.add_argument('--root',type=Path,default=ROOT)
    args=p.parse_args();root=args.root.resolve();changes=planned(root)
    if args.plan:
        if args.bundle or all((root/a['path']).is_file() for a in CAT['assets']):assets(root,args.bundle);print('PASS exact artwork asset.')
        else:print('Artwork binaries not all registered; plan only.')
        print('PASS RC29 plan: '+str(len(changes))+' source/test files; 1 WebP asset; 28 runtime files. No changes.')
        return
    b=assets(root,args.bundle)
    for rel,data in b.items():
        target=safe_path(root,rel)
        if target.exists() and target.read_bytes()!=data:raise ValueError('Will not overwrite different asset: '+rel)
    # All hashes, targets and anchors checked before first write.
    for rel in list(changes)+list(b):safe_path(root,rel)
    for rel,data in b.items():safe_path(root,rel).write_bytes(data)
    for rel,s in changes.items():safe_path(root,rel).write_bytes(s.encode('utf-8'))
    print('RC29 activated in local checkout only. Run all development QA; no push, approval or deployment.')
if __name__=='__main__':main()
