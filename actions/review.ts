"use server";

import prisma from "@/lib/prisma";
import { requireReviewerSession } from "@/lib/auth";
import type {
  ActionResult,
  DashboardStats,
  StudentWithStats,
  TaskSubmission,
  AttendanceRecord,
  ReviewTaskInput,
} from "@/types";
import { reviewTaskSchema } from "@/lib/validations";

/**
 * Get aggregated dashboard statistics
 */
export async function getDashboardStats(): Promise<ActionResult<DashboardStats>> {
  try {
    await requireReviewerSession();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      pendingReviews,
      approvedToday,
      totalStudents,
      totalReviewed,
      totalApproved,
    ] = await Promise.all([
      // Count all pending submissions
      prisma.userTask.count({
        where: { reviewStatus: "PENDING" },
      }),

      // Count approved today
      prisma.userTask.count({
        where: {
          reviewStatus: "APPROVED",
          reviewedAt: { gte: today },
        },
      }),

      // Count all students
      prisma.user.count({
        where: { role: "STUDENT" },
      }),

      // Total ever reviewed (not pending)
      prisma.userTask.count({
        where: {
          reviewStatus: {
            in: ["APPROVED", "REJECTED", "NEEDS_REVISION"],
          },
        },
      }),

      // Total approved ever
      prisma.userTask.count({
        where: { reviewStatus: "APPROVED" },
      }),
    ]);

    const approvalRate =
      totalReviewed > 0 ? Math.round((totalApproved / totalReviewed) * 100) : 0;

    return {
      success: true,
      data: {
        pendingReviews,
        approvedToday,
        totalStudents,
        approvalRate,
        totalReviewed,
      },
    };
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return { success: false, error: "Failed to fetch dashboard statistics" };
  }
}

/**
 * Transform Prisma user data to StudentWithStats
 */
