import { NextRequest, NextResponse } from 'next/server'

function decodeTokenPayload(token: string): { role?: string } | null {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString())
    return payload
  } catch {
    return null
  }
}

export function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value
  const { pathname } = request.nextUrl

  // Public routes
  if (pathname === '/login' || pathname.startsWith('/api/auth/login')) {
    if (token && pathname === '/login') {
      return NextResponse.redirect(new URL('/', request.url))
    }
    return NextResponse.next()
  }

  // API routes handle their own auth
  if (pathname.startsWith('/api/')) {
    return NextResponse.next()
  }

  // Protected routes - require token
  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Role-based path protection
  const payload = decodeTokenPayload(token)
  if (payload?.role) {
    const role = payload.role

    if (pathname.startsWith('/supervisor') && role !== 'supervisor') {
      const dest = role === 'leader' ? '/leader' : '/member'
      return NextResponse.redirect(new URL(dest, request.url))
    }

    if (pathname.startsWith('/leader') && role !== 'leader' && role !== 'supervisor') {
      return NextResponse.redirect(new URL('/member', request.url))
    }

    if (pathname.startsWith('/member') && role === 'supervisor') {
      // Supervisors can access member pages (e.g. to read Bible)
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
