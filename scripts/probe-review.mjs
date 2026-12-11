import fs from 'node:fs';
import {clientFor,localAccount,networkCheck,finalized,readState,json} from './chain.mjs';
await networkCheck();const c=clientFor(localAccount());const deployment=JSON.parse(fs.readFileSync('evidence/deployment.json','utf8'));
const s=await readState(c,deployment.contract);const release=s.releases[s.policies[s.current].latest.b];
const prefix=fs.readFileSync('contracts/sunset_gate.py','utf8').split('class SunsetGate(')[0];
const code=prefix+`class ReviewProbe(gl.Contract):
    marker: str
    def __init__(self): self.marker = 'diagnostic only; never a gate verdict'
    @gl.public.write
    def inspect(self, policy_json: str, sdk_id: str, release_json: str) -> str:
        policy=json.loads(policy_json)
        sdk=next(s for s in policy['sdks'] if s['id']==sdk_id)
        release=json.loads(release_json)
        def leader():
            texts, observed, errors=fetch_sources(manifest(policy,sdk,release))
            if errors: return canonical({'source_errors':errors})
            try: raw=prompt_json(evidence_prompt(policy,sdk,texts))
            except Exception as e: return canonical({'stage':'model_call','error_type':type(e).__name__,'error':str(e)[:1200]})
            try: checks=normalize_checks(raw,policy,sdk,texts)
            except Exception as e: return canonical({'stage':'grounding','error_type':type(e).__name__,'error':str(e)[:500],'raw':raw})
            return canonical({'stage':'valid_review','checks':checks})
        return gl.eq_principle.strict_eq(leader)
`;
const q=await c.estimateTransactionFees();const h=await c.deployContract({code,args:[],fees:{distribution:q.distribution,feeValue:q.feeValue}});const tx=await finalized(c,h,'Deploy semantic-review diagnostic');
for(let i=0;i<2;i++){
 const r=await c.simulateWriteContract({address:tx.recipient,functionName:'inspect',args:[JSON.stringify(s.policies[s.current].config),'b',JSON.stringify(release)],includeReceipt:true,fees:{distribution:q.distribution,feeValue:q.feeValue}});
 fs.writeFileSync(`evidence/review-diagnostic-${i}.json`,json(r));console.log('Observed review diagnostic:',r.result);
}
