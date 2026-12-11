import fs from 'node:fs';
import {localAccount,rpc,networkCheck} from './chain.mjs';
await networkCheck();
const policy=JSON.parse(fs.readFileSync('fixtures/public-proof-policy.json','utf8'));
for(const sdk of policy.sdks){const account=localAccount(sdk.id);sdk.maintainer=account.address;if(BigInt(await rpc('eth_getBalance',[account.address,'latest']))===0n)await rpc('sim_fundAccount',[account.address,5]);}
const r=JSON.parse(fs.readFileSync('fixtures/releases.json','utf8')).releases;
const manifest={policy,steps:[{label:'SDK A migrated',sdk:'a',release:r.a,expected:'READY',gate:'BLOCKED'},{label:'SDK B still legacy',sdk:'b',release:r.blocked,expected:'BLOCKED',gate:'BLOCKED'},{label:'SDK B docs-only',sdk:'b',release:r.docs,expected:'INSUFFICIENT EVIDENCE',gate:'BLOCKED'},{label:'SDK B fixed',sdk:'b',release:r.fixed,expected:'READY',gate:'CLEARED'},{label:'New policy revision resets approvals',newRevision:true,expected:0,gate:'BLOCKED'}]};
fs.writeFileSync('fixtures/public-demo.json',JSON.stringify(manifest,null,2)+'\n');console.log('Prepared actual publicly fetchable, Git-proven synthetic fixtures for two registered maintainers.');
