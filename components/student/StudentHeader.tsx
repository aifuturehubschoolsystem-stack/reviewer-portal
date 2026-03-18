"use client";

import Link from "next/link";
import { format } from "date-fns";
import { Crown, Calendar } from "lucide-react";
import {
  cn,
  getInitials,
  getAvatarColor,
  getTrialStatus,
  getDaysUntilExpiry,
} from "@/lib/utils";
import type { StudentWithStats } from "@/types";

interface StudentHeaderProps {
  student: StudentWithStats;
}

export default function StudentHeader({ student }: StudentHeaderProps) {
  const trialStatus = getTrialStatus(student);
  const name = student.displayName || student.username;

  return (
    <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6 mb-6">
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
        {/* Left Section */}
        <div className="flex items-start gap-4">
          <div
            className={cn(
              "w-16 h-16 rounded-2xl flex items-center justify-center text-white text-xl font-bold bg-gradient-to-br shadow-[0_0_20px_rgba(255,255,255,0.1)]",
              getAvatarColor(name)
            )}
          >
            {getInitials(name)}
          </div>
          
          <div>
            <h1 className="text-xl font-bold text-foreground">{name}</h1>
            
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <span className="text-sm text-muted-foreground">@{student.username}</span>
              {student.email && (
                <>
                  <div className="w-1 h-1 rounded-full bg-white/20 shrink-0" />
                  <span className="text-sm text-muted-foreground truncate max-w-[200px]">
                    {student.email}
                  </span>
                </>
              )}
            </div>
            
            <div className="flex items-center gap-1.5 mt-1">
              <Calendar className="w-3 h-3 text-muted-foreground/50" />
              <span className="text-xs text-muted-foreground/70">
                Joined {format(new Date(student.createdAt), "MMM d, yyyy")}
              </span>
            </div>
          </div>
        </div>

        {/* Right Section */}
        <div className="flex flex-row md:flex-col items-start gap-3 flex-wrap">
          <div className="w-full">
            {trialStatus === "premium" && (
              <span className="inline-flex items-center bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-lg text-emerald-400 text-xs font-medium">
                <Crown className="w-3 h-3 mr-1.5" />
                Premium Member
              </span>
            )}
            {trialStatus === "trial_active" && (
              <span className="inline-flex items-center bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-lg text-amber-400 text-xs font-medium">
                Trial · {getDaysUntilExpiry(student.trialEndsAt)} days left
              </span>
            )}
            {trialStatus === "trial_expired" && (
              <span className="inline-flex items-center bg-rose-500/10 border border-rose-500/20 px-3 py-1.5 rounded-lg text-rose-400 text-xs font-medium">
                Trial Expired
              </span>
            )}
            {trialStatus === "no_trial" && (
              <span className="inline-flex items-center bg-slate-500/10 border border-slate-500/20 px-3 py-1.5 rounded-lg text-slate-400 text-xs font-medium">
                No Trial
              </span>
            )}
          </div>

          {!student.isPremium && (
            <Link
              href={`/dashboard/upgrade?student=${student.id}`}
              className="inline-flex items-center gap-1.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-400 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150"
            >
              <Crown className="w-3 h-3" />
              Upgrade to Premium
            </Link>
          )}
        </div>
      </div>

      {/* Stats Row */}
      <div className="mt-5 pt-5 border-t border-white/5 flex flex-wrap gap-6 items-center">
        <div className="flex flex-col">
          <span className="text-xl font-bold text-foreground tabular-nums">
            {student.totalSubmissions}
          </span>
          <span className="text-xs text-muted-foreground mt-0.5">Total Submissions</span>
        </div>
        
        <div className="w-px h-8 bg-white/10" />
        
        <div className="flex flex-col">
          <span
            className={cn(
              "text-xl font-bold tabular-nums",
              student.pendingCount > 0 ? "text-amber-400" : "text-foreground"
            )}
          >
            {student.pendingCount}
          </span>
          <span className="text-xs text-muted-foreground mt-0.5">Pending Review</span>
        </div>
        
        <div className="w-px h-8 bg-white/10" />
        
        <div className="flex flex-col">
          <span
            className={cn(
              "text-xl font-bold tabular-nums",
              student.approvedCount > 0 ? "text-emerald-400" : "text-foreground"
            )}
          >
            {student.approvedCount}
          </span>
          <span className="text-xs text-muted-foreground mt-0.5">Approved</span>
        </div>
        
        <div className="w-px h-8 bg-white/10" />
        
        <div className="flex flex-col">
          <span
            className={cn(
              "text-xl font-bold tabular-nums",
              student.rejectedCount > 0 ? "text-rose-400" : "text-foreground"
            )}
          >
            {student.rejectedCount}
          </span>
          <span className="text-xs text-muted-foreground mt-0.5">Rejected</span>
        </div>
      </div>
    </div>
  );
}
