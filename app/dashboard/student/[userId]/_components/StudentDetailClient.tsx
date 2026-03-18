"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, FileText, Calendar as CalendarIcon, FileX } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import StudentHeader from "@/components/student/StudentHeader";
import SubmissionCard from "@/components/student/SubmissionCard";
import ReviewModal from "@/components/student/ReviewModal";
import AttendanceHeatmap from "@/components/student/AttendanceHeatmap";
import AttendanceTable from "@/components/student/AttendanceTable";
import { cn } from "@/lib/utils";
import type { StudentWithStats, TaskSubmission, AttendanceRecord } from "@/types";

interface StudentDetailClientProps {
  student: StudentWithStats;
  initialSubmissions: TaskSubmission[];
  attendance: AttendanceRecord[];
}

type FilterStatus = "all" | "PENDING" | "APPROVED" | "REJECTED" | "NEEDS_REVISION";

export default function StudentDetailClient({
  student,
  initialSubmissions,
  attendance,
}: StudentDetailClientProps) {
  // We use initialSubmissions to populate the initial state,
  // but rely on Next.js router.refresh() inside the ReviewModal
  // to fetch fresh data after a review is completed.
  const submissions = initialSubmissions;

  const [activeFilter, setActiveFilter] = useState<FilterStatus>("all");
  const [reviewModal, setReviewModal] = useState<{
    isOpen: boolean;
    submission: TaskSubmission | null;
  }>({ isOpen: false, submission: null });

  const filteredSubmissions = submissions.filter(
    (s) => activeFilter === "all" || s.reviewStatus === activeFilter
  );

  return (
    <div className="pb-10">
      {/* Back Link */}
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 mb-6 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
        Back to Dashboard
      </Link>

      <StudentHeader student={student} />

      <Tabs defaultValue="submissions" className="w-full">
        <TabsList className="bg-white/[0.03] border border-white/10 rounded-xl p-1 mb-6">
          <TabsTrigger
            value="submissions"
            className="rounded-lg data-[state=active]:bg-white/10 data-[state=active]:text-foreground text-muted-foreground flex items-center gap-2 px-4 py-2"
          >
            <FileText className="w-3.5 h-3.5" />
            Submissions ({student.totalSubmissions})
          </TabsTrigger>
          <TabsTrigger
            value="attendance"
            className="rounded-lg data-[state=active]:bg-white/10 data-[state=active]:text-foreground text-muted-foreground flex items-center gap-2 px-4 py-2"
          >
            <CalendarIcon className="w-3.5 h-3.5" />
            Attendance (30 days)
          </TabsTrigger>
        </TabsList>

        <TabsContent value="submissions">
          {/* Filter Bar */}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <button
              onClick={() => setActiveFilter("all")}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 flex items-center gap-1.5",
                activeFilter === "all"
                  ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                  : "bg-white/5 text-muted-foreground hover:bg-white/10 border border-transparent"
              )}
            >
              All Data
              <span className="bg-white/10 text-foreground px-1.5 py-0.5 rounded-md text-[10px]">
                {student.totalSubmissions}
              </span>
            </button>

            <button
              onClick={() => setActiveFilter("PENDING")}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 flex items-center gap-1.5",
                activeFilter === "PENDING"
                  ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                  : "bg-white/5 text-muted-foreground hover:bg-white/10 border border-transparent"
              )}
            >
              Pending
              <span
                className={cn(
                  "px-1.5 py-0.5 rounded-md text-[10px]",
                  student.pendingCount > 0
                    ? "bg-amber-500/20 text-amber-400"
                    : "bg-white/10 text-muted-foreground"
                )}
              >
                {student.pendingCount}
              </span>
            </button>

            <button
              onClick={() => setActiveFilter("APPROVED")}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 flex items-center gap-1.5",
                activeFilter === "APPROVED"
                  ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                  : "bg-white/5 text-muted-foreground hover:bg-white/10 border border-transparent"
              )}
            >
              Approved
              <span
                className={cn(
                  "px-1.5 py-0.5 rounded-md text-[10px]",
                  student.approvedCount > 0
                    ? "bg-emerald-500/20 text-emerald-400"
                    : "bg-white/10 text-muted-foreground"
                )}
              >
                {student.approvedCount}
              </span>
            </button>

            <button
              onClick={() => setActiveFilter("REJECTED")}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 flex items-center gap-1.5",
                activeFilter === "REJECTED"
                  ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                  : "bg-white/5 text-muted-foreground hover:bg-white/10 border border-transparent"
              )}
            >
              Rejected
              <span
                className={cn(
                  "px-1.5 py-0.5 rounded-md text-[10px]",
                  student.rejectedCount > 0
                    ? "bg-rose-500/20 text-rose-400"
                    : "bg-white/10 text-muted-foreground"
                )}
              >
                {student.rejectedCount}
              </span>
            </button>

            <button
              onClick={() => setActiveFilter("NEEDS_REVISION")}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 flex items-center gap-1.5",
                activeFilter === "NEEDS_REVISION"
                  ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                  : "bg-white/5 text-muted-foreground hover:bg-white/10 border border-transparent"
              )}
            >
              Needs Revision
              <span
                className={cn(
                  "px-1.5 py-0.5 rounded-md text-[10px]",
                  student.needsRevisionCount > 0
                    ? "bg-orange-500/20 text-orange-400"
                    : "bg-white/10 text-muted-foreground"
                )}
              >
                {student.needsRevisionCount}
              </span>
            </button>
          </div>

          {/* Submissions List */}
          <div className="space-y-3">
            {filteredSubmissions.length === 0 ? (
              <div className="py-12 flex flex-col items-center justify-center text-center">
                <FileX className="w-10 h-10 text-muted-foreground/20 mb-3" />
                <p className="text-sm text-muted-foreground/40">
                  No {activeFilter !== "all" ? activeFilter.toLowerCase().replace("_", " ") : ""}{" "}
                  submissions
                </p>
              </div>
            ) : (
              filteredSubmissions.map((sub, idx) => (
                <SubmissionCard
                  key={sub.id}
                  submission={sub}
                  index={idx}
                  onReview={(s) => setReviewModal({ isOpen: true, submission: s })}
                />
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="attendance" className="space-y-6">
          <AttendanceHeatmap records={attendance} />
          <AttendanceTable records={attendance} />
        </TabsContent>
      </Tabs>

      <ReviewModal
        isOpen={reviewModal.isOpen}
        submission={reviewModal.submission}
        studentName={student.displayName || student.username}
        onClose={() => setReviewModal({ isOpen: false, submission: null })}
        onReviewComplete={() => {
          // Re-fetch data or rely on router.refresh() inside ReviewModal
        }}
      />
    </div>
  );
}
