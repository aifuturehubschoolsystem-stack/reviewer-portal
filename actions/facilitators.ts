"use server"

import bcrypt from "bcryptjs"
import prisma from "@/lib/prisma"
import { requireReviewerSession } from "@/lib/auth"
import { createFacilitatorSchema } from "@/lib/validations"
import type { ActionResult, FacilitatorMember, CreateFacilitatorInput } from "@/types"

export async function getFacilitators(): Promise<ActionResult<FacilitatorMember[]>> {
  try {
    await requireReviewerSession()

    const facilitators = await prisma.user.findMany({
      where: {
        role: { in: ["REVIEWER", "FACILITATOR", "ADMIN"] }
      },
      select: {
        id: true,
        email: true,
        username: true,
        displayName: true,
        avatarUrl: true,
        role: true,
        isPremium: true,
        createdAt: true,
        _count: {
          select: { reviewedTasks: true }
        }
      },
      orderBy: { createdAt: "asc" }
    })

    return {
      success: true,
      data: facilitators.map(f => ({
        ...f,
        reviewedTasksCount: f._count.reviewedTasks,
      })) as FacilitatorMember[]
    }
  } catch (error) {
    console.error("Error fetching facilitators:", error)
    return { success: false, error: "Failed to fetch facilitators" }
  }
}

export async function checkUsernameAvailability(username: string): Promise<ActionResult<{ available: boolean }>> {
  try {
    await requireReviewerSession()

    if (!username || username.length < 3) {
      return {
        success: true,
        data: { available: false }
      }
    }

    const existing = await prisma.user.findUnique({
      where: { username: username.toLowerCase() },
      select: { id: true }
    })

    return {
      success: true,
      data: { available: !existing }
    }
  } catch (error) {
    return { success: false, error: "Failed to check availability" }
  }
}

export async function checkEmailAvailability(email: string): Promise<ActionResult<{ available: boolean }>> {
  try {
    await requireReviewerSession()

    if (!email || !email.includes("@")) {
      return {
        success: true,
        data: { available: false }
      }
    }

    const existing = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      select: { id: true }
    })

    return {
      success: true,
      data: { available: !existing }
    }
  } catch (error) {
    return { success: false, error: "Failed to check availability" }
  }
}

export async function createFacilitatorAction(data: CreateFacilitatorInput): Promise<ActionResult<{ 
  id: string
  displayName: string 
}>> {
  try {
    const session = await requireReviewerSession()

    // Validate
    const validated = createFacilitatorSchema.safeParse(data)
    if (!validated.success) {
      return {
        success: false,
        fieldErrors: validated.error.flatten().fieldErrors
      }
    }

    const { displayName, email, username, password, role } = validated.data

    // Check uniqueness
    const [emailExists, usernameExists] = await Promise.all([
      prisma.user.findUnique({
        where: { email },
        select: { id: true }
      }),
      prisma.user.findUnique({
        where: { username },
        select: { id: true }
      })
    ])

    if (emailExists) {
      return {
        success: false,
        fieldErrors: { 
          email: ["This email is already registered"] 
        }
      }
    }

    if (usernameExists) {
      return {
        success: false,
        fieldErrors: { 
          username: ["This username is already taken"] 
        }
      }
    }

    // Hash password (12 rounds)
    const passwordHash = await bcrypt.hash(password, 12)

    // Create user
    const newUser = await prisma.user.create({
      data: {
        email,
        username,
        displayName,
        passwordHash,
        role,
        isPremium: false,
      },
      select: { id: true, displayName: true }
    })

    return {
      success: true,
      data: {
        id: newUser.id,
        displayName: newUser.displayName || username,
      }
    }
  } catch (error) {
    console.error("Error creating facilitator:", error)
    return { success: false, error: "Failed to create portal account" }
  }
}

export async function removeFacilitatorAction(facilitatorId: string): Promise<ActionResult> {
  try {
    const session = await requireReviewerSession()

    if (!facilitatorId?.trim()) {
      return {
        success: false,
        error: "Facilitator ID is required"
      }
    }

    // Cannot remove yourself
    if (facilitatorId === session.userId) {
      return {
        success: false,
        error: "You cannot remove your own account."
      }
    }

    // Find the facilitator
    const target = await prisma.user.findUnique({
      where: { id: facilitatorId },
      select: { id: true, role: true, username: true }
    })

    if (!target) {
      return {
        success: false,
        error: "Account not found."
      }
    }

    if (target.role === "STUDENT") {
      return {
        success: false,
        error: "Cannot remove student accounts from this page."
      }
    }

    // Cannot remove admin? Let's check if the target is an admin
    if (target.role === "ADMIN") {
        return {
            success: false,
            error: "You cannot remove an Administrator account."
        }
    }

    // Delete the user
    await prisma.user.delete({
      where: { id: facilitatorId }
    })

    return { success: true }
  } catch (error) {
    console.error("Error removing facilitator:", error)
    return { success: false, error: "Failed to remove account" }
  }
}
