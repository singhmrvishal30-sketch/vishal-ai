export default {
  async fetch(request, env) {
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS'
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { status:204, headers:corsHeaders });
    }

    const url = new URL(request.url);

    if (url.pathname === '/health') {
      return Response.json({
        name:'Vishal AI Backend',
        status: env.GITHUB_TOKEN ? 'configured' : 'token missing',
        model: env.MODEL || 'openai/gpt-4o-mini'
      }, { headers:corsHeaders });
    }

    if (url.pathname !== '/chat' || request.method !== 'POST') {
      return Response.json({ error:'Not found' }, { status:404, headers:corsHeaders });
    }

    if (!env.GITHUB_TOKEN) {
      return Response.json(
        { error:'Server token is missing. Configure GITHUB_TOKEN as a Worker secret.' },
        { status:500, headers:corsHeaders }
      );
    }

    try {
      const body = await request.json();
      const messages = Array.isArray(body.messages) ? body.messages : [];
      if (!messages.length) {
        return Response.json({ error:'A message is required.' }, { status:400, headers:corsHeaders });
      }

      const safeMessages = messages
        .filter(item => item && (item.role === 'user' || item.role === 'assistant'))
        .slice(-20)
        .map(item => ({
          role:item.role,
          content:String(item.content || '').slice(0,4000)
        }));

      const response = await fetch('https://models.github.ai/inference/chat/completions', {
        method:'POST',
        headers:{
          'Authorization':'Bearer ' + env.GITHUB_TOKEN,
          'Content-Type':'application/json'
        },
        body:JSON.stringify({
          model: env.MODEL || 'openai/gpt-4o-mini',
          messages:[
            {
              role:'system',
              content:'You are Vishal AI, a helpful Hindi-English personal assistant. Be clear, practical, and concise.'
            },
            ...safeMessages
          ]
        })
      });

      const data = await response.json();
      if (!response.ok) {
        return Response.json(
          { error:data.error?.message || 'GitHub Models request failed.' },
          { status:response.status, headers:corsHeaders }
        );
      }

      return Response.json({
        message:data.choices?.[0]?.message?.content || ''
      }, { headers:corsHeaders });
    } catch (error) {
      return Response.json(
        { error:error.message || 'Unexpected backend error.' },
        { status:500, headers:corsHeaders }
      );
    }
  }
};
