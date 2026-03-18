import { z } from "zod";

// ─── 1. Login ─────────────────────────────────────────

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export type LoginInput = z.infer<typeof loginSchema>;

// ─── 2. Create Facilitator ────────────────────────────

export const createFacilitatorSchema = z
  .object({
    displayName: z
      .string()
      .min(2, "Name must be at least 2 characters")
      .max(50, "Name must be less than 50 characters")
      .trim(),
    email: z
      .string()
      .min(1, "Email is required")
      .email("Please enter a valid email address")
      .toLowerCase(),
    username: z
      .string()
      .min(3, "Username must be at least 3 characters")
      .max(20, "Username must be less than 20 characters")
      .regex(
        /^[a-zA-Z0-9_]+$/,
        "Only letters, numbers, and underscores allowed"
      )
      .toLowerCase(),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[0-9]/, "Must contain at least one number")
      .regex(/[^a-zA-Z0-9]/, "Must contain at least one special character"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
    role: z.enum(["REVIEWER", "FACILITATOR"], {
      error: "Please select a role",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type CreateFacilitatorInput = z.infer<typeof createFacilitatorSchema>;

// ─── 3. Upgrade Student ──────────────────────────────

export const upgradeStudentSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
});

export type UpgradeStudentInput = z.infer<typeof upgradeStudentSchema>;

// ─── 4. Review Task ───────────────────────────────────

export const reviewTaskSchema = z.object({
  userTaskId: z.string().min(1),
  decision: z.enum(["APPROVED", "REJECTED", "NEEDS_REVISION"]),
  feedback: z.string().trim().optional(),
});

export type ReviewTaskInput = z.infer<typeof reviewTaskSchema>;
