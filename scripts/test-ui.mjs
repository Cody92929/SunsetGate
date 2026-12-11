import { chromium } from '@playwright/test';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/lib/chromium/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
try{
const page=await browser.newPage({viewport:{width:1440,height:1100}});
const deployment=JSON.parse(fs.readFileSync('evidence/deployment.json','utf8'));
const permissionFile='evidence/permission-results.json';
const failed=fs.existsSync(permissionFile)?JSON.parse(fs.readFileSync(permissionFile,'utf8'))[0]:null;
if(failed)await page.addInitScript(({address,failed})=>localStorage.setItem('sunsetgate:'+address,JSON.stringify([{hash:failed.hash,label:'Controlled authorization failure (actual transaction)',state:'pending'}])),{address:deployment.contract,failed});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const rpcMethods=[];page.on('request',r=>{if(r.url().includes('studio.genlayer.com/api')){try{rpcMethods.push(JSON.parse(r.postData()).method)}catch{}}});
fs.mkdirSync('evidence/screenshots',{recursive:true});
await page.goto('http://127.0.0.1:3000');
await page.getByRole('heading',{name:'A safer way to sunset.'}).waitFor({timeout:60000});
await page.getByLabel('Policy revision').waitFor({timeout:60000});
assert.equal(await page.getByRole('button',{name:'Connect wallet',exact:true}).count(),1);
assert(!rpcMethods.includes('eth_requestAccounts'),'Public read must not request a wallet');
if(failed){await page.getByText('Failed · FINISHED_WITH_ERROR',{exact:true}).waitFor({timeout:30000});assert.equal(await page.locator('.transaction.failed').count(),1);}
// Inspect actual historical acceptance revision: latest A and B were finalized READY.
await page.getByLabel('Policy revision').selectOption('1');
await page.getByText('Ready for the next chapter.',{exact:true}).waitFor();
assert.equal(await page.locator('.sdk-list .badge.good').count(),2);
assert.equal(await page.locator('.historical-notice').count(),1);
await page.screenshot({path:'evidence/screenshots/desktop.png',fullPage:true});
await page.getByRole('button',{name:'View evidence',exact:true}).first().click();
await page.getByRole('heading',{name:'Release evidence',exact:true,level:4}).waitFor();
assert.equal(await page.locator('.source-row .badge.good').count(),4);
assert((await page.locator('a[href^="https://httpbingo.org/base64/"]').count())>=6);
await page.getByRole('button',{name:'Policy history',exact:true}).click();
await page.getByRole('heading',{name:'Policy v1',exact:true}).waitFor();
await page.getByRole('heading',{name:'Policy v2',exact:true}).waitFor();
await page.getByRole('button',{name:'Inspect revision',exact:true}).last().click();
await page.getByRole('button',{name:'Needs attention',exact:false}).click();
assert.equal(await page.locator('.sdk-card').count(),0);
await page.getByRole('button',{name:'All SDKs',exact:true}).click();
await page.getByRole('textbox',{name:'Search SDKs'}).fill('unmatched-sdk');
assert.equal(await page.locator('.sdk-card').count(),0);
await page.getByRole('textbox',{name:'Search SDKs'}).fill('');
await page.getByRole('button',{name:'Submit release',exact:true}).click();
await page.getByRole('dialog').waitFor();
assert.equal(await page.getByRole('button',{name:'Connect maintainer wallet'}).count(),1);
await page.getByRole('button',{name:'Close dialog'}).click();
await page.getByRole('button',{name:'Connect wallet',exact:true}).click();
await page.getByRole('alert').filter({hasText:'Install an Ethereum-compatible wallet'}).waitFor();
await page.getByRole('button',{name:'Dismiss wallet error'}).click();
for(const width of [390,360,320,768]){
 await page.setViewportSize({width,height:1000});
 assert(!(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)),`Horizontal overflow at ${width}px`);
 if(width===390){
  await page.screenshot({path:'evidence/screenshots/mobile.png',fullPage:true});
  await page.getByRole('button',{name:'Toggle navigation'}).click();
  await page.getByRole('button',{name:'Evidence ledger',exact:true}).click();
  await page.getByRole('heading',{name:'Release evidence',level:2}).waitFor();
  assert((await page.locator('.ledger .sdk-card').count())>=4);
  await page.getByRole('button',{name:'Toggle navigation'}).click();
  await page.getByRole('button',{name:'Migration gate',exact:true}).click();
 }
}
await page.getByRole('button',{name:'View current policy',exact:true}).click();
await page.getByText('Not quite sunset. Yet.',{exact:true}).waitFor();
assert.equal(await page.locator('.sdk-list .badge.good').count(),0,'New revision must have no inherited approval');
assert.deepEqual(errors,[]);
fs.writeFileSync('evidence/ui-results.json',JSON.stringify({passed:true,source:'Live StudioNet finalized contract reads; no RPC mocks',viewports:[1440,390,360,320,768],checks:['public viewing without wallet',...(failed?['actual finalized execution error displayed as failed']:[]),'historical revision 1 cleared with two actual READY verdicts','current revision 2 remains blocked','verified Git proof source links and citations','all actual historical release verdicts','policy history','filters and search','maintainer dialog','missing wallet feedback','no horizontal overflow','no page errors'],rpcMethods:[...new Set(rpcMethods)],observedAt:new Date().toISOString()},null,2));
console.log('Live-state UI verification passed at 5 viewport widths.');
}finally{await browser.close()}
