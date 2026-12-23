// Phase 1: preserve the sample UI and enable Cloudflare resource bindings.
// No PO or PDF data is read or written by this endpoint.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/status') {
      const headers = {'Cache-Control': 'no-store'};
      if (request.method !== 'GET') return Response.json({error:'Method not allowed'},{status:405,headers});
      if (!env.DB) return Response.json({worker:'ok',d1:'not_bound',mode:'local_sample'}, {headers});
      try {
        const result = await env.DB.prepare('SELECT 1 AS ok').first();
        if (result?.ok !== 1) throw Error('D1 unavailable');
        return Response.json({worker:'ok',d1:'connected',mode:'local_sample'}, {headers});
      } catch {
        return Response.json({worker:'ok',d1:'unavailable',mode:'local_sample'}, {status:503,headers});
      }
    }
    if (url.pathname.startsWith('/api/')) {
      return Response.json({error:'API chưa được thiết lập'},{status:404,headers:{'Cache-Control':'no-store'}});
    }
    return env.ASSETS.fetch(request);
  }
};
