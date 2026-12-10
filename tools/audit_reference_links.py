"""Reference reachability audit for the pinned, unapproved development runtime.

Offline plan is default; --live makes bounded requests to documented public HTTPS
references only. HTTP responses are observations, NOT content verification, live
disaster data, or review approval. Never updates the app, source dates or release gate.
"""
import argparse
import csv
import hashlib
import html
import ipaddress
import json
import re
import socket
import ssl
import subprocess
import urllib.error
import urllib.parse
import urllib.request
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
ALLOWED_HOSTS=frozenset([
  "bousai-okinawa.my.salesforce-sites.com",
  "bousai-portal.pref.wakayama.lg.jp",
  "bousai.pref.aomori.lg.jp",
  "d2800000147bueaq.my.salesforce-sites.com",
  "dis-shiga.jp",
  "disaportal.gsi.go.jp",
  "gifu-bousai.my.salesforce-sites.com",
  "iwate-bousai.my.salesforce-sites.com",
  "kochi-bousai.my.site.com",
  "miyagi-bousai.my.salesforce-sites.com",
  "nagano-pref-bousai.my.salesforce-sites.com",
  "oita-bosai.my.salesforce-sites.com",
  "portal.bousai.pref.kumamoto.jp",
  "pref-ehime.eye-bousai-plus.com",
  "pref-gunma-bousai.my.salesforce-sites.com",
  "pref-ishikawa.eye-bousai-plus.com",
  "pref-yamanashi-bousai.my.salesforce-sites.com",
  "www-bousai1.kenbousai-cloud.pref.aichi.jp",
  "www.bosai.pref.nara.jp",
  "www.bosaimie.jp",
  "www.bousai-akita.jp",
  "www.bousai-hokkaido.jp",
  "www.bousai-kagawa.jp",
  "www.bousai-portal.pref.shizuoka.jp",
  "www.bousai-shimane.jp",
  "www.bousai.go.jp",
  "www.bousai.ibaraki.jp",
  "www.bousai.metro.tokyo.lg.jp",
  "www.bousai.pref.chiba.lg.jp",
  "www.bousai.pref.fukui.lg.jp",
  "www.bousai.pref.fukuoka.jp",
  "www.bousai.pref.hiroshima.lg.jp",
  "www.bousai.pref.hyogo.lg.jp",
  "www.bousai.pref.kagoshima.jp",
  "www.bousai.pref.kanagawa.jp",
  "www.bousai.pref.kyoto.lg.jp",
  "www.bousai.pref.nagasaki.jp",
  "www.bousai.pref.niigata.jp",
  "www.bousai.pref.okayama.jp",
  "www.bousai.pref.yamaguchi.lg.jp",
  "www.data.jma.go.jp",
  "www.fdma.go.jp",
  "www.gsi.go.jp",
  "www.jma.go.jp",
  "www.kantei.go.jp",
  "www.maff.go.jp",
  "www.mext.go.jp",
  "www.mlit.go.jp",
  "www.osaka-bousai.net",
  "www.pref.fukushima.lg.jp",
  "www.pref.gunma.jp",
  "www.pref.miyazaki.lg.jp",
  "www.pref.saga.lg.jp",
  "www.pref.saitama.lg.jp",
  "www.pref.tochigi.lg.jp",
  "www.pref.tokushima.lg.jp",
  "www.pref.tottori.lg.jp",
  "www.pref.yamagata.jp"
])
MAX_BYTES=65536
TIMEOUT=6
REDIRECTS=2
WORKERS=4
ERROR_TITLE=re.compile(r'(^|\s)(404|403|not found|access denied|forbidden)(\s|$)|ページが見つかりません|ページが存在しません|アクセスできません|お探しのページ',re.I)
class BlockedRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,req,fp,code,msg,headers,newurl):
        return None

