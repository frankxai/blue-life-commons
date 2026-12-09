import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const accept = request.headers.get('accept') || ''

  const skip =
    request.method !== 'GET' ||
    !accept.includes('text/markdown') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/agent-md') ||
    pathname.startsWith('/.well-known') ||
    /\.[a-z0-9]{2,5}$/i.test(pathname)

  if (skip) return NextResponse.next()

  const url = request.nextUrl.clone()
  url.pathname = `/agent-md${pathname === '/' ? '' : pathname}`
  url.search = search
  return NextResponse.rewrite(url)
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
