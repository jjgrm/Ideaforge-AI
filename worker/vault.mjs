import {json} from './openai.mjs';
const utf8 = new TextEncoder();
function encode(bytes) {
  let text = '';
  for(let i=0;i<bytes.length;i+=16384) text+=String.fromCharCode(...bytes.subarray(i,i+16384));
  return btoa(text);
}
const decode = text => Uint8Array.from(atob(text), c=>c.charCodeAt(0));
export async function protect(owner, operation, value, env) {
  if(operation==='batch'){
    if(!Array.isArray(value)||value.length<1||value.length>8||
       value.some(item=>!['seal','open'].includes(item?.operation)||item.value==null))throw Error('bad batch');
    const keys=new Map(), results=[];
    for(const item of value) results.push(await transform(owner,item.operation,item.value,env,keys));
    return results;
  }
  return transform(owner,operation,value,env,new Map());
}
async function transform(owner,operation,value,env,keys){
  const version=operation==='seal'?2:value.v;
  const kid=version===1?1:operation==='seal'?Number(env.ACTIVE_KEY_VERSION??1):value.kid;
  if(![1,2].includes(version)||!owner||!Number.isSafeInteger(kid)||kid<1||kid>999)throw Error('invalid context');
  const keyId=version+':'+kid;
  let key=keys.get(keyId);
  if(!key){
  const secret=env['REPORT_KEY_V'+kid];
  if(typeof secret!=='string'||!/^[0-9a-f]{64}$/i.test(secret))throw Error('key unavailable');
  const raw=Uint8Array.from(secret.match(/../g),s=>parseInt(s,16));
  key=version===1?await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']):
    await crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:utf8.encode('forgeidea/workspace/v2/'+kid),info:utf8.encode(owner)},
      await crypto.subtle.importKey('raw',raw,'HKDF',false,['deriveKey']),
      {name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  raw.fill(0);
  keys.set(keyId,key);
  }
  const iv=operation==='seal'?crypto.getRandomValues(new Uint8Array(12)):decode(value.iv);
  if(iv.length!==12) throw Error('bad nonce');
  const params={name:'AES-GCM',iv,additionalData:utf8.encode(JSON.stringify(['forgeidea','code_reports',version,owner])),tagLength:128};
  if(operation==='seal'){
    const bytes=utf8.encode(JSON.stringify(value));
    if(bytes.length>2150000) throw Error('size');
    const ciphertext=await crypto.subtle.encrypt(params,key,bytes);
    return {v:version,kid,iv:encode(iv),data:encode(new Uint8Array(ciphertext))};
  }
  if(operation!=='open')throw Error('unsupported');
  const plain=await crypto.subtle.decrypt(params,key,decode(value.data));
  return JSON.parse(new TextDecoder().decode(plain));
}
export async function recoveryReady(env){
  try{
    const sample=crypto.randomUUID();
    const box=await protect('self-test','seal',sample,env);
    return await protect('self-test','open',box,env)===sample;
  } catch{return false;}
}
export async function reportVault(req,env,fetcher=fetch){
  if(req.method!=='POST'||req.headers.get('origin')!==new URL(req.url).origin||req.headers.get('content-type')?.split(';')[0]!=='application/json')return json({error:'denied'},403);
  const authorization=req.headers.get('authorization');
  if(!authorization?.startsWith('Bearer '))return json({error:'login'},401);
  try{
    const auth=await fetcher(env.SUPABASE_URL+'/auth/v1/user',{headers:{authorization,apikey:env.SUPABASE_PUBLISHABLE_KEY},signal:AbortSignal.timeout(10000)});
    if(!auth.ok)return json({error:'login'},401);
    const {id,factors}=await auth.json();
    if(factors?.some(f=>f.status==='verified')){
      const assurance=await fetcher(env.SUPABASE_URL+'/rest/v1/rpc/if_session_ready',{method:'POST',headers:{authorization,apikey:env.SUPABASE_PUBLISHABLE_KEY,'content-type':'application/json'},body:'{}',signal:AbortSignal.timeout(8000)});
      if(!assurance.ok||await assurance.json()!==true)return json({error:'verification_required'},403);
    }
    if(!id||typeof id!=='string')return json({error:'login'},401);
    const reader=req.body.getReader(),decoder=new TextDecoder();
    let bytes=0,raw='';
    for(;;){
      const {value,done}=await reader.read();
      if(done)break;
      bytes+=value.length;
      if(bytes>3100000){await reader.cancel();return json({error:'size'},413);}
      raw+=decoder.decode(value,{stream:true});
    }
    const body=JSON.parse(raw+decoder.decode());
    if(body.owner!==id||!['seal','open','batch'].includes(body.operation))return json({error:'context'},403);
    return json({value:await protect(id,body.operation,body.value,env)});
  }catch(e){console.error('vault_operation_failed');return json({error:e.message==='size'?'size':'vault_unavailable'},e.message==='size'?413:503);}
}
