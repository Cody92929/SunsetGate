import unittest, json, copy
from harness import Harness, contract, gl, UserError, Return, PROVIDER, ALICE, BOB, OTHER

class SunsetGateTests(unittest.TestCase):
    def setUp(self): self.h=Harness(); self.h.publish()
    def review(self,id): self.h.c.evaluate(id); return self.h.state()['releases'][id]['review']
    def test_acceptance_entire_workflow(self):
        h=self.h
        a=h.submit('a','1.0.0','b'*40,'a-ready.py'); self.assertEqual(self.review(a)['verdict'],'READY')
        self.assertEqual(h.dashboard()['gate'],'BLOCKED')
        b=h.submit('b','1.0.0','c'*40,'b-blocked.py'); self.assertEqual(self.review(b)['verdict'],'BLOCKED')
        self.assertEqual(h.dashboard()['ready'],1); self.assertEqual(h.dashboard()['gate'],'BLOCKED')
        docs=h.submit('b','1.0.1-docs','d'*40,'base.py'); review=self.review(docs)
        self.assertEqual(review['verdict'],'INSUFFICIENT EVIDENCE'); self.assertEqual(review['reason'],'NO_COVERED_CODE_CHANGE')
        fixed=h.submit('b','2.0.0','e'*40,'b-fixed.py'); self.assertEqual(self.review(fixed)['verdict'],'READY')
        self.assertEqual(h.dashboard()['gate'],'CLEARED'); self.assertEqual(len(h.state()['releases']),4)
        h.publish(); self.assertEqual(h.dashboard(2)['ready'],0); self.assertEqual(h.dashboard(2)['gate'],'BLOCKED')
        self.assertEqual(h.dashboard(1)['gate'],'CLEARED')
    def test_provider_permissions(self):
        gl.message.sender_address=OTHER
        with self.assertRaisesRegex(UserError,'Provider only'): self.h.c.publish_policy(json.dumps(self.h.policy))
        with self.assertRaisesRegex(UserError,'Provider only'): self.h.c.edit_policy(1,json.dumps(self.h.policy))
    def test_maintainer_permissions(self):
        gl.message.sender_address=OTHER
        with self.assertRaisesRegex(UserError,'maintainer only'):
            self.h.c.submit_release(1,'a','1','b'*40,json.dumps({'client.py':'f'*64}))
    def test_policy_lock_and_unlocked_edit(self):
        self.h.c.edit_policy(1,json.dumps(self.h.policy))
        self.h.submit('a','1','b'*40,'a-ready.py'); gl.message.sender_address=PROVIDER
        with self.assertRaisesRegex(UserError,'locked'): self.h.c.edit_policy(1,json.dumps(self.h.policy))
    def test_repeat_review_and_duplicate_version_or_commit(self):
        id=self.h.submit('a','1','b'*40,'a-ready.py'); self.review(id)
        with self.assertRaisesRegex(UserError,'already reviewed'): self.h.c.evaluate(id)
        for version,commit in [('1','c'*40),('2','b'*40)]:
            with self.assertRaisesRegex(UserError,'already submitted'): self.h.submit('a',version,commit,'a-ready.py')
    def test_new_submission_blocks_previous_ready(self):
        for id, commit, file in [('a','b'*40,'a-ready.py'),('b','c'*40,'b-fixed.py')]: self.review(self.h.submit(id,'1',commit,file))
        self.assertEqual(self.h.dashboard()['gate'],'CLEARED')
        self.h.submit('b','2','d'*40,'b-blocked.py')
        self.assertEqual(self.h.dashboard()['gate'],'BLOCKED')
    def test_old_revision_submission_rejected_and_unknown(self):
        self.h.publish(); gl.message.sender_address=ALICE
        with self.assertRaisesRegex(UserError,'current revision'): self.h.c.submit_release(1,'a','1','b'*40,'{}')
        with self.assertRaisesRegex(UserError,'Unknown release'): self.h.c.evaluate('x')
    def test_missing_evidence_is_insufficient(self):
        id=self.h.submit('a','1','b'*40,'a-ready.py'); del self.h.sources[contract.source_url(self.h.policy['sdks'][0]['repo'],'b'*40,'client.py')]
        r=self.review(id); self.assertEqual(r['verdict'],'INSUFFICIENT EVIDENCE'); self.assertIn('INACCESSIBLE',str(r))
    def test_altered_evidence_is_insufficient(self):
        id=self.h.submit('a','1','b'*40,'a-ready.py'); self.h.sources[contract.source_url(self.h.policy['sdks'][0]['repo'],'b'*40,'client.py')]=b'changed!'
        r=self.review(id); self.assertEqual(r['verdict'],'INSUFFICIENT EVIDENCE'); self.assertIn('HASH_MISMATCH',str(r))
    def test_missing_spec_is_insufficient(self):
        id=self.h.submit('a','1','b'*40,'a-ready.py'); del self.h.sources[contract.source_url(**{k:self.h.policy['spec'][k] for k in ('repo','commit','path')})]
        self.assertEqual(self.review(id)['verdict'],'INSUFFICIENT EVIDENCE')
    def test_oversized_and_http_error(self):
        for mode in ('oversize','http'):
            h=Harness(); h.publish(); id=h.submit('a','1','b'*40,'a-ready.py')
            if mode=='oversize': h.sources[contract.source_url(h.policy['sdks'][0]['repo'],'b'*40,'client.py')]=b'x'*48001
            else:
                old=h.get
                def get(url):
                    r=old(url);r.status_code=404;return r
                gl.nondet.web.get=get
            h.c.evaluate(id);self.assertEqual(h.state()['releases'][id]['review']['verdict'],'INSUFFICIENT EVIDENCE')
    def test_malformed_or_missing_ai_checks_fail_closed(self):
        self.h.bad_ai={'checks':[]}; id=self.h.submit('a','1','b'*40,'a-ready.py')
        self.assertEqual(self.review(id)['verdict'],'INSUFFICIENT EVIDENCE')
    def test_pinned_runtime_returns_decoded_json_objects(self):
        old=self.h.prompt
        gl.nondet.exec_prompt=lambda prompt,**kwargs:json.loads(old(prompt,**kwargs))
        id=self.h.submit('a','1','b'*40,'a-ready.py')
        self.assertEqual(self.review(id)['verdict'],'READY')

    def test_retry_fixes_format_without_weakening_grounding(self):
        old=self.h.prompt; attempts=[0]
        def prompt(text,**kwargs):
            if '"supported"' not in text:
                attempts[0]+=1
                if attempts[0]==1:return '{"checks":[]}'
            return old(text,**kwargs)
        gl.nondet.exec_prompt=prompt
        id=self.h.submit('a','1','b'*40,'a-ready.py')
        self.assertEqual(self.review(id)['verdict'],'READY')
        self.assertGreaterEqual(attempts[0],3)
    def test_valid_unknown_is_not_retried_to_cherry_pick_ready(self):
        old=self.h.prompt;attempts=[0]
        def prompt(text,**kwargs):
            raw=json.loads(old(text,**kwargs))
            if '"supported"' not in text:
                attempts[0]+=1
                for check in raw['checks']:check['status']='UNKNOWN'
            return raw
        gl.nondet.exec_prompt=prompt
        id=self.h.submit('a','1','b'*40,'a-ready.py')
        self.assertEqual(self.review(id)['verdict'],'INSUFFICIENT EVIDENCE')
        self.assertEqual(attempts[0],2)  # one leader + one independent validator

    def test_forged_leader_json_rejected_by_independent_fetch(self):
        id=self.h.submit('b','1','b'*40,'b-blocked.py'); rel=self.h.state()['releases'][id]; p=self.h.policy;sdk=p['sdks'][1]
        result,_=contract.derive(p,sdk,rel);result['verdict']='READY';result['reason']='CRITERIA_REVIEW'
        before=len(self.h.fetches)
        self.assertFalse(contract.validate_result(result,p,sdk,rel));self.assertGreater(len(self.h.fetches),before)
    def test_forged_citation_and_hash_rejected(self):
        id=self.h.submit('a','1','b'*40,'a-ready.py');rel=self.h.state()['releases'][id];p=self.h.policy;sdk=p['sdks'][0]
        result,_=contract.derive(p,sdk,rel)
        forged=copy.deepcopy(result);forged['checks'][0]['citations'][0]['quote']='not in the actual source'
        self.assertFalse(contract.validate_result(forged,p,sdk,rel))
        result['sources'][0]['actual_sha256']='0'*64;self.assertFalse(contract.validate_result(result,p,sdk,rel))
    def test_independent_ai_disagreement_rejects(self):
        id=self.h.submit('a','1','b'*40,'a-ready.py');rel=self.h.state()['releases'][id];p=self.h.policy;sdk=p['sdks'][0]
        result,_=contract.derive(p,sdk,rel);self.h.disagree=True
        self.assertFalse(contract.validate_result(result,p,sdk,rel))
    def test_validator_rechecks_citation_semantics(self):
        id=self.h.submit('a','1','b'*40,'a-ready.py');rel=self.h.state()['releases'][id];p=self.h.policy;sdk=p['sdks'][0]
        result,_=contract.derive(p,sdk,rel);old=self.h.prompt
        def prompt(text,**kwargs): return '{"supported":false}' if '"supported"' in text else old(text,**kwargs)
        gl.nondet.exec_prompt=prompt
        self.assertFalse(contract.validate_result(result,p,sdk,rel))
    def test_no_validator_accepts_error_or_shape_only(self):
        id=self.h.submit('a','1','b'*40,'a-ready.py');self.review(id)
        self.assertFalse(self.h.validator(UserError('failure')))
        self.assertFalse(self.h.validator(Return({'verdict':'READY'})))
    def test_bad_pins_paths_hosts_and_hashes(self):
        for field,value in [('commit','main'),('repo','https://evil.test/repo'),('path','../private'),('sha256','bad')]:
            p=copy.deepcopy(self.h.policy);p['spec'][field]=value
            with self.assertRaises(UserError): contract.validate_policy(p)
        gl.message.sender_address=ALICE
        for commit,hashes in [('main',{'client.py':'a'*64}),('b'*40,{}),('b'*40,{'client.py':'x'*64})]:
            with self.assertRaises(UserError): self.h.c.submit_release(1,'a','1',commit,json.dumps(hashes))
    def test_docs_paths_and_criteria_ids_invalid(self):
        p=copy.deepcopy(self.h.policy);p['sdks'][0]['files'][0]['path']='README.md'
        with self.assertRaises(UserError): contract.validate_policy(p)
        p=copy.deepcopy(self.h.policy);p['criteria'].append(copy.deepcopy(p['criteria'][0]))
        with self.assertRaises(UserError): contract.validate_policy(p)
    def test_every_validator_fetches_actual_pins(self):
        id=self.h.submit('a','1','b'*40,'a-ready.py'); self.review(id)
        self.assertEqual(len(self.h.fetches),8);self.assertGreaterEqual(self.h.ai_calls,3)

if __name__=='__main__': unittest.main()
