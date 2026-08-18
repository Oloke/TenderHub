import { getToken } from 'next-auth/jwt'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Protect routes that start with /vendor, /org, /admin
const protectedRoutes = ['/vendor', '/org', '/admin']

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl
  for (const prefix of protectedRoutes) {
    if (pathname.startsWith(prefix)) {
      // get token (jwt) - requires NEXTAUTH_SECRET
      const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET })
      if (!token) {
        const loginUrl = new URL('/login', req.url)
        loginUrl.searchParams.set('next', req.nextUrl.pathname)
        return NextResponse.redirect(loginUrl)
      }

      // role checks can be enforced at API level; middleware could check token.role
      // Example: only /admin/* requires ADMIN
      if (pathname.startsWith('/admin') && token.role !== 'ADMIN') {
        return NextResponse.redirect(new URL('/', req.url))
      }

      // allow access
      return NextResponse.next()
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/vendor/:path*', '/org/:path*', '/admin/:path*']
}
