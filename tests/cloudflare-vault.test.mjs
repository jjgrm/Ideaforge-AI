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

test('per-account encryption keeps both key generations readable and fails safely without a key',async()=>{
 const old=await protect('A','seal',content,env);
 const rotated={...env,ACTIVE_KEY_VERSION:2,REPORT_KEY_V2:randomBytes(32).toString('hex')};
 const next=await protect('A','seal',content,rotated);
 assert.equal(next.kid,2);
 assert.deepEqual(await protect('A','open',old,rotated),content);
 assert.deepEqual(await protect('A','open',next,rotated),content);
 await assert.rejects(protect('B','open',next,rotated));
 await assert.rejects(protect('A','open',next,env));
 await assert.rejects(protect('A','seal',content,{...env,ACTIVE_KEY_VERSION:2}));
});

test('batch uses a single identity check with independent nonces and owner isolation',async()=>{
 let identities=0;
 const send=(value,owner='A')=>reportVault(new Request('https://site.invalid/api/report-vault',{method:'POST',headers:{origin:'https://site.invalid',authorization:'Bearer fixture','content-type':'application/json'},body:JSON.stringify({owner,operation:'batch',value})}),env,async()=>{identities++;return Response.json({id:'A'});});
 const entries=Array.from({length:6},(_,i)=>({operation:'seal',value:{i}}));
 const boxes=(await (await send(entries)).json()).value;
 assert.equal(identities,1);
 assert.equal(new Set(boxes.map(b=>b.iv)).size,6);
 const opens=boxes.map(value=>({operation:'open',value}));
 assert.deepEqual((await (await send(opens)).json()).value,entries.map(e=>e.value));
 assert.equal((await send(opens,'B')).status,403);
 await assert.rejects(protect('B','batch',opens,env));
 await assert.rejects(protect('A','batch',entries.concat(entries),env));
});
