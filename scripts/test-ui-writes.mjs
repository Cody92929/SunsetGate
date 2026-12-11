// Controlled test signer: actual browser SDK writes, actual StudioNet transactions.
// Private key stays in this Node process, never in page scripts or artifacts.
import { chromium } from '@playwright/test';
import { createWalletClient, http } from 'viem';
import {studionet} from 'genlayer-js/chains';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {networkCheck,localAccount,rpc,clientFor,readState,finalized,json,RPC} from './chain.mjs';
await networkCheck();const account=localAccount('a'),client=clientFor(account);
const wallet=createWalletClient({account,chain:studionet,transport:http(RPC)});
const deployment=JSON.parse(fs.readFileSync('evidence/deployment.json','utf8'));
const before=await readState(client,deployment.contract);
assert(before.current===2&&Object.keys(before.policies['2'].latest).length===0,'Run immediately after the acceptance reset; never overwrite an existing release.');
const releases=JSON.parse(fs.readFileSync('fixtures/releases.json','utf8')).releases;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/lib/chromium/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
let page;
try{
 page=await browser.newPage({viewport:{width:1440,height:1100}});
 await page.exposeFunction('__walletRpc',async({method,params=[]})=>{
  if(method==='eth_requestAccounts'||method==='eth_accounts')return[account.address];
  if(method==='eth_chainId')return'0xf22f';
  if(method==='eth_sendTransaction'){
   const tx=params[0];assert.equal(tx.from.toLowerCase(),account.address.toLowerCase());
   const options={account,chain:studionet,to:tx.to,data:tx.data,value:BigInt(tx.value??'0x0')};
   for(const k of ['gas','gasPrice','maxFeePerGas','maxPriorityFeePerGas'])if(tx[k])options[k]=BigInt(tx[k]);
   if(tx.nonce)options.nonce=Number(tx.nonce);
   return wallet.sendTransaction(options);
  }
  return rpc(method,params);
 });
 await page.addInitScript(()=>{window.ethereum={request:args=>window.__walletRpc(args),on:()=>{},removeListener:()=>{}}});
 await page.goto('http://127.0.0.1:3000');
 await page.getByText('Not quite sunset. Yet.').waitFor({timeout:60000});
 await page.getByRole('button',{name:'Connect wallet',exact:true}).click();
 await page.getByRole('button',{name:'Submit release',exact:true}).click();
 await page.getByRole('textbox',{name:'Release version'}).fill('1.0.0-hash-test');
 await page.getByRole('textbox',{name:'Immutable commit'}).fill(releases.a.commit);
 await page.getByRole('textbox',{name:/SHA-256/}).fill('0'.repeat(64));
 await page.getByRole('button',{name:'Submit for review'}).click();
 await page.getByText('Awaiting finalization. Do not resubmit.',{exact:true}).waitFor({timeout:60000});
 await page.getByText('Finalized · execution succeeded',{exact:true}).waitFor({timeout:240000});
 await page.getByRole('button',{name:'View evidence',exact:true}).first().click();
 await page.getByRole('button',{name:'Review release',exact:true}).click();
 await page.getByText('Awaiting finalization. Do not resubmit.',{exact:true}).waitFor({timeout:60000});
 await page.waitForFunction(()=>Array.from(document.querySelectorAll('.transaction.finalized')).length===2,{},{timeout:240000});
 await page.getByText(/^insufficient evidence$/i).waitFor();
 const journal=await page.evaluate(()=>JSON.parse(Object.entries(localStorage).find(([key])=>key.startsWith('sunsetgate:'))[1]));
 for(const entry of journal)await finalized(client,entry.hash,'Browser controlled signer: '+entry.label);
 const after=await readState(client,deployment.contract);const rel=after.releases[after.policies['2'].latest.a];
 assert.equal(rel.review.verdict,'INSUFFICIENT EVIDENCE');assert(rel.review.sources.some(s=>s.state==='HASH_MISMATCH'));
 assert.equal(Object.keys(after.policies['1'].latest).length,2);
 fs.writeFileSync('evidence/ui-write-results.json',json({passed:true,wallet:'Controlled injected test bridge; private key stays in Node. External wallet extension remains unverified.',revision:2,journal,actualVerdict:rel.review.verdict,actualSourceStates:rel.review.sources.map(s=>({id:s.id,state:s.state})),observedAt:new Date().toISOString()}));
 console.log('Actual browser wallet writes and accessible-source hash mismatch verified on StudioNet.');
}finally{
 if(page){try{const entries=await page.evaluate(()=>Object.entries(localStorage).filter(([key])=>key.startsWith('sunsetgate:')));fs.writeFileSync('evidence/browser-transaction-journal.json',json(entries));}catch{}}
 await browser.close();
}
