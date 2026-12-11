"""Build stateless public fixture URLs with verifiable Git commit/tree/blob proofs.
No repository or remote file is created. GET encodes synthetic public data only.
"""
import subprocess,json,base64,urllib.parse,hashlib
from pathlib import Path
root=Path(__file__).resolve().parents[1];repo=root/'.local/fixture-repo'
releases=json.loads((root/'fixtures/releases.json').read_text());commits=releases['commits']
def git(*args):return subprocess.check_output(['git','-C',str(repo),*args])
def proof(commit,path):
    raw=git('cat-file','commit',commit); tree=raw.split(b'\n',1)[0].split(b' ',1)[1].decode()
    obj={'commit_raw':raw.decode(),'tree_b64':base64.b64encode(git('cat-file','tree',tree)).decode(),'blob_b64':base64.b64encode(git('cat-file','blob',commit+':'+path)).decode()}
    encoded=base64.b64encode(json.dumps(obj,separators=(',',':')).encode()).decode()
    return 'https://httpbingo.org/base64/'+urllib.parse.quote(encoded,safe='')
catalog={}
for key in commits:
    catalog[commits[key]+'/client.py']=proof(commits[key],'client.py')
for path in ['spec.txt','guide.txt']:catalog[commits['base']+'/'+path]=proof(commits['base'],path)
p=json.loads((root/'fixtures/policy.template.json').read_text());p['fixture_catalog']=catalog
for item in [p['spec'],p['guide'],*p['sdks']]:item['repo']='sunsetgate-fixtures/stateless-proof'
(root/'fixtures/public-proof-policy.json').write_text(json.dumps(p,indent=2)+'\n')
print('Policy bytes:',len(json.dumps(p)));print('URL lengths:',[len(u) for u in catalog.values()]);print('No remote writes or repository publication performed.')
(root/'.local/proof-test-url').write_text(next(iter(catalog.values())))
