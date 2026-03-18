import { getDashboardStats, getStudentsWithPendingTasks } from "@/actions/review";
import { requireReviewerSession } from "@/lib/auth";
import StatsGrid from "@/components/dashboard/StatsGrid";
import StudentGrid from "@/components/dashboard/StudentGrid";
import { getGreeting } from "@/lib/utils";
import type { ReviewerSession } from "@/types";

export default async function DashboardPage() {
  const session = (await requireReviewerSession()) as unknown as ReviewerSession;

  // Parallel data fetch - Load first 12 students with submissions
  const [statsResult, studentsResult] = await Promise.all([
    getDashboardStats(),
    getStudentsWithPendingTasks(1, 24),
  ]);

  const stats = statsResult.data ?? {
    pendingReviews: 0,
    approvedToday: 0,
    totalStudents: 0,
    approvalRate: 0,
    totalReviewed: 0,
  };

  const studentData = studentsResult.data ?? { students: [], total: 0, hasMore: false };
  const students = studentData.students;

  return (
    <div className="space-y-8 pb-10">
      {/* SECTION 1 — GREETING HERO */}
      <div className="space-y-1">
        <p className="text-muted-foreground text-sm">{getGreeting()},</p>
        <h2 className="text-2xl font-bold text-foreground">
          {session.displayName || session.username}
          <span className="ml-2 text-muted-foreground font-normal text-xl">
            👋
          </span>
        </h2>
        <p className="text-muted-foreground text-sm">
          {stats.pendingReviews === 0
            ? "You're all caught up! No pending reviews."
            : `You have ${stats.pendingReviews} submission${
                stats.pendingReviews === 1 ? "" : "s"
              } waiting for review.`}
        </p>
      </div>

      {/* SECTION 2 — STATS CARDS ROW */}
      <StatsGrid stats={stats} />

      {/* SECTION 3 — STUDENTS SECTION */}
      <div>
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-semibold text-foreground">Students</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Showing students by priority
            </p>
          </div>

          <div className="text-[10px] sm:text-xs text-muted-foreground bg-white/5 border border-white/5 px-3 py-1.5 rounded-full font-medium">
            {stats.totalStudents} total enrolled
          </div>
        </div>

        <StudentGrid 
          initialStudents={students} 
          totalCount={studentData.total}
          initialHasMore={studentData.hasMore}
        />
      </div>
    </div>
  );
}
