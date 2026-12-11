import fs from 'node:fs';
import {clientFor,localAccount,networkCheck,write,readState,json} from './chain.mjs';
// Full remote acceptance requires a publicly fetchable manifest, supplied explicitly.
const path=process.argv[2];
if (!path) throw new Error('Provide a public fixture manifest: npm run demo -- /path/to/public-manifest.json. See README. The bundled local fixture refs are unpublished and cannot prove READY remotely.');
const manifest=JSON.parse(fs.readFileSync(path,'utf8'));
await networkCheck();
const deploy=JSON.parse(fs.readFileSync('evidence/deployment.json','utf8'));
const provider=clientFor(localAccount());
const policy=manifest.policy;
const clients={};
for (const sdk of policy.sdks) {
  const account=localAccount(sdk.id); if (account.address.toLowerCase()!==sdk.maintainer.toLowerCase()) throw new Error(`Configure registered ${sdk.id} signing account`);
  clients[sdk.id]=clientFor(account);
}
await write(provider,deploy.contract,'publish_policy',[JSON.stringify(policy)],'Publish acceptance policy');
const revision=(await readState(provider,deploy.contract)).current;
const snapshots=[];
for (const step of manifest.steps) {
  if (step.newRevision) {
    await write(provider,deploy.contract,'publish_policy',[JSON.stringify(policy)],'New revision: approvals reset');
  } else {
    const r=step.release;const c=clients[step.sdk];
    await write(c,deploy.contract,'submit_release',[revision,step.sdk,r.version,r.commit,JSON.stringify(r.hashes)],`Submit ${step.label}`);
    const s=await readState(provider,deploy.contract);const rid=s.policies[revision].latest[step.sdk];
    await write(c,deploy.contract,'evaluate',[rid],`Evaluate ${step.label}`);
  }
  const s=await readState(provider,deploy.contract);
  const d=JSON.parse(await provider.readContract({address:deploy.contract,functionName:'get_dashboard',args:[s.current],transactionHashVariant:'latest-final'}));
  const actual=step.newRevision?d.ready:s.releases[s.policies[revision].latest[step.sdk]].review.verdict;
  const passed=actual===step.expected&&d.gate===step.gate;
  snapshots.push({label:step.label,expected:step.expected,actual,expectedGate:step.gate,gate:d.gate,revision:s.current,passed});
  fs.writeFileSync('evidence/demo-results.json',json(snapshots));
  if(!passed)throw new Error(`Unexpected ${step.label}: ${actual}/${d.gate}`);
}
