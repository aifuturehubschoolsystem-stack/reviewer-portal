"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import {
  createReviewerSession,
  destroyReviewerSession,
  getReviewerSession,
} from "@/lib/auth";
import { loginSchema } from "@/lib/validations";
import type { ActionResult, ReviewerSession } from "@/types";

export async function loginReviewerAction(formData: {
  email: string;
  password: string;
}): Promise<ActionResult> {
  // 1. Validate input
  const parsed = loginSchema.safeParse(formData);
  if (!parsed.success) {
    return {
      success: false,
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { email, password } = parsed.data;

  // 2. Find user
  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      username: true,
      passwordHash: true,
      role: true,
      displayName: true,
      isPremium: true,
    },
  });

  // 3. User not found — same error as wrong password (security)
  if (!user) {
    return { success: false, error: "Invalid email or password" };
  }

  // 4. Student role cannot access reviewer portal
  if (user.role === "STUDENT") {
    return { success: false, error: "ACCESS_DENIED" };
  }

  // 5. Verify password
  const passwordValid = await bcrypt.compare(password, user.passwordHash);
  if (!passwordValid) {
    return { success: false, error: "Invalid email or password" };
  }

  // 6. Create session
  await createReviewerSession({
    id: user.id,
    email: user.email,
    username: user.username,
    role: user.role,
    displayName: user.displayName,
  });

  // 7. Client handles redirect after success animation
  return { success: true };
}

export async function logoutReviewerAction(): Promise<void> {
  await destroyReviewerSession();
  redirect("/login");
}

export async function getReviewerProfileAction(): Promise<
  ActionResult<ReviewerSession>
> {
  const session = await getReviewerSession();
  if (!session) {
    return { success: false, error: "Not authenticated" };
  }
  return { success: true, data: session };
}
