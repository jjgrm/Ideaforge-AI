import {reportVault,recoveryReady,protect} from './vault.mjs';
import { handleFeedback } from './feedback.mjs';
import { handleAI, json } from './openai.mjs';
export { AILimits } from './limits.mjs';
const staticPaths = new Set(['/', '/index.html', '/admin.html', '/activate.html', '/ps.css', '/ps.js', '/feedback.js', '/admin.css', '/admin.js',
  '/ai-client.js', '/review-chunks.js', '/specialties.js', '/specialty-selector.js', '/supabase-config.js',
  '/images/ideaforge-logo.png', '/images/sun.svg', '/images/moon.svg', '/robots.txt', '/sitemap.xml']);
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/report-vault') {
      if(!await recoveryReady(env))return json({error:'vault_unavailable'},503);
      if(request.method==='HEAD' && request.headers.has('x-recovery-check')){
        let match=false;
        try {
          const data=request.headers.get('x-recovery-check');
          if(data.length<400)match=await protect('recovery-test','open',JSON.parse(data),env)==='forge-recovery-v1';
        }catch{}
        return new Response(null,{status:match?204:409,headers:{'cache-control':'no-store'}});
      }
      if(request.method==='HEAD')return new Response(null,{status:204,headers:{'cache-control':'no-store'}});
      return reportVault(request,env);
    }
    if (url.pathname === '/api/feedback') return handleFeedback(request, env);
    if (url.pathname === '/api/ai') return handleAI(request, env);
    if (url.pathname.startsWith('/api/')) return json({ error: 'not_found' }, 404);
    if (!['GET', 'HEAD'].includes(request.method)) return json({ error: 'method_not_allowed' }, 405);
    if (!staticPaths.has(url.pathname)) return new Response('Not found', { status: 404 });
    if (url.pathname === '/') url.pathname = '/index.html';
    const source = await env.ASSETS.fetch(new Request(url, request));
    const headers = new Headers(source.headers);
    headers.set('x-content-type-options', 'nosniff');
    headers.set('referrer-policy', 'strict-origin-when-cross-origin');
    headers.set('permissions-policy', 'camera=(), microphone=(), geolocation=()');
    headers.set('content-security-policy', "default-src 'self'; script-src 'self' https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.78.0/dist/umd/supabase.js; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' https://wogyedpfuxqvsmxkyhlt.supabase.co wss://wogyedpfuxqvsmxkyhlt.supabase.co; font-src 'self'; frame-src 'none'; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests");
    headers.set('cache-control', url.pathname.endsWith('.png') || url.pathname.endsWith('.svg') ? 'public, max-age=86400' : 'no-cache');
    if (url.protocol === 'https:') headers.set('strict-transport-security', 'max-age=31536000');
    return new Response(source.body, { status: source.status, headers });
  }
};
