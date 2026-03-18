import { NextRequest, NextResponse } from "next/server"
import crypto from "crypto"

const PUBLIC_PATHS = ["/login"]

function verifySession(
  cookie: string | undefined
): { userId: string; role: string; expiresAt: string } | null {
  if (!cookie) return null
  try {
    const dotIndex = cookie.lastIndexOf(".")
    if (dotIndex === -1) return null
    
    const encoded = cookie.substring(0, dotIndex)
    const sig = cookie.substring(dotIndex + 1)
    
    const str = Buffer.from(encoded, "base64")
      .toString("utf-8")
    
    const secret = process.env.SESSION_SECRET || ""
    const hmac = crypto.createHmac("sha256", secret)
    hmac.update(str)
    const expectedSig = hmac.digest("hex")
    
    // Timing-safe comparison
    if (expectedSig.length !== sig.length) return null
    const expectedBuf = Buffer.from(expectedSig, "hex")
    const actualBuf = Buffer.from(sig, "hex")
    if (expectedBuf.length !== actualBuf.length) 
      return null
    if (!crypto.timingSafeEqual(expectedBuf, actualBuf))
      return null
    
    const payload = JSON.parse(str)
    
    if (new Date(payload.expiresAt) < new Date()) 
      return null
    
    return payload
  } catch {
    return null
  }
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  const isPublicPath = PUBLIC_PATHS.some(p =>
    pathname.startsWith(p)
  )

  const sessionCookie = request.cookies.get(
    "reviewer_session"
  )?.value

  const session = verifySession(sessionCookie)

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

export const runtime = "nodejs"
