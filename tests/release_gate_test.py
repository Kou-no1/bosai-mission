"""Negative and synthetic-positive gate tests. Nothing in this test is real approval."""
from pathlib import Path
from tempfile import TemporaryDirectory
from datetime import date
import copy, json, hashlib, shutil, subprocess, sys
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/'tools'))
from stage_release import stage, FILES, CHECKS, validate_review

def rejected(call):
    try:
        call()
    except ValueError as e:
        assert 'Release blocked' in str(e), str(e)
    else:
        raise AssertionError('Invalid release was accepted')

with TemporaryDirectory() as tmp:
    fixture=Path(tmp)/'source'; fixture.mkdir()
    for file in FILES|{'release-manifest.json'}:
        target=fixture/file;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(ROOT/file,target)
    out=Path(tmp)/'staged'
    rejected(lambda:stage(fixture,out))
    assert not out.exists()
    manifest=json.loads((fixture/'release-manifest.json').read_bytes())
    manifest['version']='v1.0.0-synthetic-test';manifest['status']='approved-release'
    raw=(json.dumps(manifest,indent=2)+'\n').encode()
    (fixture/'release-manifest.json').write_bytes(raw)
    rejected(lambda:stage(fixture,out))
    inv=json.loads(subprocess.check_output(['node',str(ROOT/'tools/review_inventory.cjs'),'--root',str(fixture)]))
    # Synthetic acceptance records exist ONLY inside temporary test memory/files.
    accepted={'schemaVersion':2,'approvedManifestSHA256':hashlib.sha256(raw).hexdigest(),
              'approvedInventorySHA256':inv['inventorySHA256'],'reviewedQuestionCount':85,
              **{k:True for k in CHECKS},
              'reviewedItems':[{'id':r['id'],'sha256':r['sha256'],'decision':'accepted','reviewDate':date.today().isoformat()} for r in inv['rows']]}
    for key,value in [('schemaVersion',1),('reviewedQuestionCount',49),('approvedManifestSHA256','bad'),('approvedInventorySHA256','bad'),('deviceQA',False),('ownerApprovalQA',False),('printQA',False)]:
        bad=copy.deepcopy(accepted);bad[key]=value;rejected(lambda:validate_review(fixture,raw,bad))
    for mode in ['pending','missing','duplicate','hash','date','unknown']:
        bad=copy.deepcopy(accepted);rows=bad['reviewedItems']
        if mode=='pending':rows[0]['decision']='pending'
        elif mode=='missing':rows.pop()
        elif mode=='duplicate':rows[-1]=copy.deepcopy(rows[0])
        elif mode=='hash':rows[0]['sha256']='bad'
        elif mode=='date':rows[0]['reviewDate']=''
        elif mode=='unknown':rows[0]['id']='not-a-real-item'
        rejected(lambda:validate_review(fixture,raw,bad))
    validate_review(fixture,raw,accepted)
    # This synthetic fixture is not deployed and cannot escape TemporaryDirectory.
    (fixture/'release-approval.json').write_text(json.dumps(accepted),encoding='utf-8')
    stage(fixture,out)
    assert {str(p.relative_to(out)) for p in out.rglob('*') if p.is_file()}==FILES|{'release-manifest.json'}
    assert not (out/'release-approval.json').exists()
print('PASS gate: rejects candidate/absent/legacy/partial/stale/duplicate/pending review; synthetic accepted fixture stages only runtime files')
