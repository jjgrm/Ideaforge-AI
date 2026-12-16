import { json } from './openai.mjs';
// One durable, serialized budget for all Worker isolates; no credentials or drafts are stored.
export class AILimits {
  constructor(state, env) { this.state = state; this.env = env; }
  async fetch(request) {
    const path=new URL(request.url).pathname;
    if(request.method==='POST'&&path.startsWith('/guest/')){
      const {user,titles}=await request.json();if(typeof user!=='string'||!user.startsWith('guest:'))return json({error:'invalid_input'},400);
      const result=await this.state.storage.transaction(async storage=>{
        const key='history:'+user,day=Math.floor(Date.now()/86400000);let history=await storage.get(key);if(history?.day!==day)history={day,titles:[]};
        if(path==='/guest/context')return {titles:history.titles};
        if(path!=='/guest/claim'||!Array.isArray(titles)||titles.length!==1||typeof titles[0]!=='string')return {accepted:false};
        const normalize=s=>s.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ');
        if(history.titles.some(t=>normalize(t)===normalize(titles[0])))return {accepted:false};
        history.titles.push(titles[0]);await storage.put(key,history);return {accepted:true};
      });return json(result);
    }
    if(request.method==='POST'&&(path==='/feedback'||path==='/feedback-received')){
      const input=await request.json();if(typeof input.id!=='string'||input.id.length>50)return json({error:'invalid_input'},400);
      const result=await this.state.storage.transaction(async storage=>{
        if(path==='/feedback-received'){await storage.put('receipt:'+input.id,{hash:input.hash});return {received:true};}
        const receipt=await storage.get('receipt:'+input.id);
        if(receipt)return receipt.hash===input.hash?{received:true}:{error:'receipt_conflict'};
        const minute=Math.floor(Date.now()/60000),key='feedback:'+input.ip,old=await storage.get(key),entry=old?.minute===minute?old:{minute,count:0};
        if(entry.count>=3)return {error:'rate_limited'};entry.count++;await storage.put(key,entry);return {allowed:true};
      });return json(result,result.error?429:200);
    }
    if (request.method !== 'POST' || new URL(request.url).pathname !== '/consume') return json({ error: 'not_found' }, 404);
    let user; try { ({ user } = await request.json()); } catch { return json({ error: 'invalid_input' }, 400); }
    if (typeof user !== 'string' || user.length > 200 || !user) return json({ error: 'invalid_input' }, 400);
    const now = Date.now(), day = Math.floor(now / 86400000), minute = Math.floor(now / 60000);
    const number = (value, fallback, max) => Number.isInteger(Number(value)) && Number(value) > 0 && Number(value) <= max ? Number(value) : fallback;
    const perMinute = user.startsWith('guest:')?3:number(this.env.AI_USER_RPM, 6, 60);
    const userDaily = user.startsWith('guest:')?20:number(this.env.AI_USER_DAILY, 100, 10000);
    const siteDaily = number(this.env.AI_SITE_DAILY, 500, 100000);
    const decision = await this.state.storage.transaction(async storage => {
      const old = await storage.get('budget');
      const budget = old?.day === day ? old : { day, total: 0, users: {} };
      const entry = budget.users[user] || { dayCount: 0, minute, count: 0 };
      if (budget.total >= siteDaily || entry.dayCount >= userDaily) return { error: 'daily_limit', retryAfterSeconds: Math.ceil(((day + 1) * 86400000 - now) / 1000) };
      if (entry.minute !== minute) { entry.minute = minute; entry.count = 0; }
      if (entry.count >= perMinute) return { error: 'rate_limited', retryAfterSeconds: 60 - Math.floor(now / 1000) % 60 };
      entry.count++; entry.dayCount++; budget.total++; budget.users[user] = entry;
      await storage.put('budget', budget);
      return { allowed: true };
    });
    return json(decision, decision.allowed ? 200 : 429);
  }
}
