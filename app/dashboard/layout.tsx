import { requireReviewerSession } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { getDashboardStats } from "@/actions/review";
import type { ReviewerSession } from "@/types";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [session, statsResult] = await Promise.all([
    requireReviewerSession(),
    getDashboardStats()
  ]);

  const reviewerSession = session as unknown as ReviewerSession;
  const pendingCount = statsResult.data?.pendingReviews ?? 0;

  return (
    <DashboardShell session={reviewerSession} pendingCount={pendingCount}>
      {children}
    </DashboardShell>
  );
}
