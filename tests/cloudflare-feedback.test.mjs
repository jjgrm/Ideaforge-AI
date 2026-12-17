import {test} from 'node:test';
import assert from 'node:assert/strict';
import {AILimits} from '../worker/limits.mjs';
import {handleFeedback} from '../worker/feedback.mjs';
function environment(){const values=new Map();const storage={get:async k=>structuredClone(values.get(k)),put:async(k,v)=>values.set(k,structuredClone(v))};let chain=Promise.resolve();storage.transaction=fn=>{const p=chain.then(()=>fn(storage));chain=p.catch(()=>{});return p;};const instance=new AILimits({storage},{});return {values,env:{OPENAI_API_KEY:'fixture-only',SUPABASE_URL:'https://auth.fixture',SUPABASE_PUBLISHABLE_KEY:'public',AI_LIMITS:{idFromName:n=>n,get:()=>({fetch:(url,init)=>instance.fetch(new Request(url,init))})}}};}
const feedback=(overrides={})=>({id:'f76c02f7-1e5a-4290-a4b9-c08609a0b1f4',type:'problem',title:'Fixture issue',details:'Complete fixture details',section:'ط¸â€¦ط·آ³ط·آ§ط·آ­ط·آ© ط¸â€¦ط·آ´ط·آ±ط¸ث†ط·آ¹ط¸ظ¹',email:'',steps:'Open the workspace',website:'',...overrides});
const feedbackRequest=data=>new Request('https://site.fixture/api/feedback',{method:'POST',headers:{origin:'https://site.fixture','content-type':'application/json','CF-Connecting-IP':'192.0.2.3'},body:JSON.stringify(data)});
test('feedback acknowledges only confirmed Google receipt and exact retries are idempotent',async()=>{
 const {env}=environment();let calls=0;const fetcher=async(url,init)=>{calls++;assert.ok(url.startsWith('https://docs.google.com/forms/d/e/'));const form=new URLSearchParams(init.body);assert.equal(form.get('entry.1120111156'),'Complete fixture details');return new Response('<div class="vHW8K">Your response has been recorded.</div>');};
 const first=await handleFeedback(feedbackRequest(feedback()),env,fetcher);assert.equal(first.status,200);assert.equal((await first.json()).received,true);
 assert.equal((await handleFeedback(feedbackRequest(feedback()),env,fetcher)).status,200);assert.equal(calls,1);
 assert.equal((await handleFeedback(feedbackRequest(feedback({details:'Changed text for same receipt'})),env,fetcher)).status,429);assert.equal(calls,1);
});
test('Google errors, login pages and ambiguous 200 responses never report success',async()=>{
 for(const response of [new Response('Login required'),new Response('Error',{status:500}),new Response('captcha'),new Response('<input value="Your response has been recorded.">')]){
  const {env}=environment();const result=await handleFeedback(feedbackRequest(feedback()),env,async()=>response);assert.equal(result.status,503);assert.equal((await result.json()).received,undefined);
 }
});
test('feedback rejects spam, invalid email, oversized text and cross-origin writes before Google',async()=>{
 const {env}=environment();let calls=0;const fetcher=async()=>{calls++;return new Response('Your response has been recorded.');};
 for(const patch of [{website:'spam'},{email:'not-email'},{details:'x'.repeat(6001)}])assert.equal((await handleFeedback(feedbackRequest(feedback(patch)),env,fetcher)).status,400);
 const request=feedbackRequest(feedback());request.headers.set('origin','https://evil.fixture');assert.equal((await handleFeedback(request,env,fetcher)).status,403);assert.equal(calls,0);
});

test('message-only problem supplies required Google fields without asking the visitor',async()=>{
 const {env}=environment();const response=await handleFeedback(feedbackRequest(feedback({title:'',section:'',steps:'',email:''})),env,async(_url,init)=>{const body=new URLSearchParams(init.body);assert.equal(body.get('entry.668366734'),'Complete fixture details');assert.equal(body.get('entry.597855250'),'أخرى');assert.equal(body.get('entry.752290685'),'');return new Response('<div class="vHW8K">Your response has been recorded.</div>');});assert.equal(response.status,200);
});

test('spreadsheet formula prefixes remain escaped after leading whitespace',async()=>{
 const {env}=environment();let forwarded;await handleFeedback(feedbackRequest(feedback({details:'  =IMPORTXML("https://example.invalid", "//a")'})),env,async(_url,init)=>{forwarded=new URLSearchParams(init.body).get('entry.1120111156');return new Response('<div class="vHW8K">Your response has been recorded.</div>');});assert.ok(forwarded.startsWith("'  ="));
});