def validate_url(url):
    try:
        if not isinstance(url,str) or any(ord(c)<32 for c in url):raise ValueError('control characters')
        u=urllib.parse.urlsplit(url)
        host=u.hostname or ''
        if (u.scheme!='https' or not host or u.username or u.password
                or u.port not in (None,443) or not (host in ALLOWED_HOSTS or host.endswith(('.go.jp','.lg.jp')))
                or any(ord(c)<32 for c in url)):
            raise ValueError('not an allowed public HTTPS reference')
        return urllib.parse.urldefrag(url)[0],host
    except (ValueError,TypeError,AttributeError):
        raise ValueError('not an allowed public HTTPS reference')

def check_public_dns(host):
    addresses={r[4][0] for r in socket.getaddrinfo(host,443,type=socket.SOCK_STREAM)}
    if not addresses or any(not ipaddress.ip_address(x).is_global for x in addresses):
        raise ValueError('non-public or unresolved DNS address')

def collect(inv):
    sources={r['payload']['url']:[] for r in inv['rows'] if r['kind']=='source'}
    source_ids={r['id'].split('/',1)[1]:r for r in inv['rows'] if r['kind']=='source'}
    regions=[r for r in inv['rows'] if r['kind']=='regional-link']
    if len(source_ids)!=53 or len(regions)!=47:
        raise ValueError('Unexpected reference scope; review explicit policy before running.')
    urls={}
    def add(url,row,role):
        url,host=validate_url(url)
        item=urls.setdefault(url,{'url':url,'host':host,'uses':[]})
        use={'rowId':row['id'],'kind':row['kind'],'title':row['title'],'role':role,'rowSHA256':row['sha256']}
        if use not in item['uses']:item['uses'].append(use)
    for row in inv['rows']:
        for s in row['refs']:
            original=source_ids.get(s['id'])
            if original is None or original['payload']['url']!=s['url']:
                raise ValueError('Inconsistent reference '+row['id'])
            add(s['url'],row,'source:'+s['id'])
        if row['kind']=='source':
            add(row['payload']['url'],row,'source-record')
        if row['kind']=='regional-link':
            add(row['payload']['url'],row,'regional-primary')
            add(row['payload']['indexUrl'],row,'regional-directory')
    assert len(urls)>0 and len(urls)<=147
    return sorted(urls.values(),key=lambda v:(v['host'],v['url']))

class TitleParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.inside=False;self.parts=[]
    def handle_starttag(self,tag,attrs):
        if tag=='title':self.inside=True
    def handle_endtag(self,tag):
        if tag=='title':self.inside=False
    def handle_data(self,data):
        if self.inside and sum(map(len,self.parts))<1000:self.parts.append(data)
    def title(self):
        return ' '.join(''.join(self.parts).split())[:240]

def parse_title(body,charset):
    # Avoid trusting server-declared codecs outside the common public-page set.
    meta=re.search(br'charset\s*=\s*["\x27]?([A-Za-z0-9_-]+)',body[:8192],re.I)
    candidates=[charset,meta.group(1).decode('ascii') if meta else None,'utf-8','cp932','euc_jp']
    aliases={'shift_jis':'cp932','shift-jis':'cp932','windows-31j':'cp932','sjis':'cp932','euc-jp':'euc_jp','utf8':'utf-8'}
    for name in candidates:
        if not name:continue
        name=aliases.get(name.lower(),name.lower())
        if name not in ('utf-8','cp932','euc_jp','iso2022_jp','iso-2022-jp'):continue
        try:
            parser=TitleParser();parser.feed(body.decode(name));return parser.title()
        except (UnicodeError,ValueError):continue
    parser=TitleParser();parser.feed(body.decode('utf-8',errors='replace'));return parser.title()

def classify(code,ctype,title,size,redirects):
    if code in (401,403,407,429,451):return 'access-limited'
    if code in (404,410):return 'missing-http'
    if code>=500:return 'server-error'
    if not 200<=code<300:return 'other-http'
    if ERROR_TITLE.search(title):return 'possible-error-page'
    if size==0:return 'empty-response'
    if redirects:return 'redirected-response'
    if 'html' in ctype and not title:return 'title-not-found'
    return 'response-received'

def observed(item,**values):
    return {**item,'status':'not-requested','httpStatus':None,'finalURL':item['url'],
            'contentType':'','title':'','sampleBytes':0,'redirects':[],'detail':'',
            'checkedAtUTC':None,'manualReview':'pending',**values}

