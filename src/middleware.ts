import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};

export function middleware(req: NextRequest) {
  const url = req.nextUrl;

  // Get hostname of request
  let hostname = req.headers.get('host') || '';
  
  // Clean up port for localhost or other local testing
  hostname = hostname.replace(/:\d+$/, '');

  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'pickygraph.biz.id';

  // Determine if it's a custom domain
  const isCustomDomain = 
    hostname !== 'localhost' &&
    hostname !== rootDomain &&
    !hostname.endsWith(`.${rootDomain}`) &&
    !hostname.includes('vercel.app'); // exclude Vercel default domain

  if (isCustomDomain) {
    // If it's a custom domain, and they are visiting the root URL
    if (url.pathname === '/') {
      // Rewrite to enterprise-root and pass the domain as search params
      const rewriteUrl = new URL(`/enterprise-root`, req.url);
      rewriteUrl.searchParams.set('domain', hostname);
      return NextResponse.rewrite(rewriteUrl);
    }
    
    // For other paths (e.g. /[slug]), let it pass through naturally
  }

  return NextResponse.next();
}
