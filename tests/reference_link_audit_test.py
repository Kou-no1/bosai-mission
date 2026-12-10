"""No network: test scope, safe URL policy, bounded response/redirect classification."""
import io,json,sys,unittest,urllib.error
from email.message import Message
from pathlib import Path
import subprocess
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'tools'))
import audit_reference_links as A
class Response:
    def __init__(self,status=200,body=b'<title>Reference</title>',location=None):
        self.code=status;self.body=body;self.headers=Message();self.headers['Content-Type']='text/html; charset=utf-8'
        if location:self.headers['Location']=location
    def getcode(self):return self.code
    def read(self,n):assert n<=A.MAX_BYTES;return self.body[:n]
    def __enter__(self):return self
    def __exit__(self,*args):pass
class Opener:
    def __init__(self,responses):self.responses=list(responses);self.visits=[]
    def open(self,req,timeout):
        assert timeout==A.TIMEOUT
        self.visits.append(req.full_url)
        return self.responses.pop(0)
class AuditTest(unittest.TestCase):
    def test_inventory(self):
        inv=json.loads(subprocess.check_output(['node','tools/review_inventory.cjs'],cwd=A.ROOT))
        items=A.collect(inv)
        self.assertEqual(len({i['url'] for i in items}),len(items))
        self.assertEqual(len({u['rowId'] for i in items for u in i['uses'] if u['role']=='source-record'}),53)
        for role in ('regional-primary','regional-directory'):
            self.assertEqual(len({u['rowId'] for i in items for u in i['uses'] if u['role']==role}),47)
        self.assertTrue(any(len({u['rowId'] for u in i['uses']})>1 for i in items))
        self.assertTrue(all(A.observed(i)['manualReview']=='pending' for i in items))
    def test_reject_urls(self):
        for url in ('http://www.jma.go.jp/','https://127.0.0.1/','https://169.254.169.254/','https://localhost/','https://example.com/','https://x@www.jma.go.jp/','https://www.jma.go.jp:8443/','https://www.jma.go.jp.evil.com/','https://www.jma.go.jp/\n'):
            with self.assertRaises(ValueError):A.validate_url(url)
        self.assertEqual(A.validate_url('https://www.jma.go.jp/test#part')[0],'https://www.jma.go.jp/test')
    def test_probes(self):
        item={'url':'https://www.jma.go.jp/test','host':'www.jma.go.jp','uses':[]}
        def check(responses,status):
            o=Opener(responses);r=A.probe(item,o,dns=lambda h:None)
            self.assertEqual(r['status'],status);self.assertEqual(r['manualReview'],'pending')
            self.assertLessEqual(len(o.visits),A.REDIRECTS+1);return r,o
        check([Response()],'response-received')
        check([Response(404)],'missing-http')
        check([Response(403)],'access-limited')
        check([Response(503)],'server-error')
        check([Response(body='<title>ページが見つかりません</title>'.encode())],'possible-error-page')
        check([Response(body=b'')],'empty-response')
        check([Response(body=b'<html>no title</html>')],'title-not-found')
        r,o=check([Response(302,location='/new'),Response()],'redirected-response')
        self.assertEqual(r['finalURL'],'https://www.jma.go.jp/new')
        r,o=check([Response(302,location='https://127.0.0.1/')],'redirect-not-followed')
        self.assertEqual(len(o.visits),1)
        check([Response(302,location='/test')],'redirect-loop')
        check([Response(302,location='/a'),Response(302,location='/b'),Response(302,location='/c')],'redirect-limit')
        self.assertEqual(A.parse_title('<title>防災情報</title>'.encode('cp932'),'shift_jis'),'防災情報')
    def test_csv(self):
        self.assertEqual(A.safe_csv('=1+1'),"'=1+1")
        self.assertEqual(A.safe_csv('https://www.jma.go.jp/'),'https://www.jma.go.jp/')
if __name__=='__main__':unittest.main()
