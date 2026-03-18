"use client";

import { motion } from "framer-motion";
import {
  Clock,
  ExternalLink,
  Paperclip,
  Pencil,
  CheckCircle,
  RotateCcw,
  XCircle,
  CircleDashed,
} from "lucide-react";
import {
  cn,
  formatRelativeTime,
  getAvatarColor,
  getInitials,
  truncate,
} from "@/lib/utils";
import type { TaskSubmission } from "@/types";

interface SubmissionCardProps {
  submission: TaskSubmission;
  onReview: (submission: TaskSubmission) => void;
  index: number;
}

export default function SubmissionCard({
  submission,
  onReview,
  index,
}: SubmissionCardProps) {
  const status = submission.reviewStatus;
  const reviewedBy = submission.reviewer;

  // Status configuration
  const statusConfig = {
    PENDING: {
      color: "bg-amber-500",
      badgeText: "Pending Review",
      badgeStyle: "bg-amber-500/15 text-amber-400 border-amber-500/20",
      Icon: CircleDashed,
    },
    APPROVED: {
      color: "bg-emerald-500",
      badgeText: "Approved",
      badgeStyle: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
      Icon: CheckCircle,
    },
    REJECTED: {
      color: "bg-rose-500",
      badgeText: "Rejected",
      badgeStyle: "bg-rose-500/15 text-rose-400 border-rose-500/20",
      Icon: XCircle,
    },
    NEEDS_REVISION: {
      color: "bg-orange-500",
      badgeText: "Needs Revision",
      badgeStyle: "bg-orange-500/15 text-orange-400 border-orange-500/20",
      Icon: RotateCcw,
    },
  };

  const config =
    statusConfig[status as keyof typeof statusConfig] || statusConfig.PENDING;
  const StatusIcon = config.Icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="group relative overflow-hidden bg-white/[0.02] border border-white/[0.06] rounded-2xl p-5 pl-6 hover:bg-white/[0.04] transition-all duration-150"
    >
      {/* Left Accent Bar */}
      <div className={cn("absolute left-0 top-0 bottom-0 w-[3px]", config.color)} />

      {/* Top Row: Task Info & Status */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground line-clamp-1">
            {submission.task.title}
          </h3>
          <div className="flex flex-wrap items-center gap-2 mt-1.5">
            <span className="bg-indigo-500/10 text-indigo-400 text-[10px] font-medium px-2 py-0.5 rounded-md">
              Day {submission.task.dayNumber}
            </span>
            <span className="bg-white/5 text-muted-foreground text-[10px] px-2 py-0.5 rounded-md capitalize">
              {submission.task.taskType.toLowerCase().replace("_", " ")}
            </span>
            <span className="text-[10px] text-muted-foreground/60 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formatRelativeTime(submission.submittedAt)}
            </span>
          </div>
        </div>

        <div
          className={cn(
            "inline-flex items-center gap-1 text-[10px] font-medium px-2.5 py-1 rounded-full border border-transparent whitespace-nowrap self-start",
            config.badgeStyle
          )}
        >
          <StatusIcon className="w-3 h-3" />
          {config.badgeText}
        </div>
      </div>

      {/* Content Preview */}
      {submission.content && (
        <div className="mt-3 bg-white/[0.02] border border-white/5 rounded-lg p-3 text-sm text-muted-foreground line-clamp-2 font-normal leading-relaxed">
          {submission.content}
        </div>
      )}

      {/* Media Links Row */}
      {(submission.tiktokUrl || submission.videoUrl || submission.facebookUrl || submission.linkedinUrl || submission.fileUrl) && (
        <div className="flex flex-wrap items-center gap-2 mt-3">
          {submission.tiktokUrl && (
            <a
              href={submission.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-pink-500/10 hover:bg-pink-500/20 border border-pink-500/20 text-pink-400 text-[10px] font-medium px-2.5 py-1 rounded-full flex items-center gap-1.5 transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              TikTok Video
            </a>
          )}
          {submission.videoUrl && (
            <a
              href={submission.videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 text-[10px] font-medium px-2.5 py-1 rounded-full flex items-center gap-1.5 transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              View Video
            </a>
          )}
          {submission.facebookUrl && (
            <a
              href={submission.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-blue-600/10 hover:bg-blue-600/20 border border-blue-600/20 text-blue-500 text-[10px] font-medium px-2.5 py-1 rounded-full flex items-center gap-1.5 transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              Facebook
            </a>
          )}
          {submission.linkedinUrl && (
            <a
              href={submission.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-blue-700/10 hover:bg-blue-700/20 border border-blue-700/20 text-blue-600 text-[10px] font-medium px-2.5 py-1 rounded-full flex items-center gap-1.5 transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              LinkedIn
            </a>
          )}
          {submission.fileUrl && (
            <a
              href={submission.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 text-blue-400 text-[10px] font-medium px-2.5 py-1 rounded-full flex items-center gap-1.5 transition-colors"
            >
              <Paperclip className="w-3 h-3" />
              Attachment
            </a>
          )}
        </div>
      )}

      {/* Bottom Row: Reviewer Info & Actions */}
      <div className="mt-4 pt-3 border-t border-white/5 flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          {reviewedBy && (
            <>
              <div
                className={cn(
                  "w-5 h-5 rounded-md flex items-center justify-center text-white text-[8px] font-bold shrink-0 bg-gradient-to-br",
                  getAvatarColor(reviewedBy.displayName || reviewedBy.username)
                )}
              >
                {getInitials(reviewedBy.displayName || reviewedBy.username)}
              </div>
              <span className="text-[10px] text-muted-foreground/60 truncate">
                Reviewed by {reviewedBy.displayName || reviewedBy.username}
              </span>
              {submission.feedback && (
                <>
                  <div className="w-1 h-1 rounded-full bg-white/10 shrink-0" />
                  <span className="text-[10px] text-muted-foreground/50 italic truncate max-w-[150px] sm:max-w-xs">
                    "{truncate(submission.feedback, 30)}"
                  </span>
                </>
              )}
            </>
          )}
        </div>

        <div className="shrink-0 ml-auto">
          {status === "PENDING" ? (
            <button
              onClick={() => onReview(submission)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all duration-150 hover:scale-[1.02]"
            >
              <Pencil className="w-3 h-3" />
              Review Now
            </button>
          ) : (
            <button
              onClick={() => onReview(submission)}
              className="text-muted-foreground/50 hover:text-foreground text-xs font-medium transition-colors"
            >
              {status === "APPROVED" ? "Re-review" : "Update Review"}
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
