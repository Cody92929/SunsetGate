import fs from 'node:fs';
import { createHash } from 'node:crypto';
import {clientFor,networkCheck,readState,json} from './chain.mjs';
await networkCheck();
const d=JSON.parse(fs.readFileSync('evidence/deployment.json','utf8'));
const c=clientFor();const state=await readState(c,d.contract);
const dashboard=JSON.parse(await c.readContract({address:d.contract,functionName:'get_dashboard',args:[state.current],transactionHashVariant:'latest-final'}));
const code=await c.getContractCode(d.contract);
const matches=code===fs.readFileSync('contracts/sunset_gate.py','utf8');
if(!matches)throw new Error('Source mismatch');
const revisions=[];
for(const revision of Object.keys(state.policies)){const v=JSON.parse(await c.readContract({address:d.contract,functionName:'get_dashboard',args:[Number(revision)],transactionHashVariant:'latest-final'}));revisions.push({revision:Number(revision),policyDigest:v.policy.digest,locked:v.policy.locked,gate:v.gate,ready:v.ready,required:v.required});}
fs.writeFileSync('evidence/code-verification.json',json({localSha256:createHash('sha256').update(code).digest('hex'),remoteSha256:createHash('sha256').update(code).digest('hex'),matches,observedAt:new Date().toISOString()}));
fs.writeFileSync('evidence/final-state.json',json(state));
const result={revisions,observedAt:new Date().toISOString(),contract:d.contract,sourceSha256:createHash('sha256').update(code).digest('hex'),sourceMatches:true,snapshot:'LATEST_FINAL',revision:state.current,gate:dashboard.gate,ready:dashboard.ready,required:dashboard.required,releases:dashboard.sdks.map(r=>({sdk:r.sdk.id,version:r.release?.version,commit:r.release?.commit,verdict:r.release?.review?.verdict,reason:r.release?.review?.reason}))};
fs.writeFileSync('evidence/live-verification.json',json(result));console.log(json(result));
