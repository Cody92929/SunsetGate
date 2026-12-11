import fs from 'node:fs';
import {clientFor,localAccount,networkCheck,write,readState,json} from './chain.mjs';
await networkCheck();
const d=JSON.parse(fs.readFileSync('evidence/deployment.json','utf8'));
const account=localAccount(); const c=clientFor(account);
const p=JSON.parse(fs.readFileSync('fixtures/policy.template.json','utf8'));
p.sdks.forEach(s=>s.maintainer=account.address);
let state=await readState(c,d.contract);
if(state.current&&state.policies[state.current].config.sdks[0].repo!==p.sdks[0].repo)throw new Error('The active policy is not the unpublished-source fixture test. Use an isolated empty deployment.');
if (!state.current) await write(c,d.contract,'publish_policy',[JSON.stringify(p)],'Publish UNPUBLISHED controlled-fixture policy');
const releases=JSON.parse(fs.readFileSync('fixtures/releases.json','utf8')).releases;
for(const [sdk,key] of [['a','a'],['b','blocked']]) {
  state=await readState(c,d.contract);
  if(!state.policies[state.current].latest[sdk]) {
    const r=releases[key];
    await write(c,d.contract,'submit_release',[state.current,sdk,r.version,r.commit,JSON.stringify(r.hashes)],`Submit unpublished fixture ${sdk.toUpperCase()}`);
  }
  state=await readState(c,d.contract); const id=state.policies[state.current].latest[sdk];
  if(!state.releases[id].review) await write(c,d.contract,'evaluate',[id],`Evaluate inaccessible fixture ${sdk.toUpperCase()}: expect insufficient`);
  state=await readState(c,d.contract);
  if(state.releases[id].review.verdict!=='INSUFFICIENT EVIDENCE') throw new Error('Missing public evidence must not pass');
}
state=await readState(c,d.contract);fs.writeFileSync('evidence/final-state.json',json(state));
console.log('Actual finalized remote state: both unpublished fixtures insufficient; gate blocked. Full READY acceptance remains unverified.');