def probe(item,opener=None,dns=check_public_dns):
    # Redirects are manually revalidated before every request. No cookies,
    # credentials, retries, scripts, or local/private destinations.
    if opener is None:
        opener=urllib.request.build_opener(urllib.request.ProxyHandler({}),BlockedRedirect(),
            urllib.request.HTTPSHandler(context=ssl.create_default_context()))
    now=datetime.now(timezone.utc).isoformat(timespec='seconds')
    url=item['url'];redirects=[];seen=set()
    def result(**kwargs):
        return observed(item,finalURL=url,redirects=redirects,checkedAtUTC=now,**kwargs)
    try:
        for step in range(REDIRECTS+1):
            url,host=validate_url(url)
            if url in seen:return result(status='redirect-loop')
            seen.add(url)
            dns(host)
            req=urllib.request.Request(url,headers={'User-Agent':'Manabitane-Bosai-Reference-Audit/1.0 (limited educational link check)','Accept':'text/html,application/pdf;q=0.8,*/*;q=0.1','Accept-Encoding':'identity'})
            try:resp=opener.open(req,timeout=TIMEOUT)
            except urllib.error.HTTPError as exc:resp=exc
            with resp:
                code=resp.getcode();ctype=resp.headers.get_content_type()
                if code in (301,302,303,307,308):
                    loc=resp.headers.get('Location')
                    if not loc:return result(status='redirect-missing-location',httpStatus=code)
                    target=urllib.parse.urljoin(url,loc)
                    try:target,_=validate_url(target)
                    except ValueError:return result(status='redirect-not-followed',httpStatus=code,detail='Destination outside permitted HTTPS reference hosts.')
                    redirects.append({'from':url,'status':code,'to':target})
                    if step>=REDIRECTS:return result(status='redirect-limit',httpStatus=code)
                    url=target;continue
                body=resp.read(MAX_BYTES) if 200<=code<300 else b''
                title=parse_title(body,resp.headers.get_content_charset()) if body and 'html' in ctype else ''
                return result(status=classify(code,ctype,title,len(body),redirects),httpStatus=code,contentType=ctype,title=title,sampleBytes=len(body))
    except (OSError,ValueError,urllib.error.URLError,ssl.SSLError) as exc:
        return result(status='request-unconfirmed',detail=f'{type(exc).__name__}: {str(exc)[:200]}')
    return result(status='request-unconfirmed',detail='No final response')

def run_live(items):
    byhost=defaultdict(list)
    for i in items:byhost[i['host']].append(i)
    def group(items):return [probe(item) for item in items]
    with ThreadPoolExecutor(max_workers=WORKERS) as pool:
        return [r for group_result in pool.map(group,byhost.values()) for r in group_result]

def safe_csv(v):
    s=str(v or '')
    return "'"+s if s[:1] in ('=','+','-','@','\t','\r','\n') else s

