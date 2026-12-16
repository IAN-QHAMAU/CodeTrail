import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { supabaseEnv } from './env';

const PUBLIC_PATHS = ['/', '/auth', '/offline', '/api/pulse/ingest', '/manifest.webmanifest', '/sw.js'];

function isPublic(pathname: string) {
  return PUBLIC_PATHS.some((p) => (p === '/' ? pathname === '/' : pathname === p || pathname.startsWith(`${p}/`)));
}

/** Refreshes the Supabase session cookie and guards signed-in areas. */
export async function updateSession(request: NextRequest) {
  const { url, key, configured } = supabaseEnv();
  let response = NextResponse.next({ request });
  if (!configured) return response;

  const supabase = createServerClient(url!, key!, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });

  // Validates the token signature; refreshes it when needed.
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims?.sub);
  const { pathname } = request.nextUrl;

  if (!signedIn && !isPublic(pathname)) {
    const to = request.nextUrl.clone();
    to.pathname = '/auth/sign-in';
    to.search = `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(to);
  }

  // Signed-in visitors skip the sign-in pages, unless they were sent there
  // with an error to read (this also prevents a redirect loop).
  if (signedIn && (pathname === '/auth/sign-in' || pathname === '/auth/sign-up') && !request.nextUrl.searchParams.has('error')) {
    const to = request.nextUrl.clone();
    to.pathname = '/home';
    to.search = '';
    return NextResponse.redirect(to);
  }

  return response;
}
