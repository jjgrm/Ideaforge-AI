import {test} from 'node:test';
import assert from 'node:assert/strict';
import {AILimits} from '../worker/limits.mjs';
import {handleAI} from '../worker/openai.mjs';
import {handleFeedback} from '../worker/feedback.mjs';
function environment(){const values=new Map();const storage={get:async k=>structuredClone(values.get(k)),put:async(k,v)=>values.set(k,structuredClone(v))};let chain=Promise.resolve();storage.transaction=fn=>{const p=chain.then(()=>fn(storage));chain=p.catch(()=>{});return p;};const instance=new AILimits({storage},{});return {values,env:{OPENAI_API_KEY:'fixture-only',SUPABASE_URL:'https://auth.fixture',SUPABASE_PUBLISHABLE_KEY:'public',AI_LIMITS:{idFromName:n=>n,get:()=>({fetch:(url,init)=>instance.fetch(new Request(url,init))})}}};}
const aiRequest=(ip='192.0.2.1')=>new Request('https://site.fixture/api/ai',{method:'POST',headers:{origin:'https://site.fixture','content-type':'application/json','CF-Connecting-IP':ip},body:JSON.stringify({kind:'ideas',payload:{specialty:'programming',subspecialty:'061301',skills:'HTML'}})});
const idea={title:'A distinct fixture idea',description:'Details',reason:'Fits',stack:['HTML'],firstSteps:['Begin']};
const provider=()=>Response.json({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify({ideas:[idea]})}]}]});
test('guest AI uses server-derived budget and private guest history without any Supabase access',async()=>{
 const {env,values}=environment(),calls=[];const fetcher=async(url,init)=>{calls.push({url,init});assert.equal(url,'https://api.openai.com/v1/responses');return provider();};
 const response=await handleAI(aiRequest(),env,fetcher);assert.equal(response.status,200);assert.equal((await response.json()).data.ideas.length,1);assert.equal(calls.length,1);
 assert.equal(JSON.parse(calls[0].init.body).store,false);assert.ok([...values.keys()].some(k=>k.startsWith('history:guest:')));
 const second=await handleAI(aiRequest(),env,fetcher);assert.equal(second.status,409);assert.equal(calls.length,3);
 assert.equal((await handleAI(aiRequest('192.0.2.2'),env,fetcher)).status,200);
 assert.equal((await handleAI(aiRequest(),env,fetcher)).status,409);
 assert.equal((await handleAI(aiRequest(),env,fetcher)).status,429);
});
const feedback=(overrides={})=>({id:'f76c02f7-1e5a-4290-a4b9-c08609a0b1f4',type:'problem',title:'Fixture issue',details:'Complete fixture details',section:'مساحة مشروعي',email:'',steps:'Open the workspace',website:'',...overrides});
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
test('feedback rejects spam, missing problem steps, invalid email, oversized text and cross-origin writes before Google',async()=>{
 const {env}=environment();let calls=0;const fetcher=async()=>{calls++;return new Response('Your response has been recorded.');};
 for(const patch of [{website:'spam'},{steps:''},{email:'not-email'},{details:'x'.repeat(6001)},{title:''}])assert.equal((await handleFeedback(feedbackRequest(feedback(patch)),env,fetcher)).status,400);
 const request=feedbackRequest(feedback());request.headers.set('origin','https://evil.fixture');assert.equal((await handleFeedback(request,env,fetcher)).status,403);assert.equal(calls,0);
});
