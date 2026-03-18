"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Clock,
  CheckCircle,
  XCircle,
  RotateCcw,
  Sparkles,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import {
  cn,
  getInitials,
  getAvatarColor,
  getTrialStatus,
  getDaysUntilExpiry,
  formatRelativeTime,
} from "@/lib/utils";
import type { StudentWithStats } from "@/types";

interface StudentCardProps {
  student: StudentWithStats;
  index: number;
}

export default function StudentCard({ student, index }: StudentCardProps) {
  const trialStatus = getTrialStatus(student);
  const name = student.displayName || student.username;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <Link
        href={`/dashboard/student/${student.id}`}
        className="group block bg-white/[0.02] border border-white/[0.06] rounded-2xl p-5 hover:bg-white/[0.04] hover:border-indigo-500/20 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-500/5 transition-all duration-200"
      >
        {/* Top Section */}
        <div className="flex justify-between items-start gap-3">
          <div className="flex items-center gap-3">
            {/* Avatar */}
            <div
              className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold bg-gradient-to-br",
                getAvatarColor(name)
              )}
            >
              {getInitials(name)}
            </div>

            {/* Identity */}
            <div className="min-w-0">
              <h4 className="text-sm font-semibold text-foreground truncate">
                {name}
              </h4>
              <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                <span className="text-xs text-muted-foreground">@{student.username}</span>
                {student.email && (
                  <>
                    <div className="w-1 h-1 rounded-full bg-white/20 shrink-0" />
                    <span className="text-xs text-muted-foreground truncate max-w-[120px]">
                      {student.email}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Status Badge */}
          <div className="shrink-0">
            {trialStatus === "premium" && (
              <span className="inline-flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-2 py-0.5 text-emerald-400 text-[10px] font-medium">
                <Sparkles className="w-2.5 h-2.5" />
                Premium
              </span>
            )}
            {trialStatus === "trial_active" && (
              <span className="inline-flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 rounded-full px-2 py-0.5 text-amber-400 text-[10px] font-medium">
                <Clock className="w-2.5 h-2.5" />
                Trial · {getDaysUntilExpiry(student.trialEndsAt)}d left
              </span>
            )}
            {trialStatus === "trial_expired" && (
              <span className="inline-flex items-center gap-1 bg-rose-500/10 border border-rose-500/20 rounded-full px-2 py-0.5 text-rose-400 text-[10px] font-medium">
                <AlertCircle className="w-2.5 h-2.5" />
                Trial Expired
              </span>
            )}
            {trialStatus === "no_trial" && (
              <span className="inline-flex items-center bg-slate-500/10 border border-slate-500/20 rounded-full px-2 py-0.5 text-slate-400 text-[10px] font-medium">
                No Trial
              </span>
            )}
          </div>
        </div>

        {/* Task Stats Row */}
        <div className="flex gap-2 mt-4 flex-wrap">
          <div
            className={cn(
              "flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium",
              student.pendingCount > 0
                ? "bg-amber-500/10 text-amber-400 border border-amber-500/20 shadow-[0_0_10px_rgba(245,158,11,0.05)]"
                : "bg-slate-500/5 text-slate-500"
            )}
          >
            <Clock className="w-2.5 h-2.5" />
            {student.pendingCount} Pending
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 text-xs font-medium">
            <CheckCircle className="w-2.5 h-2.5" />
            {student.approvedCount} Approved
          </div>

          {student.rejectedCount > 0 && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-400 text-xs font-medium">
              <XCircle className="w-2.5 h-2.5" />
              {student.rejectedCount} Rejected
            </div>
          )}

          {student.needsRevisionCount > 0 && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-orange-500/10 text-orange-400 text-xs font-medium">
              <RotateCcw className="w-2.5 h-2.5" />
              {student.needsRevisionCount} Revision
            </div>
          )}
        </div>

        {/* Bottom Section */}
        <div className="flex justify-between items-center mt-4 border-t border-white/5 pt-3">
          <div className="flex items-center gap-1.5 text-xs">
            {student.lastSubmittedAt ? (
              <>
                <Clock className="w-3 h-3 text-muted-foreground/50" />
                <span className="text-muted-foreground/70">
                  Last submitted {formatRelativeTime(student.lastSubmittedAt)}
                </span>
              </>
            ) : (
              <span className="text-muted-foreground/50 italic">No submissions yet</span>
            )}
          </div>

          <div
            className={cn(
              "flex items-center gap-1 text-xs font-medium transition-colors",
              student.pendingCount > 0
                ? "text-indigo-400"
                : "text-muted-foreground/50"
            )}
          >
            <span>{student.pendingCount > 0 ? "Review Tasks" : "View Details"}</span>
            <ArrowRight className="w-3 h-3 transition-transform duration-200 group-hover:translate-x-1" />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
