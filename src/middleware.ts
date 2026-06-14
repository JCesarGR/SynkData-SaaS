import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const PUBLIC_PATHS = ['/', '/login', '/onboarding', '/superadmin', '/api']

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Allow public paths, API routes, static files
  if (
    PUBLIC_PATHS.some(p => pathname.startsWith(p)) ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon')
  ) {
    return NextResponse.next()
  }

  // Extract tenantSlug from URL: /nitos-pizza/menu → tenantSlug = "nitos-pizza"
  const segments = pathname.split('/').filter(Boolean)
  if (segments.length === 0) {
    return NextResponse.next()
  }

  // The first segment is the tenantSlug
  const tenantSlug = segments[0]

  // Known static routes that are NOT tenant slugs
  const reservedSlugs = ['superadmin', 'onboarding', 'login', 'api', '_next', 'favicon.ico']
  if (reservedSlugs.includes(tenantSlug)) {
    return NextResponse.next()
  }

  // Inject tenantSlug into headers so API routes can read it
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-tenant-slug', tenantSlug)

  return NextResponse.next({
    request: { headers: requestHeaders },
  })
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
