import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import crypto from "crypto"

export interface ReviewerSessionPayload {
  userId: string
  email: string
  username: string
  role: string
  displayName: string | null
  expiresAt: string
}

function signPayload(payload: object): string {
  const str = JSON.stringify(payload)
  const encoded = Buffer.from(str).toString("base64")
  const secret = process.env.SESSION_SECRET || ""
  const hmac = crypto.createHmac("sha256", secret)
  hmac.update(str)
  const sig = hmac.digest("hex")
  return `${encoded}.${sig}`
}

export function verifyPayload(
  signed: string
): ReviewerSessionPayload | null {
  try {
    const dotIndex = signed.lastIndexOf(".")
    if (dotIndex === -1) return null
    
    const encoded = signed.substring(0, dotIndex)
    const sig = signed.substring(dotIndex + 1)
    
    const str = Buffer.from(encoded, "base64").toString("utf-8")
    
    const secret = process.env.SESSION_SECRET || ""
    const hmac = crypto.createHmac("sha256", secret)
    hmac.update(str)
    const expectedSig = hmac.digest("hex")
    
    // Timing-safe comparison
    if (expectedSig.length !== sig.length) return null
    const expectedBuf = Buffer.from(expectedSig, "hex")
    const actualBuf = Buffer.from(sig, "hex")
    
    if (expectedBuf.length !== actualBuf.length) return null
    if (!crypto.timingSafeEqual(expectedBuf, actualBuf)) return null
    
    const payload = JSON.parse(str) as ReviewerSessionPayload
    
    if (new Date(payload.expiresAt) < new Date()) return null
    
    return payload
  } catch {
    return null
  }
}

export async function createReviewerSession(user: {
  id: string
  email: string | null
  username: string
  role: string
  displayName: string | null
}): Promise<void> {
  const expiresAt = new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000
  ).toISOString()
  
  const payload: ReviewerSessionPayload = {
    userId: user.id,
    email: user.email || "",
    username: user.username,
    role: user.role,
    displayName: user.displayName,
    expiresAt,
  }
  
  const signed = signPayload(payload)
  
  const cookieStore = await cookies()
  cookieStore.set("reviewer_session", signed, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  })
}

export async function getReviewerSession(): Promise<ReviewerSessionPayload | null> {
  const cookieStore = await cookies()
  const cookie = cookieStore.get("reviewer_session")
  if (!cookie?.value) return null
  return verifyPayload(cookie.value)
}

export async function destroyReviewerSession(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete("reviewer_session")
}

export async function requireReviewerSession(): Promise<ReviewerSessionPayload> {
  const session = await getReviewerSession()
  if (!session) {
    redirect("/login")
  }
  return session
}
