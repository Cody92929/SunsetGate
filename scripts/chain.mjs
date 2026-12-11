import { createClient, createAccount, generatePrivateKey, isSuccessful } from 'genlayer-js';
import { studionet } from 'genlayer-js/chains';
import { TransactionHashVariant } from 'genlayer-js/types';
import { http } from 'viem';
import fs from 'node:fs';
export const RPC = 'https://studio.genlayer.com/api';
export const json = x => JSON.stringify(x, (_, v) => typeof v === 'bigint' ? v.toString() : v, 2);
export async function rpc(method, params = []) {
  const r = await fetch(RPC, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({jsonrpc:'2.0', id:1, method, params}), signal: AbortSignal.timeout(45000) });
  if (!r.ok) throw new Error(`StudioNet HTTP ${r.status}`);
  const b = await r.json(); if (b.error) throw new Error(json(b.error)); return b.result;
}
export async function networkCheck() {
  const id = await rpc('eth_chainId');
  if (Number(id) !== 61999) throw new Error(`Refusing non-StudioNet chain ${id}`);
  const fees = await rpc('sim_getFeeConfig');
  if (!fees || typeof fees !== 'object') throw new Error('Unknown Studio protocol');
  return {chainId:Number(id), feesEnabled:fees.enabled};
}
export function clientFor(account) { return createClient({chain:studionet, ...(account ? {account}:{}), endpoint:RPC, transport:http(RPC, {timeout:45000})}); }
export function localAccount(name='provider') {
  fs.mkdirSync('.local', {recursive:true, mode:0o700});
  const path = `.local/${name}.key`;
  let key = name === 'provider' ? process.env.SUNSETGATE_PRIVATE_KEY : undefined;
  if (!key) {
    if (!fs.existsSync(path)) fs.writeFileSync(path, generatePrivateKey(), {mode:0o600});
    key = fs.readFileSync(path,'utf8').trim();
  }
  return createAccount(key);
}
export function record(row) {
  fs.mkdirSync('evidence', {recursive:true});
  fs.appendFileSync('evidence/transactions.jsonl', json(row).replaceAll('\n','')+'\n');
}
export async function finalized(client, hash, label) {
  record({label, hash, state:'SUBMITTED', observedAt:new Date().toISOString()});
  console.log(`${label}: submitted ${hash}`);
  const tx = await client.waitForFinalization({hash, interval:4000, retries:90});
  fs.writeFileSync(`evidence/${hash}.json`,json(tx));
  record({label, hash, state:tx.status_name ?? tx.statusName, execution:tx.txExecutionResultName});
  if (!isSuccessful(tx) || tx.lifecycle?.state !== 'finalized') throw new Error(`Unsuccessful ${hash}: ${tx.status_name ?? tx.statusName}/${tx.txExecutionResultName}/${JSON.stringify(tx.lifecycle)}`);
  console.log(`${label}: finalized successfully`); return tx;
}
export async function write(client,address,functionName,args,label=functionName) {
  // Development harness: the estimate simulates the concrete call, never a fabricated fee profile.
  const call = {address,functionName,args};
  const quote = await client.estimateTransactionFeesForWrite(call);
  const hash = await client.writeContract({...call,fees:{distribution:quote.distribution,feeValue:quote.feeValue}});
  return finalized(client,hash,label);
}
export async function readState(client,address) {
  return JSON.parse(await client.readContract({address,functionName:'get_state',args:[],transactionHashVariant:TransactionHashVariant.LATEST_FINAL}));
}
