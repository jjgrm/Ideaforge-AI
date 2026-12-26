(()=>{
'use strict';
const $=id=>document.getElementById(id),api=window.IdeaForgeAI;if(!api)return;
const node=(tag,value)=>{const n=document.createElement(tag);n.textContent=String(value??'');if(tag==='pre')n.dir='auto';return n;};
const list=(host,values)=>{const ul=document.createElement('ul');(Array.isArray(values)?values:[]).forEach(v=>ul.append(node('li',v)));host.append(ul);};
const status=(id,value)=>{$(id).textContent=value;};
const examples=Array.from(document.querySelectorAll('.idea-card'),card=>({
 title:card.querySelector('h3').textContent.trim(),
 description:card.querySelectorAll('p')[1].textContent.trim()
}));
let ideasRun=0,review=null,reviewSaved=false,plan=null,planProject=null,reviewInput='',reviewRequest='',planChange=0,reviewRun=0,reviewKey=null,reviewProjectId=null,reviewReportId=null;
function typeIdea(card,idea,run){
 const ps=card.querySelectorAll('p'),choose=card.querySelector('.choose-idea');
 const fields=[[card.querySelector('h3'),idea.title],[ps[1],idea.description],[ps[2],idea.reason||''],[ps[3],'الأدوات والمعارف: '+(idea.stack||[]).join('، ')]];
 const parts=fields.map(([node,text])=>[node,Array.from(text)]);
 const total=parts.reduce((n,[,chars])=>n+chars.length,0);
 const instant=!window.requestAnimationFrame||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 let start;
 function draw(now){
   if(run!==ideasRun)return;
   start??=now;
   let remaining=instant?total:Math.floor((now-start)*Math.max(.065,total/3000))+1;
   const done=remaining>=total;
   for(const [node,chars] of parts){
     node.textContent=chars.slice(0,Math.max(0,remaining)).join('');
     remaining-=chars.length;
   }
   if(choose)choose.hidden=!done;
   card.setAttribute('aria-busy',String(!done));
   if(!done)window.requestAnimationFrame(draw);
 }
 draw(instant?0:performance.now());
}
window.IdeaForgeResetAI=()=>{ideasRun++;reviewRun++;$('cancel-review').hidden=true;$('review-progress').hidden=true;review=null;reviewSaved=false;$('finish-development').hidden=true;plan=null;planProject=null;reviewInput='';reviewRequest='';$('ai-plan-output').replaceChildren();$('ai-plan-pdf').hidden=true;$('idea-results').hidden=true;status('ai-ideas-status','');status('ai-plan-status','');};
const specialty=()=>$('specialty')?.value||'programming';
const subSpecialty=()=>$('subspecialty')?.value||'';
const classification=()=>({specialty:specialty(),subspecialty:subSpecialty()});
const reviewSpecialty=()=>specialty();
const duration=()=>({count:Number($('time').value),unit:$('time-unit')?.value||'weeks'});
$('idea-results').hidden=true;
$('idea-form').addEventListener('submit',async event=>{event.preventDefault();event.stopImmediatePropagation();const button=$('idea-form').querySelector('button[type=submit]');button.disabled=true;status('ai-ideas-status','جارٍ إنشاء فكرة تناسبك…');$('idea-results').hidden=true;
try{const currentRun=++ideasRun;const timing=duration();if(!Number.isInteger(timing.count)||timing.count<1||timing.count>120)throw new Error('اكتب مدة صحيحة بين 1 و120.');if(globalThis.IdeaForgeSpecialties&&!globalThis.IdeaForgeSpecialties.valid(specialty(),subSpecialty()))throw new Error('اختر التخصص الأساسي والفرعي.');const preference={...classification(),skills:$('skills').value,goal:$('goal').value,duration:timing,specialty:specialty()};let data;
const wait=setTimeout(()=>{if(currentRun===ideasRun)status('ai-ideas-status','ما زال المساعد يجهّز فكرتك… تقدر تتصفح الموقع أثناء الانتظار.');},3500);
try{data=await api.request('ideas',preference);}
catch(error){
 if(currentRun===ideasRun&&['provider_key_rejected','provider_busy','provider_failed','provider_billing_required','timeout','ai_not_configured'].includes(error.code)){
   document.querySelectorAll('.idea-card').forEach((card,i)=>{
     card.hidden=false;
     card.dataset.aiGenerated='example';
     Object.assign(card.dataset,{specialty:preference.specialty,subspecialty:preference.subspecialty,goal:preference.goal,skills:preference.skills,duration:String(timing.count),unit:timing.unit});
     card.querySelector('h3').textContent=examples[i].title;
     const lines=card.querySelectorAll('p');
     lines[0].textContent='مثال جاهز';lines[1].textContent=examples[i].description;
     lines[2].textContent=lines[3].textContent='';
     card.querySelector('.choose-idea').hidden=false;
     card.setAttribute('aria-busy','false');
   });
   $('idea-results').hidden=false;
   status('ai-ideas-status',error.message+' تقدر تبدأ بأحد هذه الأمثلة الجاهزة غير المخصّصة.');
   return;
 }
 throw error;
}finally{clearTimeout(wait);}if(currentRun!==ideasRun)return;if(!Array.isArray(data.ideas)||data.ideas.length!==1)throw new Error('لم تصل فكرة واحدة مكتملة. حاول مرة أخرى.');document.querySelectorAll('.idea-card').forEach((card,i)=>{const idea=data.ideas[i];card.hidden=!idea;if(!idea)return;card.dataset.aiGenerated="true";card.dataset.specialty=preference.specialty;card.dataset.subspecialty=preference.subspecialty;card.dataset.goal=preference.goal;card.dataset.duration=String(timing.count);card.dataset.unit=timing.unit;card.dataset.skills=preference.skills;card.querySelectorAll('p')[0].textContent='فكرة '+(i+1);typeIdea(card,idea,currentRun);});$('idea-results').hidden=false;status('ai-ideas-status','اختر هذه الفكرة لبدء المشروع، ثم أنشئ خطة تنفيذها من مساحة المشروع.');}catch(e){status('ai-ideas-status',e.message);}finally{button.disabled=false;}},true);
async function autosaveReview(){if(!review||reviewSaved)return;reviewReportId=await api.saveDevelopment(review,$('code-results').textContent,reviewInput,reviewRequest,reviewKey,reviewProjectId);reviewSaved=true;$('save-report').hidden=true;$('finish-development').hidden=true;$('code-results').hidden=true;status('report-save-status','حُفظ التقرير تلقائيًا في مساحة مشروعي. أكمل مراجعته هناك.');}
window.IdeaForgeDevelopmentFinished=id=>{if(id!==reviewReportId)return;review=null;reviewSaved=false;reviewReportId=null;$('code-snippet').value='';$('code-request').value='';$('code-results').replaceChildren();$('code-results').hidden=true;};
$('analyze-code').addEventListener('click',async event=>{event.preventDefault();event.stopImmediatePropagation();const code=$('code-snippet').value,request=$('code-request').value,domain=reviewSpecialty();if(!code.trim()||new TextEncoder().encode(code).length>1048576){status('report-save-status','أدخل محتوى المشروع حتى واحد ميجابايت؛ لن نقتطع الملف.');return;}const button=$('analyze-code'),run=++reviewRun;reviewKey=crypto.randomUUID();reviewProjectId=api.project()?.id??null;button.disabled=true;$('cancel-review').hidden=false;$('review-progress').hidden=false;$('code-results').replaceChildren();$('code-results').hidden=false;$('save-report').hidden=true;$('finish-development').hidden=true;status('report-save-status','جارٍ مراجعة المشروع وتحديد فرص تطويره…');
try{const d=await window.IdeaForgeReviewChunks.run(code,request,domain,(kind,payload)=>api.request(kind,{...payload,subspecialty:subSpecialty()}),()=>run===reviewRun&&code===$('code-snippet').value&&request===$('code-request').value&&domain===reviewSpecialty(),(done,total,seconds)=>{$('review-progress').max=total;$('review-progress').value=done;status('report-save-status',seconds?'انتظار حد الخدمة: '+seconds+' ثانية، اكتمل '+done+' من '+total:'مراجعة الأجزاء: '+done+' من '+total);});if(run!==reviewRun||code!==$('code-snippet').value||request!==$('code-request').value||domain!==reviewSpecialty())return;review=d;reviewSaved=false;reviewInput=code;reviewRequest=request;const host=$('code-results');host.append(node('h3','تقرير التطوير'),node('p',d.summary));list(host,d.issues);host.append(node('h3',reviewSpecialty()==='programming'?'الكود المقترح':'التطوير المقترح'),node('pre',d.correctedCode),node('h3','اختبارات تُجريها أنت'));list(host,d.tests);host.append(node('p',d.limitations||'هذه مراجعة تعليمية بالذكاء الاصطناعي؛ لم تُنفّذ أو تُعتمد نتائجها عمليًا.'));const download=node('button','تنزيل التطوير المقترح');download.type='button';download.onclick=()=>{const url=URL.createObjectURL(new Blob([d.correctedCode],{type:'text/plain;charset=utf-8'})),a=node('a','');a.href=url;a.download='project-development.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};host.append(download);try{await autosaveReview();}catch(error){$('save-report').textContent='إعادة محاولة الحفظ التلقائي';$('save-report').hidden=false;status('report-save-status','النتيجة جاهزة، لكن الحفظ التلقائي تعذّر: '+error.message);}}catch(e){if(run===reviewRun)status('report-save-status',e.message);}finally{button.disabled=false;$('cancel-review').hidden=true;$('review-progress').hidden=true;}},true);
$('save-report').addEventListener('click',async event=>{event.preventDefault();event.stopImmediatePropagation();if(!review||reviewInput!==$('code-snippet').value||reviewRequest!==$('code-request').value)return;const button=$('save-report');button.disabled=true;try{await autosaveReview();}catch(error){status('report-save-status','تعذّر الحفظ التلقائي: '+error.message);}finally{button.disabled=false;}},true);
function renderPlan(d){api.setPlan?.(d,planProject);$('ai-plan-create').hidden=true;const host=$('ai-plan-output');host.replaceChildren();host.append(node('h3',d.title),node('p',d.summary),node('h4','الأدوات وتجهيز المشروع'));for(const tool of d.tools||[]){host.append(node('h4',tool.name),node('p',tool.setup));try{const url=new URL(tool.url);if(url.protocol==='https:'&&['www.who.int','who.int','www.cdc.gov','cdc.gov','www.nih.gov','nih.gov','pubmed.ncbi.nlm.nih.gov','www.mathworks.com','mathworks.com','www.autodesk.com','code.visualstudio.com','nodejs.org','python.org','www.python.org','git-scm.com','developer.mozilla.org','flutter.dev','docs.flutter.dev','developer.android.com','dotnet.microsoft.com','github.com','docs.github.com','www.mysql.com','www.postgresql.org','www.sqlite.org'].includes(url.hostname)){const a=node('a','الموقع الرسمي المقترح');a.href=url.href;a.target='_blank';a.rel='noopener noreferrer';host.append(a);}}catch{}}host.append(node('h4','المعارف والتقنيات'));list(host,d.languages);host.append(node('h4','تنظيم الملفات'));list(host,d.files);(d.phases||[]).forEach((phase,i)=>{host.append(node('h3',(i+1)+'. '+phase.title));list(host,phase.steps);host.append(node('p','الناتج: '+phase.deliverable),node('p','كيف تختبر: '+phase.test));});host.append(node('h4','قبل النشر'));list(host,d.launchChecklist);host.append(node('h4','ماذا تتعلم بعد ذلك؟'));list(host,d.nextLearning);$('ai-plan-pdf').hidden=false;}
$('ai-plan-create').onclick=async()=>{const project=api.project();if(!project){status('ai-plan-status','اختر مشروعًا أولًا.');return;}const button=$('ai-plan-create');button.disabled=true;status('ai-plan-status','جارٍ بناء خطة تفصيلية…');try{const d=await api.request('plan',{project:{title:project.title,description:project.description},specialty:project.specialty||specialty(),subspecialty:project.subspecialty||undefined,duration:{count:project.duration_count||duration().count,unit:project.duration_unit||duration().unit},skills:project.skills||$('skills').value});if(api.project()?.id!==project.id)return;plan=d;planProject=project.id;renderPlan(d);try{await api.save('gemini_plan',d,$('ai-plan-output').textContent);status('ai-plan-status','تم حفظ الخطة. حفظ PDF يفتح نافذة الطباعة؛ اختر حفظ بتنسيق PDF.');}catch(e){status('ai-plan-status','الخطة جاهزة لكن لم تحفظ: '+e.message);}}catch(e){status('ai-plan-status',e.message);}finally{button.disabled=false;}};
$('ai-plan-restore').onclick=()=>{const project=api.project(),saved=api.plans().find(r=>r.project_id===project?.id);if(!saved?.results?.data){status('ai-plan-status','لا توجد خطة محفوظة لهذا المشروع ضمن التقارير المحملة.');return;}plan=saved.results.data;planProject=project.id;renderPlan(plan);status('ai-plan-status','الخطة المحفوظة.');};
$('ai-plan-pdf').onclick=()=>{if(!plan||api.project()?.id!==planProject){status('ai-plan-status','اعرض خطة المشروع الحالي أولًا.');return;}const w=window.open('','_blank');if(!w){status('ai-plan-status','اسمح بفتح نافذة حفظ PDF.');return;}const doc=w.document;doc.documentElement.lang='ar';doc.documentElement.dir='rtl';doc.title=plan.title;const style=doc.createElement('style');style.textContent='body{font:14px/1.9 Arial,sans-serif;max-width:800px;margin:35px auto;padding:20px;color:#241c15}h3,h4{break-after:avoid;color:#a65c09}li{margin-bottom:7px}pre{white-space:pre-wrap}a{color:#574020}@page{size:A4;margin:18mm}@media print{button{display:none}}';doc.head.append(style);const printable=$('ai-plan-output').cloneNode(true);printable.hidden=false;doc.body.append(node('h1','forgeidea AI — خطة تنفيذ المشروع'),printable);const button=node('button','حفظ PDF / طباعة');button.onclick=()=>w.print();doc.body.prepend(button);w.focus();w.print();};

$('cancel-review').onclick=()=>{reviewRun++;status('report-save-status','أُوقفت المراجعة. يمكنك البدء من جديد بعد اكتمال الطلب الجاري.');$('cancel-review').hidden=true;};
['specialty','subspecialty'].forEach(id=>$(id)?.addEventListener('change',()=>{ideasRun++;reviewRun++;review=null;reviewSaved=false;$('code-results').replaceChildren();$('code-results').hidden=true;$('save-report').hidden=true;$('finish-development').hidden=true;}));
window.IdeaForgeProjectChanged=async()=>{const change=++planChange,project=api.project();plan=null;planProject=null;$('ai-plan-output').replaceChildren();$('ai-plan-pdf').hidden=true;$('ai-plan-create').hidden=true;status('ai-plan-status','');if(!project)return;try{const data=api.loadPlan?await api.loadPlan(project.id):api.plans().find(r=>r.project_id===project.id)?.results?.data;if(change!==planChange||api.project()?.id!==project.id)return;if(data){plan=data;planProject=project.id;renderPlan(data);}else{$('ai-plan-create').hidden=!!project.archived;status('ai-plan-status',project.archived?'مشروع محفوظ.':'اضغط تجهيز خطوات المشروع لعرض مراحله التفصيلية.');}}catch(e){if(change===planChange){$('ai-plan-create').hidden=false;status('ai-plan-status',e.message);}}};
window.IdeaForgeEnsurePlan=()=>{if(!plan&&api.project()&&!api.project().archived)void $('ai-plan-create').onclick();};
void window.IdeaForgeProjectChanged();
})();