def write_report(out,inv,results,live):
    if out.exists() or out.is_symlink():raise ValueError('Output folder must not exist.')
    out.mkdir(parents=True)
    counts=dict(sorted(Counter(r['status'] for r in results).items()))
    report={'schemaVersion':1,'status':'manual-review-pending','mode':'live' if live else 'offline-plan',
            'runtimeVersion':inv['runtimeVersion'],'manifestSHA256':inv['manifestSHA256'],
            'inventorySHA256':inv['inventorySHA256'],'createdAtUTC':datetime.now(timezone.utc).isoformat(timespec='seconds'),
            'sourceRecords':53,'regionalRecords':47,'uniqueURLs':len(results),'observations':counts,'rows':results}
    (out/'link-audit.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    with (out/'link-audit.csv').open('w',encoding='utf-8-sig',newline='') as fp:
        w=csv.writer(fp);w.writerow(['URL','観測状態','HTTP','最終URL','タイトル','観測時刻UTC','関連レビュー項目数','関連項目ID','人による確認','指摘'])
        for r in results:
            ids=sorted({x['rowId'] for x in r['uses']})
            w.writerow([safe_csv(v) for v in [r['url'],r['status'],r['httpStatus'],r['finalURL'],r['title'],r['checkedAtUTC'],len(ids),' / '.join(ids),'未確認','']])
    esc=html.escape
    labels={'response-received':'応答あり（内容未確認）','redirected-response':'転送あり（転送先要確認）','missing-http':'404/410（要確認）','access-limited':'アクセス制限・混雑等（別回線で要確認）','server-error':'サーバーエラー（再確認）','possible-error-page':'エラーページの可能性','empty-response':'空の応答','title-not-found':'タイトルを抽出できず','other-http':'その他HTTP応答','redirect-loop':'転送ループ','redirect-limit':'転送上限','redirect-not-followed':'転送先未確認','redirect-missing-location':'転送先情報なし','request-unconfirmed':'接続結果未確認','not-requested':'未接続'}
    parts=['<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>防災ミッション 公式資料リンク点検</title><style>body{font:16px/1.6 system-ui,sans-serif;max-width:1000px;margin:24px auto;padding:0 16px;color:#18354b}article{border:1px solid #c7d3db;border-radius:9px;margin:10px 0;padding:12px;overflow-wrap:anywhere}h2{font-size:20px}.note{padding:12px;border:1px solid #b49656;background:#fff9ed}li{margin:4px 0}small{color:#52636e}a{color:#175873}</style><body><h1>公式資料リンク点検</h1><p class="note">全項目は人による確認が未完了です。応答があるだけでは、教材内容の妥当性・情報の最新性・公式性・学校や家庭の回線からの到達性は保証できません。現在の災害情報や避難判断には利用しないでください。</p><p>実行版 '+esc(inv['runtimeVersion'])+' / '+str(len(results))+' 重複除外URL / '+('接続観測' if live else '未接続の点検計画')+'</p><p><a href="link-audit.csv">確認用CSV</a> ・ <a href="link-audit.json">詳細JSON</a></p><h2>状態別の件数</h2><ul>']
    for status,n in counts.items():parts.append('<li>'+esc(labels.get(status,status))+'：'+str(n)+'</li>')
    parts.append('</ul><h2>確認対象（要注意を先に表示）</h2>')
    for r in sorted(results,key=lambda x:(x['status']=='response-received',x['status'],x['url'])):
        # Display final URL and title as escaped text; no automatic external loading.
        parts.append('<article><strong>'+esc(labels.get(r['status'],r['status']))+'</strong><p><a href="'+esc(r['url'],quote=True)+'" target="_blank" rel="noopener noreferrer">'+esc(r['url'])+'</a></p><p>HTTP '+esc(str(r['httpStatus'] or '未確認'))+' / '+esc(r['title'] or 'タイトル未確認')+'</p><p>最終URL：'+esc(r['finalURL'])+'</p><small>'+esc(r['detail'])+'</small><details><summary>この資料を参照する教材（'+str(len({u['rowId'] for u in r['uses']}))+'項目）</summary><ul>')
        for u in r['uses']:parts.append('<li>'+esc(u['title'])+' / '+esc(u['rowId'])+' / '+esc(u['role'])+'</li>')
        parts.append('</ul></details></article>')
    parts.append('</body></html>')
    (out/'index.html').write_text('\n'.join(parts),encoding='utf-8')
    print('REFERENCE AUDIT',json.dumps({'uniqueURLs':len(results),'observations':counts,'manualReview':'pending'},ensure_ascii=False),flush=True)

def main():
    p=argparse.ArgumentParser()
    p.add_argument('--out',required=True,type=Path);p.add_argument('--live',action='store_true')
    args=p.parse_args()
    subprocess.run(['python','tools/check_release.py'],cwd=ROOT,check=True)
    inv=json.loads(subprocess.check_output(['node','tools/review_inventory.cjs'],cwd=ROOT))
    raw=(ROOT/'release-manifest.json').read_bytes()
    assert inv['manifestSHA256']==hashlib.sha256(raw).hexdigest()
    items=collect(inv)
    results=run_live(items) if args.live else [observed(x) for x in items]
    write_report(args.out.resolve(),inv,results,args.live)

if __name__=='__main__':main()
