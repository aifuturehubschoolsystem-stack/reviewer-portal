"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  X,
  CheckCircle,
  RotateCcw,
  XCircle,
  Sparkles,
  Loader2,
} from "lucide-react";
import confetti from "canvas-confetti";
import { toast } from "sonner";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn, formatRelativeTime } from "@/lib/utils";
import { reviewTaskAction } from "@/actions/review";
import type { TaskSubmission, ReviewDecision } from "@/types";

interface ReviewModalProps {
  submission: TaskSubmission | null;
  studentName?: string;
  isOpen: boolean;
  onClose: () => void;
  onReviewComplete: () => void;
}

const templates = [
  "Great work! Keep it up.",
  "Please resubmit with a working link.",
  "Add more detail to your reflection.",
  "Wrong platform used — please repost.",
  "Excellent creativity and effort!",
  "The content doesn't match the task requirements.",
  "Good effort but needs more depth.",
];

export default function ReviewModal({
  submission,
  studentName,
  isOpen,
  onClose,
  onReviewComplete,
}: ReviewModalProps) {
  const router = useRouter();
  
  const [decision, setDecision] = useState<ReviewDecision | null>(null);
  const [feedback, setFeedback] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Reset state when closing/opening
  const handleClose = () => {
    setDecision(null);
    setFeedback("");
    setIsSuccess(false);
    onClose();
  };

  const handleSubmit = async () => {
    if (!decision || !submission) return;
    setIsSubmitting(true);

    try {
      const result = await reviewTaskAction({
        userTaskId: submission.id,
        decision,
        feedback: feedback.trim() || undefined,
      });

      if (result.success) {
        setIsSubmitting(false);
        setIsSuccess(true);

        if (decision === "APPROVED") {
          confetti({
            particleCount: 80,
            spread: 60,
            origin: { y: 0.6 },
            colors: ["#10b981", "#34d399", "#6ee7b7"],
          });
        }

        setTimeout(() => {
          onReviewComplete();
          handleClose();
          router.refresh();
        }, 1000);
      } else {
        setIsSubmitting(false);
        toast.error(result.error || "Failed to submit review");
      }
    } catch (error) {
      setIsSubmitting(false);
      toast.error("An error occurred. Please try again.");
    }
  };

  if (!submission) return null;

  const charCount = feedback.length;
  const isSubmitDisabled =
    !decision ||
    isSubmitting ||
    ((decision === "REJECTED" || decision === "NEEDS_REVISION") &&
      feedback.trim().length < 10);

  const platforms = [
    {
      id: "tiktok",
      name: "TikTok",
      url: submission.tiktokUrl,
      icon: "🎵",
      color: "from-[#ff0050] to-[#00f2ea]",
      bg: "bg-[#ff0050]/20",
      border: "border-[#ff0050]/30",
      text: "text-[#fe2c55]"
    },
    {
      id: "youtube",
      name: "YouTube",
      url: submission.videoUrl,
      icon: "▶",
      color: "bg-[#FF0000]",
      bg: "bg-[#FF0000]/20",
      border: "border-[#FF0000]/30",
      text: "text-[#FF0000]"
    },
    {
      id: "facebook",
      name: "Facebook",
      url: submission.facebookUrl,
      icon: "f",
      color: "bg-[#1877F2]",
      bg: "bg-[#1877F2]/20",
      border: "border-[#1877F2]/30",
      text: "text-[#1877F2]"
    },
    {
      id: "linkedin",
      name: "LinkedIn",
      url: submission.linkedinUrl,
      icon: "in",
      color: "bg-[#0A66C2]",
      bg: "bg-[#0A66C2]/20",
      border: "border-[#0A66C2]/30",
      text: "text-[#0A66C2]"
    },
    {
      id: "file",
      name: "File Attachment",
      url: submission.fileUrl,
      icon: "📎",
      color: "bg-gray-500",
      bg: "bg-gray-500/20",
      border: "border-gray-500/30",
      text: "text-gray-400"
    }
  ].filter(p => p.url);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="max-w-2xl p-0 bg-[#0d0d12] border-white/10 overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* MODAL HEADER — Sticky Top */}
        <div className="sticky top-0 z-10 bg-[#0d0d12]/80 backdrop-blur-md border-b border-white/10 px-6 py-4 flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <h2 className="text-lg font-bold text-white leading-tight">
                {submission.task.title}
              </h2>
              <span className="shrink-0 bg-indigo-500/10 text-indigo-400 text-[10px] font-bold px-2 py-0.5 rounded-md border border-indigo-500/20">
                DAY {submission.task.dayNumber}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="font-medium text-white/70">{studentName || "Student"}</span>
              <span className="w-1 h-1 rounded-full bg-white/20" />
              <span>{formatRelativeTime(submission.submittedAt)}</span>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-all"
          >
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        {/* SCROLLABLE CONTENT AREA */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
          {/* SUBMITTED LINKS SECTION */}
          <div className="mb-8">
            <h3 className="text-xs font-bold tracking-wider text-muted-foreground uppercase mb-3 px-1">
              SUBMITTED LINKS
            </h3>
            
            {platforms.length > 0 ? (
              <div className="space-y-3">
                {platforms.map((platform) => (
                  <a
                    key={platform.id}
                    href={platform.url!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 bg-white/[0.05] border border-white/[0.1] rounded-xl p-[14px] hover:bg-white/10 hover:border-white/20 transition-all group no-underline"
                  >
                    {/* Platform Icon Circle */}
                    <div className={cn(
                      "w-12 h-12 rounded-full flex items-center justify-center shrink-0 text-white font-bold text-xl shadow-lg",
                      platform.id === 'tiktok' ? `bg-gradient-to-br ${platform.color}` : platform.color
                    )}>
                      {platform.icon}
                    </div>
                    
                    {/* Link Info */}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-white text-sm mb-0.5">
                        {platform.name}
                      </p>
                      <p className="text-xs text-muted-foreground truncate max-w-[240px]">
                        {platform.url}
                      </p>
                    </div>

                    {/* Open Button */}
                    <div className={cn(
                      "px-3 py-1.5 rounded-lg text-xs font-medium border transition-all opacity-80 group-hover:opacity-100",
                      platform.bg,
                      platform.border,
                      platform.text
                    )}>
                      Open →
                    </div>
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm italic px-1">
                No links submitted
              </p>
            )}
          </div>

          {/* SUBMISSION CONTENT (NOTES) */}
          {submission.content && (
            <div className="mb-8">
              <h3 className="text-xs font-bold tracking-wider text-muted-foreground uppercase mb-2 px-1">
                NOTES
              </h3>
              <div className="bg-white/[0.03] border border-white/10 rounded-xl p-4 text-sm text-white/80 leading-relaxed max-h-[120px] overflow-y-auto custom-scrollbar">
                {submission.content}
              </div>
            </div>
          )}

          <div className="border-t border-white/10 my-6" />

          {/* YOUR DECISION */}
          <div className="mb-8">
            <h3 className="text-xs font-bold tracking-wider text-muted-foreground uppercase mb-3 px-1">
              YOUR DECISION
            </h3>
            <div className="space-y-2.5">
              <button
                onClick={() => setDecision("APPROVED")}
                className={cn(
                  "w-full h-11 rounded-xl flex items-center justify-start gap-3 px-4 text-sm font-medium transition-all duration-150 border",
                  decision === "APPROVED"
                    ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.1)]"
                    : "bg-emerald-500/5 border-emerald-500/10 text-emerald-400/70 hover:bg-emerald-500/10 hover:border-emerald-500/20"
                )}
              >
                <CheckCircle className="w-4 h-4" />
                Approve Submission
              </button>

              <button
                onClick={() => setDecision("NEEDS_REVISION")}
                className={cn(
                  "w-full h-11 rounded-xl flex items-center justify-start gap-3 px-4 text-sm font-medium transition-all duration-150 border",
                  decision === "NEEDS_REVISION"
                    ? "bg-amber-500/20 border-amber-500/40 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.1)]"
                    : "bg-amber-500/5 border-amber-500/10 text-amber-400/70 hover:bg-amber-500/10 hover:border-amber-500/20"
                )}
              >
                <RotateCcw className="w-4 h-4" />
                Request Revision
              </button>

              <button
                onClick={() => setDecision("REJECTED")}
                className={cn(
                  "w-full h-11 rounded-xl flex items-center justify-start gap-3 px-4 text-sm font-medium transition-all duration-150 border",
                  decision === "REJECTED"
                    ? "bg-rose-500/20 border-rose-500/40 text-rose-300 shadow-[0_0_15px_rgba(244,63,94,0.1)]"
                    : "bg-rose-500/5 border-rose-500/10 text-rose-400/70 hover:bg-rose-500/10 hover:border-rose-500/20"
                )}
              >
                <XCircle className="w-4 h-4" />
                Reject Submission
              </button>
            </div>
          </div>

          {/* FEEDBACK SECTION */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2 px-1">
              <span className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                FEEDBACK
              </span>

              <Popover>
                <PopoverTrigger className="text-[10px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-semibold transition-colors border-none bg-transparent cursor-pointer p-0">
                  <Sparkles className="w-3 h-3" />
                  Quick templates
                </PopoverTrigger>
                <PopoverContent
                  align="end"
                  sideOffset={8}
                  className="w-64 p-2 bg-[#16161c] border-white/10 rounded-xl shadow-xl"
                >
                  <div className="space-y-1">
                    {templates.map((tpl, i) => (
                      <button
                        key={i}
                        onClick={() => setFeedback(tpl)}
                        className="w-full text-left px-3 py-2 text-[11px] text-muted-foreground hover:bg-white/5 hover:text-foreground rounded-lg transition-colors"
                      >
                        {tpl}
                      </button>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder={
                decision === "APPROVED" || !decision
                  ? "Describe what was great or how to improve..."
                  : "Explain clearly what needs to be changed..."
              }
              className="w-full min-h-[100px] bg-white/[0.03] border border-white/10 focus:border-indigo-500/40 rounded-xl p-3 text-sm resize-none text-white placeholder:text-muted-foreground/30 focus:outline-none transition-colors custom-scrollbar"
            />
            <div className="text-right mt-1.5 text-[10px] text-muted-foreground/30 font-medium">
              {charCount}/500 characters
            </div>
          </div>
        </div>

        {/* SUBMIT BUTTON — Sticky Bottom */}
        <div className="sticky bottom-0 z-10 bg-[#0d0d12] border-t border-white/10 p-4 shrink-0">
          <button
            onClick={handleSubmit}
            disabled={isSubmitDisabled}
            className={cn(
              "w-full h-12 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all duration-300 shadow-lg",
              !decision
                ? "bg-white/5 text-muted-foreground cursor-not-allowed border border-white/5"
                : isSuccess
                ? "bg-emerald-600 text-white"
                : isSubmitting
                ? "bg-indigo-600/80 text-white/80 cursor-wait"
                : isSubmitDisabled
                ? "bg-indigo-600/50 text-white/50 cursor-not-allowed"
                : "bg-indigo-600 hover:bg-indigo-500 text-white hover:shadow-indigo-500/25 active:scale-[0.98]"
            )}
          >
            {!decision ? (
              "Select a decision above"
            ) : isSuccess ? (
              <>
                <CheckCircle className="w-4 h-4" />
                Review Submitted!
              </>
            ) : isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Review"
            )}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
