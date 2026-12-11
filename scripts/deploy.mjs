import fs from 'node:fs';
import {clientFor, localAccount, networkCheck, rpc, finalized, readState, json} from './chain.mjs';
const network = await networkCheck(); console.log('Verified StudioNet',network);
const account = localAccount(); console.log('Provider:', account.address);
const client = clientFor(account);
const balance = BigInt(await rpc('eth_getBalance',[account.address,'latest']));
if (balance === 0n) {
  console.log('Requesting StudioNet built-in faucet for disposable development account');
  await rpc('sim_fundAccount',[account.address,10]);
}
let hash;
if (fs.existsSync('evidence/deployment-pending.json')) {
  hash = JSON.parse(fs.readFileSync('evidence/deployment-pending.json','utf8')).hash;
  console.log('Resuming existing deployment:',hash);
} else {
  const quote = await client.estimateTransactionFees();
  fs.writeFileSync('evidence/deploy-estimate.json',json(quote));
  hash = await client.deployContract({code:fs.readFileSync('contracts/sunset_gate.py','utf8'),args:[],fees:{distribution:quote.distribution,feeValue:quote.feeValue}});
  fs.writeFileSync('evidence/deployment-pending.json',json({hash,provider:account.address}));
}
const tx = await finalized(client,hash,'Deploy SunsetGate');
const address = tx.recipient;
const actualCode=await client.getContractCode(address);
if(actualCode!==fs.readFileSync('contracts/sunset_gate.py','utf8'))throw new Error('Recorded deployment source differs from the working contract. Archive that deployment before intentionally deploying a new source revision.');
const state = await readState(client,address);
if (state.provider.toLowerCase() !== account.address.toLowerCase()) throw new Error('Unexpected provider in finalized state');
fs.writeFileSync('evidence/deployment.json',json({network:'StudioNet',chainId:61999,rpc:'https://studio.genlayer.com/api',contract:address,deploymentTransaction:hash,provider:account.address,observedAt:new Date().toISOString()}));
fs.writeFileSync('.env.local',`VITE_CONTRACT_ADDRESS=${address}\n`);
console.log('Finalized contract:',address);
