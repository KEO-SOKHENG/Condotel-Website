interface Env {
  BACKEND_ORIGIN?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

export async function onRequest(context: PagesContext): Promise<Response> {
  const backendOrigin = (context.env.BACKEND_ORIGIN || '').trim().replace(/\/+$/, '');
  if (!backendOrigin) {
    return new Response(
      JSON.stringify({
        error: 'BACKEND_ORIGIN is not configured in Cloudflare Pages environment variables.',
      }),
      {
        status: 502,
        headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
      }
    );
  }

  const incomingUrl = new URL(context.request.url);
  const upstreamUrl = `${backendOrigin}${incomingUrl.pathname}${incomingUrl.search}`;

  const forwardHeaders = new Headers(context.request.headers);
  forwardHeaders.delete('host');

  const init: RequestInit = {
    method: context.request.method,
    headers: forwardHeaders,
    redirect: 'manual',
  };

  if (context.request.method !== 'GET' && context.request.method !== 'HEAD') {
    init.body = context.request.body;
  }

  try {
    const upstreamRes = await fetch(upstreamUrl, init);
    const outHeaders = new Headers(upstreamRes.headers);
    outHeaders.set('Cache-Control', 'no-store');
    return new Response(upstreamRes.body, {
      status: upstreamRes.status,
      statusText: upstreamRes.statusText,
      headers: outHeaders,
    });
  } catch {
    return new Response(
      JSON.stringify({ error: 'Upstream Condotel Render API is currently unreachable.' }),
      {
        status: 502,
        headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
      }
    );
  }
}