function transformToStudentWithStats(student: any): StudentWithStats {
  const tasks = student.submittedTasks || [];
  const pending = tasks.filter((t: any) => t.reviewStatus === "PENDING").length;
  const approved = tasks.filter((t: any) => t.reviewStatus === "APPROVED").length;
  const rejected = tasks.filter((t: any) => t.reviewStatus === "REJECTED").length;
  const needsRevision = tasks.filter((t: any) => t.reviewStatus === "NEEDS_REVISION").length;

  const lastSubmission =
    tasks.length > 0
      ? [...tasks].sort(
          (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
        )[0].submittedAt
      : null;

  return {
    id: student.id,
    email: student.email,
    username: student.username,
    displayName: student.displayName,
    avatarUrl: student.avatarUrl,
    isPremium: student.isPremium,
    trialStartedAt: student.trialStartedAt,
    trialEndsAt: student.trialEndsAt,
    role: student.role,
    createdAt: student.createdAt,
    pendingCount: pending,
    approvedCount: approved,
    rejectedCount: rejected,
    needsRevisionCount: needsRevision,
    totalSubmissions: tasks.length,
    lastSubmittedAt: lastSubmission,
  };
}

/**
 * Get students who have at least one submission (Paginated for Dashboard)
 */
export async function getStudentsWithPendingTasks(
  page: number = 1,
  limit: number = 24,
  search: string = ""
): Promise<ActionResult<{ students: StudentWithStats[]; total: number; hasMore: boolean }>> {
  try {
    await requireReviewerSession();

    const skip = (page - 1) * limit;

    const where: any = {
      role: "STUDENT",
    };

    if (search.trim()) {
      const q = search.toLowerCase();
      where.OR = [
        { displayName: { contains: q } },
        { username: { contains: q } },
        { email: { contains: q } },
      ];
    }

    const [students, total] = await Promise.all([
      prisma.user.findMany({
        where,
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
              submittedAt: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.user.count({ where }),
    ]);

    const studentsWithStats = students.map(transformToStudentWithStats);

    // Strategy: 
    // 1. Students with pending tasks first
    // 2. Then follow by those with most recent submissions
    // 3. Finally those who just joined but haven't submitted
    studentsWithStats.sort((a, b) => {
      // If one has pending and other doesn't, pending comes first
      if (a.pendingCount > 0 && b.pendingCount === 0) return -1;
      if (a.pendingCount === 0 && b.pendingCount > 0) return 1;
      
      // If both have pending, sort by most recent submission
      // If neither has pending, sort by most recent submission
      const aTime = a.lastSubmittedAt ? new Date(a.lastSubmittedAt).getTime() : 0;
      const bTime = b.lastSubmittedAt ? new Date(b.lastSubmittedAt).getTime() : 0;
      
      if (aTime !== bTime) return bTime - aTime;
      
      // If no submissions at all, sort by createdAt (newest first)
      const aJoined = new Date(a.createdAt).getTime();
      const bJoined = new Date(b.createdAt).getTime();
      return bJoined - aJoined;
    });

    return {
      success: true,
      data: {
        students: studentsWithStats,
        total,
        hasMore: skip + students.length < total,
      },
    };
  } catch (error) {
    console.error("Error fetching students with pending tasks:", error);
    return { success: false, error: "Failed to fetch student submissions" };
  }
}

/**
 * Get ALL students with pagination, search, and complex filtering
 */
export async function getAllStudentsPaginated({
  page = 1,
  limit = 20,
  search = "",
  filter = "all"
}: {
  page?: number;
  limit?: number;
  search?: string;
  filter?: string;
} = {}): Promise<ActionResult<{ 
  students: StudentWithStats[]; 
  total: number; 
  pages: number;
  counts: {
    all: number;
    hasSubmissions: number;
    pendingReview: number;
    premium: number;
    trialActive: number;
    trialExpired: number;
  }
}>> {
  try {
    await requireReviewerSession();

    const skip = (page - 1) * limit;
    const now = new Date();

    // 1. Build the "where" clause for the MAIN list
    const where: any = { role: "STUDENT" };

    if (search.trim()) {
      const q = search.trim();
      where.OR = [
        { displayName: { contains: q, mode: 'insensitive' } },
        { username: { contains: q, mode: 'insensitive' } },
        { email: { contains: q, mode: 'insensitive' } },
      ];
    }

    // Apply specific filters
    switch (filter) {
      case "hasSubmissions":
        where.submittedTasks = { some: {} };
        break;
      case "pendingReview":
        where.submittedTasks = { some: { reviewStatus: "PENDING" } };
        break;
      case "premium":
        where.isPremium = true;
        break;
      case "trialActive":
        where.isPremium = false;
        where.trialEndsAt = { gt: now };
        break;
      case "trialExpired":
        where.isPremium = false;
        where.trialEndsAt = { lte: now };
        break;
    }

    // 2. Fetch students and total count for the CURRENT filter
    const [students, total] = await Promise.all([
      prisma.user.findMany({
        where,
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
              submittedAt: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.user.count({ where }),
    ]);

    // 3. Fetch counts for ALL tabs (independent of current filter, but respects search)
    const countWhere: any = { role: "STUDENT" };
    if (search.trim()) {
      const q = search.trim();
      countWhere.OR = [
        { displayName: { contains: q, mode: 'insensitive' } },
        { username: { contains: q, mode: 'insensitive' } },
        { email: { contains: q, mode: 'insensitive' } },
      ];
    }

    const [
      allCount,
      hasSubmissionsCount,
      pendingReviewCount,
      premiumCount,
      trialActiveCount,
      trialExpiredCount
    ] = await Promise.all([
      prisma.user.count({ where: countWhere }),
      prisma.user.count({ where: { ...countWhere, submittedTasks: { some: {} } } }),
      prisma.user.count({ where: { ...countWhere, submittedTasks: { some: { reviewStatus: "PENDING" } } } }),
      prisma.user.count({ where: { ...countWhere, isPremium: true } }),
      prisma.user.count({ where: { ...countWhere, isPremium: false, trialEndsAt: { gt: now } } }),
      prisma.user.count({ where: { ...countWhere, isPremium: false, trialEndsAt: { lte: now } } }),
    ]);

    const studentsWithStats = students.map(transformToStudentWithStats);

    return {
      success: true,
      data: {
        students: studentsWithStats,
        total,
        pages: Math.ceil(total / limit),
        counts: {
          all: allCount,
          hasSubmissions: hasSubmissionsCount,
          pendingReview: pendingReviewCount,
          premium: premiumCount,
          trialActive: trialActiveCount,
          trialExpired: trialExpiredCount,
        }
      },
    };
  } catch (error) {
    console.error("Error fetching all students paginated:", error);
    return { success: false, error: "Failed to fetch students list" };
  }
}

/**
 * Get detailed information for a specific student
 */
export async function getStudentDetail(userId: string): Promise<
  ActionResult<{
    student: StudentWithStats;
    submissions: TaskSubmission[];
    attendance: AttendanceRecord[];
  }>
> {
  try {
    await requireReviewerSession();

    const [user, submissions, attendance] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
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
            select: { id: true, reviewStatus: true, submittedAt: true },
          },
        },
      }),

      prisma.userTask.findMany({
        where: { studentId: userId },
        include: {
          task: true,
          reviewer: {
            select: {
              id: true,
              displayName: true,
              username: true,
            },
          },
        },
        orderBy: { submittedAt: "desc" },
      }),

      // Last 30 days attendance
      prisma.attendance.findMany({
        where: {
          userId: userId,
          date: {
            gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          },
        },
        orderBy: { date: "desc" },
      }),
    ]);

    if (!user) return { success: false, error: "Student not found" };

    // Build StudentWithStats from user data
    const tasks = user.submittedTasks || [];
    const studentWithStats: StudentWithStats = {
      id: user.id,
      email: user.email,
      username: user.username,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      isPremium: user.isPremium,
      trialStartedAt: user.trialStartedAt,
      trialEndsAt: user.trialEndsAt,
      role: user.role,
      createdAt: user.createdAt,
      pendingCount: tasks.filter((t: any) => t.reviewStatus === "PENDING").length,
      approvedCount: tasks.filter((t: any) => t.reviewStatus === "APPROVED").length,
      rejectedCount: tasks.filter((t: any) => t.reviewStatus === "REJECTED").length,
      needsRevisionCount: tasks.filter((t: any) => t.reviewStatus === "NEEDS_REVISION").length,
      totalSubmissions: tasks.length,
      lastSubmittedAt: tasks.length > 0
        ? [...tasks].sort(
            (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
          )[0].submittedAt
        : null,
    };

    return {
      success: true,
      data: {
        student: studentWithStats,
        submissions: submissions as unknown as TaskSubmission[],
        attendance: attendance as unknown as AttendanceRecord[],
      },
    };
  } catch (error) {
    console.error("Error fetching student detail:", error);
    return { success: false, error: "Failed to fetch student details" };
  }
}

/**
 * Handle a review decision for a task submission
 */
export async function reviewTaskAction(input: ReviewTaskInput): Promise<ActionResult> {
  try {
    const session = await requireReviewerSession();

    const validated = reviewTaskSchema.safeParse(input);
    if (!validated.success) {
      return {
        success: false,
        fieldErrors: validated.error.flatten().fieldErrors,
      };
    }

    const { userTaskId, decision, feedback } = validated.data;

    const task = await prisma.userTask.findUnique({
      where: { id: userTaskId },
    });

    if (!task) return { success: false, error: "Submission not found" };

    await prisma.userTask.update({
      where: { id: userTaskId },
      data: {
        reviewStatus: decision,
        reviewerId: session.userId,
        reviewedAt: new Date(),
        feedback: feedback || null,
      },
    });

    return { success: true };
  } catch (error) {
    console.error("Error reviewing task:", error);
    return { success: false, error: "Failed to submit review" };
  }
}
