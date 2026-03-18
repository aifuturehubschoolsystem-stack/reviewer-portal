/** Reviewer session stored in cookie */
export interface ReviewerSession {
  userId: string;
  email: string;
  username: string;
  role: string;
  displayName: string | null;
  expiresAt: string;
}

/** Student with their task statistics */
export interface StudentWithStats {
  id: string;
  email: string | null;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
  isPremium: boolean;
  trialStartedAt: Date | null;
  trialEndsAt: Date | null;
  role: string;
  createdAt: Date;
  pendingCount: number;
  approvedCount: number;
  rejectedCount: number;
  needsRevisionCount: number;
  totalSubmissions: number;
  lastSubmittedAt: Date | null;
}

/** Task submission with full details */
export interface TaskSubmission {
  id: string;
  studentId: string;
  taskId: string;
  reviewStatus: "PENDING" | "APPROVED" | "REJECTED" | "NEEDS_REVISION" | string;
  content: string | null;
  videoUrl: string | null;
  tiktokUrl: string | null;
  facebookUrl: string | null;
  linkedinUrl: string | null;
  fileUrl: string | null;
  feedback: string | null;
  reviewerId: string | null;
  reviewedAt: Date | null;
  submittedAt: Date;
  updatedAt: Date;
  task: {
    id: string;
    dayNumber: number;
    title: string;
    description: string | null;
    taskType: string;
    points: number;
  };
  reviewer: {
    id: string;
    displayName: string | null;
    username: string;
  } | null;
}

/** Single attendance record */
export interface AttendanceRecord {
  id: string;
  userId: string;
  date: Date;
  checkIn: Date | null;
  checkOut: Date | null;
  createdAt: Date;
}

/** Processed attendance for display */
export interface ProcessedAttendance {
  date: Date;
  checkIn: Date | null;
  checkOut: Date | null;
  duration: string;
  status: "present" | "partial" | "absent";
}

/** Facilitator/Reviewer portal member */
export interface FacilitatorMember {
  id: string;
  email: string | null;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
  role: string;
  isPremium: boolean;
  createdAt: Date;
  reviewedTasksCount: number;
}

/** Dashboard statistics */
export interface DashboardStats {
  pendingReviews: number;
  approvedToday: number;
  totalStudents: number;
  approvalRate: number;
  totalReviewed: number;
}

/** Trial status result */
export type TrialStatus =
  | "premium"
  | "trial_active"
  | "trial_expired"
  | "no_trial";

/** Review decision */
export type ReviewDecision = "APPROVED" | "REJECTED" | "NEEDS_REVISION";

/** Action result wrapper for server actions */
export interface ActionResult<T = void> {
  success: boolean;
  data?: T;
  error?: string;
  fieldErrors?: Record<string, string[]>;
}

/** Input for reviewing a task */
export interface ReviewTaskInput {
  userTaskId: string;
  decision: "APPROVED" | "REJECTED" | "NEEDS_REVISION";
  feedback?: string;
}
/** Input for creating a new facilitator/reviewer */
export interface CreateFacilitatorInput {
  displayName: string;
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
  role: "REVIEWER" | "FACILITATOR";
}
