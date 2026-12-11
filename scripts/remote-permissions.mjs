import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {clientFor,localAccount,networkCheck,rpc,finalized,readState,json} from './chain.mjs';
await networkCheck();
const {contract:address}=JSON.parse(fs.readFileSync('evidence/deployment.json','utf8'));
const provider=clientFor(localAccount()), outsider=localAccount('outsider'), attacker=clientFor(outsider);
if(BigInt(await rpc('eth_getBalance',[outsider.address,'latest']))===0n)await rpc('sim_fundAccount',[outsider.address,5]);
const before=await readState(provider,address),rev=before.current,p=before.policies[rev].config;
const release=Object.values(before.releases)[0];
const lockedRevision=Number(Object.entries(before.policies).find(([id,p])=>p.locked)?.[0]??rev);
const cases=[['Unauthorized policy publish',attacker,'publish_policy',[JSON.stringify(p)]],['Unauthorized SDK submission',attacker,'submit_release',[rev,'a','bad-attempt','f'.repeat(40),JSON.stringify({'client.py':'f'.repeat(64)})]],['Locked policy edit',provider,'edit_policy',[lockedRevision,JSON.stringify(before.policies[lockedRevision].config)]],['Repeated release evaluation',provider,'evaluate',[release.id]]];
const results=[];
for(const [label,c,functionName,args] of cases){
 const estimate=await c.estimateTransactionFees();
 const hash=await c.writeContract({address,functionName,args,fees:{distribution:estimate.distribution,feeValue:estimate.feeValue}});
 try{await finalized(c,hash,label);throw new Error('Unexpected successful forbidden action')}catch(e){
  const tx=JSON.parse(fs.readFileSync(`evidence/${hash}.json`,'utf8'));
  if(tx.lifecycle?.state!=='finalized'||tx.txExecutionResultName!=='FINISHED_WITH_ERROR')throw e;
  const after=await readState(provider,address);
  if(JSON.stringify(after)!==JSON.stringify(before))throw new Error('Forbidden action modified state');
  results.push({label,hash,expected:'FINALIZED / FINISHED_WITH_ERROR and unchanged contract state',actual:`${tx.status_name}/${tx.txExecutionResultName}`,stateUnchanged:true});
  fs.writeFileSync('evidence/permission-results.json',json(results));
  console.log(label+': rejected in finalized transaction; state unchanged');
 }
}
const code=await provider.getContractCode(address);
const local=fs.readFileSync('contracts/sunset_gate.py','utf8');
fs.writeFileSync('evidence/code-verification.json',json({localSha256:createHash('sha256').update(local).digest('hex'),remoteSha256:createHash('sha256').update(code).digest('hex'),matches:code===local,observedAt:new Date().toISOString()}));
if(code!==local)throw new Error('Deployed source differs from working contract');
