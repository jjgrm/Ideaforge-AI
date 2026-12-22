import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {protect,reportVault} from '../worker/vault.mjs';
const env={REPORT_KEY_V1:randomBytes(32).toString('hex')};
const content={code_snippet:'حالة اختبار خاصة'.repeat(5000),change_request:'test',results_text:'ملاحظات',results:{data:{correctedCode:'let x = 1;'}}};
test('recover Arabic report from serialized ciphertext and independent key copy',async()=>{
 const backup=structuredClone(env);
 const a=await protect('A','seal',content,env);
 const b=await protect('A','seal',content,env);
 assert.notEqual(a.iv,b.iv);
 assert.ok(!JSON.stringify(a).includes('خاصة'));
 assert.deepEqual(await protect('A','open',JSON.parse(JSON.stringify(a)),backup),content);
 await assert.rejects(protect('B','open',a,env));
 await assert.rejects(protect('A','open',a,{REPORT_KEY_V1:randomBytes(32).toString('hex')}));
 await assert.rejects(protect('A','open',{...a,data:a.data.slice(4)},env));
 await assert.rejects(protect('A','seal',content,{}));
});
test('vault binds to verified owner and returns no-store responses',async()=>{
 const send=(owner,operation,value)=>reportVault(new Request('https://site.invalid/api/report-vault',{method:'POST',headers:{origin:'https://site.invalid',authorization:'Bearer fixture','content-type':'application/json'},body:JSON.stringify({owner,operation,value})}),env,async()=>Response.json({id:'A'}));
 const response=await send('A','seal',content);
 assert.equal(response.headers.get('cache-control'),'no-store');
 const {value}=await response.json();
 assert.equal((await send('B','open',value)).status,403);
 assert.deepEqual((await (await send('A','open',value)).json()).value,content);
});
test('production readiness tests a fresh sample without stored fixtures',async()=>{
 const {recoveryReady}=await import('../worker/vault.mjs');
 assert.equal(await recoveryReady(env),true);
 assert.equal(await recoveryReady({}),false);
});
