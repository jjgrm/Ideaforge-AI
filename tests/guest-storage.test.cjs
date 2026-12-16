const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const source=fs.readFileSync(path.join(__dirname,'../guest-workspace.js'),'utf8');
function boot(values,blocked=false){const note={textContent:''};const window={};vm.runInNewContext(source,{window,crypto:crypto.webcrypto,document:{getElementById:()=>note},localStorage:{getItem:k=>values.get(k)||null,setItem:(k,v)=>{if(blocked)throw Error('quota');values.set(k,v);}}});return {api:window.ForgeGuest,note};}
test('guest workspace, plans, reports, progress and drafts survive a real storage reload',async()=>{
 const storage=new Map(),a=boot(storage);const created=await a.api.client.rpc('if_start_classified_project',{p_title:'Guest project',p_description:'Draft',p_goal:'project',p_duration:4,p_unit:'weeks',p_specialty:'programming',p_subspecialty:'061301',p_source:1});
 const project=created.data;let state=a.api.snapshot();await a.api.client.from('project_tasks').update({is_completed:true}).eq('id',state.tasks[0].id);
 await a.api.client.from('code_reports').insert({project_id:project.id,title:'Plan',results:{kind:'gemini_plan',data:{phases:[1,2,3,4,5]}}}).single();
 await a.api.client.rpc('if_save_development',{p_key:'client-key',p_project:project.id,p_output:{correctedCode:'fixed'},p_code:'original',p_request:'request',p_rendered:'rendered'});
 a.api.draft({skills:'HTML','code-snippet':'unsaved'});a.api.ideas({ideas:[{title:'Generated result'}]});
 const restored=boot(storage).api.snapshot();assert.equal(restored.projects.length,1);assert.equal(restored.tasks.filter(t=>t.is_completed).length,1);assert.equal(restored.reports.length,2);assert.equal(restored.draft['code-snippet'],'unsaved');assert.equal(restored.ideas.ideas.length,1);
});
test('blocked storage keeps work in memory and accurately warns that it will not survive closing',async()=>{
 const a=boot(new Map(),true);a.api.draft({skills:'Kept in memory'});assert.equal(a.api.snapshot().draft.skills,'Kept in memory');assert.equal(a.api.durable(),false);assert.match(a.note.textContent,/ذاكرة هذا التبويب فقط/);
});
