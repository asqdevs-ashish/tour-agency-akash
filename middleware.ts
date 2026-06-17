import { auth } from "@/auth"
import { NextResponse } from "next/server"

export default auth((req) => {
  const { pathname } = req.nextUrl

  // Protect all /admin/* routes
  if (pathname.startsWith("/admin")) {
    if (!req.auth) {
      const loginUrl = new URL("/login", req.nextUrl.origin)
      loginUrl.searchParams.set("callbackUrl", pathname)
      return NextResponse.redirect(loginUrl)
    }
  }

  // Redirect logged-in users away from /login
  if (pathname === "/login" && req.auth) {
    return NextResponse.redirect(new URL("/admin/tours", req.nextUrl.origin))
  }

  return NextResponse.next()
})

export const config = {
  matcher: ["/admin", "/admin/:path*", "/login"],
}
