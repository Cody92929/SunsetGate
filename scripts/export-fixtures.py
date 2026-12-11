"""Export controlled unpublished fixture manifests; never invent public commits."""
from pathlib import Path
import subprocess, json, hashlib, os
root=Path(__file__).resolve().parents[1]
work=root/'.local'/'fixture-repo';work.mkdir(parents=True,exist_ok=True)
def git(*args): return subprocess.check_output(['git','-C',str(work),*args],text=True).strip()
if (root/'fixtures/policy.template.json').exists() and (root/'fixtures/releases.json').exists():
    print('Fixture manifests already exist; preserving their pinned commits.');raise SystemExit(0)
if not (work/'.git').exists(): git('init','-q')
git('config','user.name','SunsetGate Fixture');git('config','user.email','fixture@sunsetgate.invalid')
commits={}
for name,source in [('base','base.py'),('a','a-ready.py'),('blocked','b-blocked.py'),('docs','base.py'),('fixed','b-fixed.py')]:
    for target,file in [('spec.txt','spec.txt'),('guide.txt','guide.txt'),('client.py',source)]: (work/target).write_bytes((root/'fixtures'/file).read_bytes())
    (work/'RELEASE.txt').write_text('Controlled unpublished fixture: '+name+'\n')
    git('add','.');git('-c','commit.gpgsign=false','commit','-qm',name)
    commits[name]=git('rev-parse','HEAD')
def h(path):return hashlib.sha256((root/'fixtures'/path).read_bytes()).hexdigest()
repo='sunsetgate-fixtures/unpublished-controlled-fixtures'
ref=lambda path:{'repo':repo,'commit':commits['base'],'path':path,'sha256':h(path)}
p={'name':'Messages API sunset','legacy':'/v1/send','replacement':'/v2/messages','fixture':True,'spec':ref('spec.txt'),'guide':ref('guide.txt'),'criteria':[{'id':'request','text':'The send_message flow must POST caller-provided text as JSON to /v2/messages and return the response id. Preserve caller text and handle request errors.'}],'sdks':[{'id':id,'name':'Fixture SDK '+id.upper(),'maintainer':'0x'+'0'*40,'repo':repo,'baseline':commits['base'],'files':[{'path':'client.py','flow':'send_message: submit caller text and return response id','sha256':h('base.py')}]} for id in ['a','b']]}
(root/'fixtures/policy.template.json').write_text(json.dumps(p,indent=2)+'\n')
(root/'fixtures/releases.json').write_text(json.dumps({'warning':'Real local Git commits, UNPUBLISHED; public fetch intentionally fails. Not remote readiness proof.','commits':commits,'releases':{'a':{'version':'1.0.0','commit':commits['a'],'hashes':{'client.py':h('a-ready.py')}},'blocked':{'version':'1.0.0','commit':commits['blocked'],'hashes':{'client.py':h('b-blocked.py')}},'docs':{'version':'1.0.1-docs','commit':commits['docs'],'hashes':{'client.py':h('base.py')}},'fixed':{'version':'2.0.0','commit':commits['fixed'],'hashes':{'client.py':h('b-fixed.py')}}}},indent=2)+'\n')
print('Exported actual LOCAL commit pins; no repository published.')
