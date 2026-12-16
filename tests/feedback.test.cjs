const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const prefix=fs.readFileSync(path.join(__dirname,'frontend.test.cjs'),'utf8').split('const user =')[0];
const helper={require,__dirname,TextEncoder};vm.runInNewContext(prefix+'\nthis.dom=dom;this.Element=Element;',helper);
function setup(fetcher){const tree=helper.dom(),values=new Map();helper.Element.prototype.reset=function(){this.querySelectorAll('input').forEach(n=>n.value='');this.querySelectorAll('textarea').forEach(n=>n.value='');};const context={document:tree.document,crypto:require('node:crypto').webcrypto,fetch:fetcher,sessionStorage:{getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../feedback.js'),'utf8'),context);return {...tree,values,get:id=>tree.ids.get(id)};}
test('feedback carries the initial message into the full survey and preserves all fields after network failure',async()=>{
 let payload;const a=setup(async(_url,init)=>{payload=JSON.parse(init.body);throw Error('offline');});a.get('feedback-type').value='problem';a.get('feedback-details').value='نص عربي مكتوب مرة واحدة';await a.get('feedback-form').emit('submit');
 assert.equal(a.get('feedback-details').value,'نص عربي مكتوب مرة واحدة');assert.equal(a.get('feedback-survey-fields').hidden,false);assert.equal(a.get('feedback-steps').required,true);
 a.get('feedback-section').value='مساحة مشروعي';a.get('feedback-steps').value='افتح المشروع ثم اضغط حفظ';await a.get('feedback-form').emit('submit');
 assert.equal(payload.details,'نص عربي مكتوب مرة واحدة');assert.equal(a.get('feedback-details').value,payload.details);assert.match(a.get('feedback-status').textContent,/لم نتمكن من تأكيد/);assert.ok(a.values.size);
});
test('feedback only clears after a matching receipt, not an unrelated or ambiguous response',async()=>{
 let valid=false;const a=setup(async(_url,init)=>{const body=JSON.parse(init.body);return {ok:true,json:async()=>valid?{received:true,id:body.id}:{received:true,id:'wrong'}};});a.get('feedback-type').value='suggestion';a.get('feedback-details').value='A complete suggestion';await a.get('feedback-form').emit('submit');a.get('feedback-section').value='أخرى';await a.get('feedback-form').emit('submit');assert.equal(a.get('feedback-details').value,'A complete suggestion');
 valid=true;await a.get('feedback-form').emit('submit');assert.equal(a.get('feedback-details').value,'');assert.match(a.get('feedback-status').textContent,/وصل ردك بنجاح/);
});
