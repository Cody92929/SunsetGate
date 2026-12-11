import unittest,json,base64,urllib.parse,copy
from pathlib import Path
from harness import contract,Harness,ROOT,gl

class GitProofTests(unittest.TestCase):
    def setUp(self):
        self.policy=json.loads((ROOT/'fixtures/public-proof-policy.json').read_text())
        self.key,self.url=next(iter(self.policy['fixture_catalog'].items()))
        self.body=base64.b64decode(urllib.parse.unquote(self.url.split('/base64/',1)[1]))
        self.commit,self.path=self.key.split('/',1)
    def test_actual_local_git_object_proof(self):
        blob=contract.decode_git_proof(self.body,self.commit,self.path)
        self.assertEqual(blob,(ROOT/'fixtures/base.py').read_bytes())
        contract.validate_policy(self.policy)
    def test_changed_commit_tree_or_blob_rejected(self):
        obj=json.loads(self.body)
        for field in ['commit_raw','tree_b64','blob_b64']:
            altered=copy.deepcopy(obj)
            altered[field]=altered[field]+'x' if field=='commit_raw' else base64.b64encode(b'altered').decode()
            with self.assertRaises(Exception):contract.decode_git_proof(json.dumps(altered).encode(),self.commit,self.path)
    def test_wrong_path_or_commit_rejected(self):
        for commit,path in [('f'*40,self.path),(self.commit,'other.py')]:
            with self.assertRaises(Exception):contract.decode_git_proof(self.body,commit,path)
    def test_proof_source_cannot_be_used_in_real_policy(self):
        self.policy['fixture']=False
        with self.assertRaises(Exception):contract.validate_policy(self.policy)
    def test_arbitrary_proof_host_and_branch_are_rejected(self):
        for url in ['https://evil.test/base64/abc','http://httpbingo.org/base64/abc','https://httpbingo.org/base64/abc?x=1','https://httpbingo.org/redirect/abc']:
            p=copy.deepcopy(self.policy);p['fixture_catalog'][self.key]=url
            with self.assertRaises(Exception):contract.validate_policy(p)
    def test_fetched_proof_decodes_then_matches_file_hash(self):
        h=Harness()
        gl.nondet.web.get=lambda url:type('Response',(),{'body':self.body,'status_code':200})()
        refs=[{'id':'head:client.py','url':self.url,'sha256':contract.digest((ROOT/'fixtures/base.py').read_bytes()),'proof_commit':self.commit,'proof_path':self.path}]
        texts,observed,errors=contract.fetch_sources(refs)
        self.assertEqual(errors,[]);self.assertEqual(observed[0]['state'],'VERIFIED');self.assertIn('/v1/send',texts['head:client.py'])
        bad=json.loads(self.body);bad['blob_b64']=base64.b64encode(b'forged source').decode()
        gl.nondet.web.get=lambda url:type('Response',(),{'body':json.dumps(bad).encode(),'status_code':200})()
        texts,observed,errors=contract.fetch_sources(refs)
        self.assertEqual(texts,{});self.assertEqual(observed[0]['state'],'COMMIT_PROOF_MISMATCH')

    def test_pinned_runtime_response_status_field(self):
        Harness()
        gl.nondet.web.get=lambda url:type('Response',(),{'body':b'unavailable','status':404})()
        texts,observed,errors=contract.fetch_sources([{'id':'spec','url':'https://raw.githubusercontent.com/x/y/'+'a'*40+'/file','sha256':'b'*64}])
        self.assertEqual(observed[0]['state'],'INACCESSIBLE')
        self.assertTrue(errors)
