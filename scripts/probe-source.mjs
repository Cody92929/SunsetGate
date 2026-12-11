import fs from 'node:fs';
import {clientFor,localAccount,networkCheck,finalized,json} from './chain.mjs';
await networkCheck();const c=clientFor(localAccount());
const code=`# { "Depends": "py-genlayer:1jb45aa8ynh2a9c9xn3b7qqh8sm5q93hwfp7jqmwsfhh8jpz09h6" }
from genlayer import *
class SourceProbe(gl.Contract):
    result: str
    def __init__(self): self.result = ''
    @gl.public.write
    def probe(self, url: str):
        if not (url.startswith('https://httpbingo.org/base64/') or url.startswith('https://httpbin.org/base64/')): raise gl.vm.UserError('Fixture host only')
        def run():
            try:
                r = gl.nondet.web.get(url)
                return str(r.status_code) + ':' + r.body.decode('utf-8')[:300]
            except Exception as e:
                return type(e).__name__ + ':' + str(e)[:1000]
        self.result = gl.eq_principle.strict_eq(run)
    @gl.public.view
    def get_result(self) -> str: return self.result
`;
const q=await c.estimateTransactionFees();const h=await c.deployContract({code,args:[],fees:{distribution:q.distribution,feeValue:q.feeValue}});const tx=await finalized(c,h,'Deploy public-source transport diagnostic');
for(const host of ['httpbingo.org','httpbin.org']){
 const url='https://'+host+'/base64/aGVsbG8=';
 const call={address:tx.recipient,functionName:'probe',args:[url]};
 const result=await c.simulateWriteContract({...call,includeReceipt:true,fees:{distribution:q.distribution,feeValue:q.feeValue}});
 console.log(host,json(result).slice(0,6500));fs.writeFileSync(`evidence/source-probe-${host}.json`,json(result));
}
