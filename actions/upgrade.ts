"use server"

import prisma from "@/lib/prisma"
import { requireReviewerSession } from "@/lib/auth"
import { upgradeStudentSchema } from "@/lib/validations"
import type { ActionResult, StudentWithStats } from "@/types"

export async function findStudentByEmail(email: string): Promise<ActionResult<StudentWithStats>> {
  const session = await requireReviewerSession()

  const validated = upgradeStudentSchema.safeParse({ email })
  if (!validated.success) {
    return {
      success: false,
      fieldErrors: validated.error.flatten().fieldErrors
    }
  }

  const user = await prisma.user.findUnique({
    where: { email: validated.data.email },
    select: {
      id: true,
      email: true,
      username: true,
      displayName: true,
      avatarUrl: true,
      isPremium: true,
      trialStartedAt: true,
      trialEndsAt: true,
      role: true,
      createdAt: true,
      submittedTasks: {
        select: { 
          id: true, 
          reviewStatus: true, 
          submittedAt: true 
        }
      }
    }
  })

  if (!user) {
    return {
      success: false,
      error: "No account found with that email address."
    }
  }

  if (user.role !== "STUDENT") {
    return {
      success: false,
      error: "This account is not a student account. Only students can be upgraded to premium."
    }
  }

  // Build StudentWithStats
  const tasks = user.submittedTasks
  return {
    success: true,
    data: {
      ...user,
      pendingCount: tasks.filter(t => t.reviewStatus === "PENDING").length,
      approvedCount: tasks.filter(t => t.reviewStatus === "APPROVED").length,
      rejectedCount: tasks.filter(t => t.reviewStatus === "REJECTED").length,
      needsRevisionCount: tasks.filter(t => t.reviewStatus === "NEEDS_REVISION").length,
      totalSubmissions: tasks.length,
      lastSubmittedAt: tasks.length > 0
        ? tasks.sort((a,b) => 
            new Date(b.submittedAt).getTime() - 
            new Date(a.submittedAt).getTime()
          )[0].submittedAt
        : null,
    } as StudentWithStats
  }
}

export async function upgradeStudentAction(studentId: string): Promise<ActionResult<{ 
  studentName: string 
}>> {
  const session = await requireReviewerSession()

  if (!studentId?.trim()) {
    return {
      success: false,
      error: "Student ID is required."
    }
  }

  // Verify student exists and is a STUDENT
  const student = await prisma.user.findUnique({
    where: { id: studentId },
    select: { 
      id: true, 
      role: true, 
      isPremium: true,
      displayName: true,
      username: true,
    }
  })

  if (!student) {
    return {
      success: false,
      error: "Student not found."
    }
  }

  if (student.role !== "STUDENT") {
    return {
      success: false,
      error: "Only student accounts can be upgraded."
    }
  }

  if (student.isPremium) {
    return {
      success: false,
      error: "This student already has premium access."
    }
  }

  // Perform upgrade
  await prisma.user.update({
    where: { id: studentId },
    data: {
      isPremium: true,
      upgradedBy: session.userId,
    }
  })

  return {
    success: true,
    data: {
      studentName: student.displayName || student.username
    }
  }
}

export async function getTrialOverview(): Promise<ActionResult<{
  trialActive: StudentWithStats[]
  trialExpired: StudentWithStats[]
  premium: StudentWithStats[]
  noTrial: StudentWithStats[]
}>> {
  const session = await requireReviewerSession()

  const students = await prisma.user.findMany({
    where: { role: "STUDENT" },
    select: {
      id: true,
      email: true,
      username: true,
      displayName: true,
      avatarUrl: true,
      isPremium: true,
      trialStartedAt: true,
      trialEndsAt: true,
      role: true,
      createdAt: true,
      submittedTasks: {
        select: { 
          id: true, 
          reviewStatus: true, 
          submittedAt: true 
        }
      }
    },
    orderBy: { createdAt: "desc" }
  })

  // Transform + categorize
  const withStats: StudentWithStats[] = students.map(s => {
    const tasks = s.submittedTasks
    return {
      ...s,
      pendingCount: tasks.filter(t => t.reviewStatus === "PENDING").length,
      approvedCount: tasks.filter(t => t.reviewStatus === "APPROVED").length,
      rejectedCount: tasks.filter(t => t.reviewStatus === "REJECTED").length,
      needsRevisionCount: tasks.filter(t => t.reviewStatus === "NEEDS_REVISION").length,
      totalSubmissions: tasks.length,
      lastSubmittedAt: tasks.length > 0
        ? tasks.sort((a,b) => 
            new Date(b.submittedAt).getTime() - 
            new Date(a.submittedAt).getTime()
          )[0].submittedAt
        : null,
    }
  })

  const now = new Date()

  return {
    success: true,
    data: {
      premium: withStats.filter(s => s.isPremium),
      trialActive: withStats.filter(s => 
        !s.isPremium && 
        s.trialEndsAt && 
        new Date(s.trialEndsAt) > now
      ),
      trialExpired: withStats.filter(s =>
        !s.isPremium &&
        s.trialEndsAt &&
        new Date(s.trialEndsAt) <= now
      ),
      noTrial: withStats.filter(s =>
        !s.isPremium && !s.trialEndsAt
      ),
    }
  }
}
