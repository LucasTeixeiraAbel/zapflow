import { NextRequest, NextResponse } from 'next/server';

const SESSION_COOKIE = 'zapflow_session';
const SESSION_MAX_AGE = 7 * 24 * 60 * 60;

async function proxy(request: NextRequest, context: { params: { path: string[] } }) {
  const path = context.params.path.join('/');

  if (path === 'auth/logout' && request.method === 'POST') {
    const response = new NextResponse(null, { status: 204 });
    response.cookies.set(SESSION_COOKIE, '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
    });
    return response;
  }

  const apiBaseUrl = process.env.API_SERVER_URL || process.env.NEXT_PUBLIC_API_URL;
  if (!apiBaseUrl) {
    return NextResponse.json(
      { message: 'API não configurada. Defina API_SERVER_URL no ambiente do painel.' },
      { status: 503 },
    );
  }

  const url = new URL(`${apiBaseUrl.replace(/\/$/, '')}/${path}`);
  url.search = request.nextUrl.search;

  const headers = new Headers();
  const contentType = request.headers.get('content-type');
  if (contentType) headers.set('content-type', contentType);
  const accept = request.headers.get('accept');
  if (accept) headers.set('accept', accept);

  const sessionToken = request.cookies.get(SESSION_COOKIE)?.value;
  if (sessionToken) headers.set('authorization', `Bearer ${sessionToken}`);

  const hasBody = !['GET', 'HEAD'].includes(request.method);
  const upstream = await fetch(url, {
    method: request.method,
    headers,
    body: hasBody ? await request.arrayBuffer() : undefined,
    cache: 'no-store',
  });

  const responseHeaders = new Headers();
  for (const name of ['content-type', 'content-disposition']) {
    const value = upstream.headers.get(name);
    if (value) responseHeaders.set(name, value);
  }

  if (upstream.status === 204) {
    return new NextResponse(null, { status: 204, headers: responseHeaders });
  }

  const responseBody = await upstream.arrayBuffer();
  const isAuthRequest = path === 'auth/login' || path === 'auth/register';

  if (upstream.ok && isAuthRequest && responseHeaders.get('content-type')?.includes('application/json')) {
    const payload = JSON.parse(new TextDecoder().decode(responseBody));
    if (typeof payload?.token === 'string') {
      const { token, ...publicPayload } = payload;
      const response = NextResponse.json(publicPayload, { status: upstream.status });
      response.cookies.set(SESSION_COOKIE, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: SESSION_MAX_AGE,
      });
      return response;
    }
  }

  return new NextResponse(responseBody, {
    status: upstream.status,
    headers: responseHeaders,
  });
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
