import {json} from './openai.mjs';
export const formId='1FAIpQLSfnmnaeSID3rMxx6Y76Gfyoa1Dkj6lTMryJDvTAngr9cziZPg';
export const entries={type:'164273543',title:'668366734',details:'1120111156',section:'597855250',email:'1769103291',steps:'752290685',id:'734186785'};
export async function handleFeedback(request,env,fetcher=fetch){
    if(request.method!=='POST')return json({error:'method_not_allowed'},405);
    if(request.headers.get('origin')!==new URL(request.url).origin)return json({error:'origin_denied'},403);
    if(!request.headers.get('content-type')?.startsWith('application/json'))return json({error:'invalid_input'},415);
    const reader=request.body?.getReader();if(!reader)return json({error:'invalid_input'},400);
    let raw='',bytes=0;const decoder=new TextDecoder();
    try{while(true){const part=await reader.read();if(part.done)break;bytes+=part.value.byteLength;if(bytes>18000){await reader.cancel();return json({error:'input_too_large'},413);}raw+=decoder.decode(part.value,{stream:true});}raw+=decoder.decode();}finally{reader.releaseLock();}
    let input;try{input=JSON.parse(raw);}catch{return json({error:'invalid_input'},400);}
    const valid=typeof input==='object'&&input&&!Array.isArray(input)&&['suggestion','problem'].includes(input.type)&&/^[a-f0-9-]{36}$/.test(input.id)&&
        ['title','details','section','email','steps','website'].every(k=>typeof input[k]==='string')&&(input.type==='problem'||input.title.trim().length>=3)&&input.title.length<=120&&input.details.trim().length>=5&&input.details.length<=6000&&(input.type==='problem'||input.section.length>0)&&input.section.length<=80&&input.email.length<=254&&(!input.email||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email))&&input.steps.length<=3000&&!input.website;
    if(!valid)return json({error:'invalid_input'},400);
    if(!env.AI_LIMITS)return json({error:'not_configured'},503);
    const limiter=env.AI_LIMITS.get(env.AI_LIMITS.idFromName('feedback'));
    const digest=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),b=>b.toString(16).padStart(2,'0')).join('');
    const hash=await digest(JSON.stringify(input));
    const gate=await limiter.fetch('https://limits.internal/feedback',{method:'POST',body:JSON.stringify({id:input.id,hash,ip:await digest((env.OPENAI_API_KEY||'feedback')+':'+(request.headers.get('CF-Connecting-IP')||'local'))})});
    const admission=await gate.json();if(admission.received)return json({received:true,id:input.id});if(!gate.ok)return json({error:'rate_limited'},429);
    const responseFields=input.type==='problem'?{...input,title:input.details.trim().slice(0,90),section:'أخرى',email:'',steps:''}:input;
    const body=new URLSearchParams({fvv:'1',pageHistory:'0'});
    for(const [key,id] of Object.entries(entries)){
        const value=key==='type'?(input.type==='problem'?'الإبلاغ عن مشكلة':'اقتراح'):responseFields[key];
        body.set('entry.'+id,/^[\s\u0000-\u001f]*[=+\-@]/.test(value)?"'"+value:value);
    }
    try{
        const response=await fetcher(`https://docs.google.com/forms/d/e/${formId}/formResponse?hl=en`,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:body.toString(),signal:AbortSignal.timeout(20000),redirect:'follow'});
        const html=await response.text();if(!response.ok||!/<div class="vHW8K">Your response has been recorded\.<\/div>/.test(html))throw Error('unconfirmed');
        await limiter.fetch('https://limits.internal/feedback-received',{method:'POST',body:JSON.stringify({id:input.id,hash})});
        return json({received:true,id:input.id});
    }catch{return json({error:'delivery_unconfirmed'},503);}
}
