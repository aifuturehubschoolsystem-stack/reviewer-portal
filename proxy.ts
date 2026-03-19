import { NextRequest, NextResponse } from "next/server"
import { verifyPayload } from "./lib/auth"

const PUBLIC_PATHS = ["/login"]

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  const isPublicPath = PUBLIC_PATHS.some(p =>
    pathname.startsWith(p)
  )

  const sessionCookie = request.cookies.get(
    "reviewer_session"
  )?.value

  const session = sessionCookie ? await verifyPayload(sessionCookie) : null

  // Logged in + trying to access login → dashboard
  if (isPublicPath && session) {
    return NextResponse.redirect(
      new URL("/dashboard", request.url)
    )
  }

  // Not logged in + protected route → login
  if (!isPublicPath && !session) {
    return NextResponse.redirect(
      new URL("/login", request.url)
    )
  }

  // Student trying to access portal
  if (session && session.role === "STUDENT") {
    const response = NextResponse.redirect(
      new URL("/login?error=access_denied", request.url)
    )
    response.cookies.delete("reviewer_session")
    return response
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.png$).*)",
  ],
}
