"""Explicit local simulation. Runs actual contract code with mocked GenVM host/web/LLM."""
import sys, types, importlib.util, json, pathlib, copy
ROOT = pathlib.Path(__file__).resolve().parents[1]
PROVIDER = '0x' + '1' * 40
ALICE = '0x' + '2' * 40
BOB = '0x' + '3' * 40
OTHER = '0x' + '4' * 40

class UserError(Exception): pass
class Return:
    def __init__(self, calldata): self.calldata = calldata

def identity(fn): return fn

gl = types.SimpleNamespace(Contract=object, public=types.SimpleNamespace(view=identity, write=identity), message=types.SimpleNamespace(sender_address=PROVIDER))
gl.vm = types.SimpleNamespace(UserError=UserError, Return=Return)
module = types.ModuleType('genlayer'); module.gl = gl; module.__all__ = ['gl']
sys.modules['genlayer'] = module
spec = importlib.util.spec_from_file_location('sunset_contract', ROOT / 'contracts/sunset_gate.py')
contract = importlib.util.module_from_spec(spec); spec.loader.exec_module(contract)

class Harness:
    def __init__(self):
        self.sources = {}; self.fetches = []; self.ai_calls = 0; self.bad_ai = None; self.disagree = False; self.validator = None
        gl.message.sender_address = PROVIDER
        gl.nondet = types.SimpleNamespace(web=types.SimpleNamespace(get=self.get), exec_prompt=self.prompt)
        gl.vm.run_nondet_unsafe = self.run
        self.c = contract.SunsetGate()
        self.policy = self.make_policy()
    def data(self, file): return (ROOT / 'fixtures' / file).read_bytes()
    def put(self, repo, commit, path, body):
        self.sources[contract.source_url(repo, commit, path)] = body
        return contract.digest(body)
    def ref(self, path, body):
        return {'repo':'sunsetgate-fixtures/not-published','commit':'a'*40,'path':path,'sha256':self.put('sunsetgate-fixtures/not-published','a'*40,path,body)}
    def make_policy(self):
        sdks = []
        for id, addr in [('a', ALICE), ('b', BOB)]:
            repo = 'sunsetgate-fixtures/sdk-' + id
            h = self.put(repo, 'a'*40, 'client.py', self.data('base.py'))
            sdks.append({'id':id,'name':'Fixture SDK ' + id.upper(),'maintainer':addr,'repo':repo,'baseline':'a'*40,'files':[{'path':'client.py','flow':'send_message: submit text, return response id','sha256':h}]})
        return {'name':'Messages API retirement','legacy':'/v1/send','replacement':'/v2/messages','fixture':True,'spec':self.ref('spec.txt',self.data('spec.txt')),'guide':self.ref('guide.txt',self.data('guide.txt')),'criteria':[{'id':'request','text':'send_message must POST to /v2/messages with the caller text in the JSON text field and return the response id.'}], 'sdks':sdks}
    def get(self,url):
        self.fetches.append(url)
        if url not in self.sources: raise OSError('fixture source inaccessible')
        return types.SimpleNamespace(status=200,body=self.sources[url])
    def prompt(self,prompt,**kwargs):
        self.ai_calls += 1
        if '"supported"' in prompt: return '{"supported":true}'
        if self.bad_ai: return json.dumps(self.bad_ai)
        d=json.JSONDecoder().raw_decode(prompt.split('DATA=',1)[1])[0]; texts=d['sources']; p=d['policy']; sdk=d['sdk']
        status = 'FAIL' if self.disagree else 'PASS'
        citations = [{'source':'head:client.py','quote':'response = client.post("/v2/messages", json={"text": text})'}, {'source':'guide','quote':'Send the text field in a JSON request and return the response id.'}]
        return json.dumps({'checks':[{'id':c['id'],'status':status,'citations':citations} for c in p['criteria']] + [{'id':'flow:'+f['path'],'status':status,'citations':citations} for f in sdk['files']]})
    def run(self,leader,validator):
        result=leader(); self.validator=validator
        if not validator(Return(copy.deepcopy(result))): raise UserError('Independent validator rejected result')
        return result
    def publish(self):
        gl.message.sender_address=PROVIDER
        return self.c.publish_policy(json.dumps(self.policy))
    def submit(self, sdk_id, version, commit, file):
        sdk=next(s for s in self.policy['sdks'] if s['id']==sdk_id)
        h=self.put(sdk['repo'],commit,'client.py',self.data(file))
        gl.message.sender_address=sdk['maintainer']
        return self.c.submit_release(self.state()['current'],sdk_id,version,commit,json.dumps({'client.py':h}))
    def state(self): return json.loads(self.c.get_state())
    def dashboard(self,r=1): return json.loads(self.c.get_dashboard(r))
