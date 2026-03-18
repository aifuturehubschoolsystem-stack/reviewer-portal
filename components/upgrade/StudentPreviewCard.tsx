"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Crown, 
  Clock, 
  AlertCircle, 
  CheckCircle, 
  Calendar, 
  Info,
  Check,
  XCircle,
  Loader2
} from "lucide-react"
import confetti from "canvas-confetti"
import { toast } from "sonner"
import { 
  cn, 
  getInitials, 
  getAvatarColor, 
  getTrialStatus, 
  getDaysUntilExpiry,
  formatDate,
  formatRelativeTime
} from "@/lib/utils"
import type { StudentWithStats } from "@/types"
import { upgradeStudentAction } from "@/actions/upgrade"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface StudentPreviewCardProps {
  student: StudentWithStats
  onUpgradeComplete: (studentName: string) => void
}

export default function StudentPreviewCard({ 
  student, 
  onUpgradeComplete 
}: StudentPreviewCardProps) {
  const [isUpgrading, setIsUpgrading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)

  const trialStatus = getTrialStatus(student)
  const name = student.displayName || student.username
  const daysLeft = getDaysUntilExpiry(student.trialEndsAt)
  const totalTrialDays = 3
  const daysElapsed = Math.max(0, totalTrialDays - daysLeft)
  const progress = Math.min(100, (daysElapsed / totalTrialDays) * 100)

  async function handleUpgrade() {
    setIsUpgrading(true)
    
    try {
      const result = await upgradeStudentAction(student.id)
      
      if (!result.success) {
        setIsUpgrading(false)
        setShowConfirmDialog(false)
        toast.error(result.error || "Upgrade failed")
        return
      }
      
      setIsUpgrading(false)
      setIsSuccess(true)
      setShowConfirmDialog(false)
      
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.5 },
        colors: ['#f59e0b', '#fbbf24', '#fcd34d', '#f97316', '#ffffff']
      })
      
      onUpgradeComplete(result.data!.studentName)
    } catch (err) {
      setIsUpgrading(false)
      setShowConfirmDialog(false)
      toast.error("An unexpected error occurred")
    }
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, x: 20, scale: 0.98 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="bg-white/[0.02] border border-white/[0.06] rounded-2xl overflow-hidden backdrop-blur-xl relative"
      >
        {/* Top Accent Strip */}
        <motion.div 
          className="h-[3px] w-full bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500"
          animate={{ backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          style={{ backgroundSize: "200% 100%" }}
        />

        <div className="p-6">
          {/* Student Identity */}
          <div className="flex items-start gap-4">
            <div className={cn(
              "w-14 h-14 rounded-2xl flex items-center justify-center text-white text-lg font-bold shadow-2xl bg-gradient-to-br",
              getAvatarColor(name)
            )}>
              {getInitials(name)}
            </div>
            
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-bold text-white truncate">{name}</h3>
              <p className="text-sm text-muted-foreground">@{student.username}</p>
              <p className="text-sm text-muted-foreground/70 truncate mt-0.5">{student.email}</p>
              
              <div className="flex items-center gap-2 mt-2">
                <Calendar className="w-3 h-3 text-muted-foreground/40" />
                <span className="text-xs text-muted-foreground/60">Joined {formatDate(student.createdAt)}</span>
              </div>
            </div>
          </div>

          <div className="border-t border-white/5 my-5" />

          {/* Trial Status Section */}
          <div>
            <div className="text-xs font-medium text-muted-foreground/60 uppercase tracking-wider mb-3">
              Trial Status
            </div>
            
            <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-4">
              {trialStatus === "premium" ? (
                <div className="flex items-start gap-3">
                  <Crown className="w-6 h-6 text-emerald-400 shrink-0" />
                  <div>
                    <p className="text-emerald-400 font-semibold text-sm">Premium Member</p>
                    <p className="text-emerald-400/60 text-xs mt-1">This student already has premium access</p>
                  </div>
                </div>
              ) : trialStatus === "trial_active" ? (
                <div>
                  <div className="flex items-center gap-3">
                    <Clock className="w-6 h-6 text-amber-400" />
                    <p className="text-amber-400 font-semibold text-sm">Trial Active</p>
                  </div>
                  
                  <div className="mt-2 flex items-baseline gap-1.5">
                    <span className="text-xs text-muted-foreground/60">Expires in</span>
                    <span className="text-2xl font-bold text-amber-400 tabular-nums">{daysLeft}</span>
                    <span className="text-xs text-amber-400/70">days</span>
                  </div>
                  
                  <div className="mt-3">
                    <div className="h-1.5 bg-white/5 rounded-full w-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.5, ease: "easeOut" }}
                        className="h-full bg-gradient-to-r from-amber-500 to-amber-400 rounded-full"
                      />
                    </div>
                  </div>
                  
                  <p className="text-xs text-muted-foreground/50 mt-2">
                    Started {formatDate(student.trialStartedAt)}
                  </p>
                </div>
              ) : trialStatus === "trial_expired" ? (
                <div>
                  <div className="flex items-center gap-3 text-rose-400">
                    <AlertCircle className="w-6 h-6" />
                    <p className="font-semibold text-sm">Trial Expired</p>
                  </div>
                  <p className="text-xs text-rose-400/60 mt-1">Expired {formatRelativeTime(student.trialEndsAt!)}</p>
                  
                  <div className="mt-3 bg-rose-500/5 border border-rose-500/10 rounded-lg p-3 text-xs text-rose-300/80 leading-relaxed">
                    Trial has expired. Upgrade to restore full program access.
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 text-slate-400">
                  <Clock className="w-6 h-6" />
                  <div>
                    <p className="font-semibold text-sm">No Trial</p>
                    <p className="text-xs text-muted-foreground/50 mt-1">No trial period has been set</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Progress Stats */}
          <div className="mt-5">
            <div className="text-xs font-medium text-muted-foreground/60 uppercase tracking-wider mb-3">
              Progress
            </div>
            <div className="flex gap-2 flex-wrap">
              <div className="px-3 py-1.5 rounded-full bg-white/5 border border-white/5 text-xs text-foreground">
                {student.totalSubmissions} Submissions
              </div>
              <div className="px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 flex items-center gap-1.5">
                <CheckCircle className="w-3 h-3" />
                {student.approvedCount} Approved
              </div>
              <div className="px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-xs text-amber-400 flex items-center gap-1.5">
                <Clock className="w-3 h-3" />
                {student.pendingCount} Pending
              </div>
              {student.rejectedCount > 0 && (
                <div className="px-3 py-1.5 rounded-full bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400 flex items-center gap-1.5">
                  <XCircle className="w-3 h-3" />
                  {student.rejectedCount} Rejected
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-white/5 my-5" />

          {/* Upgrade Action Section */}
          <AnimatePresence mode="wait">
            {isSuccess ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center"
              >
                <div className="relative inline-block">
                  <motion.div 
                    className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-[0_0_40px_rgba(245,158,11,0.4)]"
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 0.5 }}
                  >
                    <Crown className="w-8 h-8 text-white" />
                  </motion.div>
                </div>
                <h4 className="text-xl font-bold text-white mt-4">Premium Activated!</h4>
                <p className="text-sm text-muted-foreground mt-2">
                  {name} now has full premium access.
                </p>
                <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium px-4 py-2 rounded-full mt-4">
                  <CheckCircle className="w-4 h-4" />
                  Upgrade Successful
                </div>
              </motion.div>
            ) : trialStatus === "premium" ? (
              <div className="flex items-center gap-3 p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-xl">
                <CheckCircle className="w-5 h-5 text-emerald-400" />
                <div>
                  <p className="text-emerald-400 text-sm font-semibold">Already Premium</p>
                  <p className="text-emerald-400/60 text-[10px] mt-0.5">This student already has full access</p>
                </div>
              </div>
            ) : (
              <div key="action">
                <button
                  onClick={() => setShowConfirmDialog(true)}
                  className="w-full h-14 rounded-xl relative overflow-hidden group transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] hover:brightness-110"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-amber-500 to-orange-500" />
                  
                  {/* Animated Shine Effect */}
                  <motion.div 
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-12"
                    animate={{ x: ["-100%", "200%"] }}
                    transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
                  />
                  
                  <div className="relative z-10 flex items-center justify-center gap-3 text-white">
                    <Crown className="w-5 h-5" />
                    <div className="text-left">
                      <p className="font-bold text-sm leading-tight">Upgrade to Premium</p>
                      <p className="text-white/70 text-[10px]">Grants immediate full access</p>
                    </div>
                  </div>
                </button>
                
                <div className="flex items-start gap-2 mt-3">
                  <Info className="w-3 h-3 text-muted-foreground/40 shrink-0 mt-0.5" />
                  <p className="text-xs text-muted-foreground/50 leading-relaxed">
                    This action grants permanent premium access. The student will be notified and can access all program content immediately.
                  </p>
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Confirmation Dialog */}
      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent className="bg-[#111118] border border-white/10 rounded-2xl max-w-md">
          <AlertDialogHeader>
            <div className="mx-auto w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center mb-4">
              <Crown className="w-6 h-6 text-amber-400" />
            </div>
            <AlertDialogTitle className="text-lg font-bold text-white text-center">Confirm Upgrade</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground text-sm text-center">
              You are about to upgrade <span className="font-semibold text-white">{name}</span> to premium access. This will:
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="my-4 space-y-2">
            {[
              "Remove all trial restrictions",
              "Grant immediate full program access",
              "Mark account as permanently premium"
            ].map((benefit, i) => (
              <div key={i} className="flex items-center gap-3">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-sm text-foreground/80">{benefit}</span>
              </div>
            ))}
          </div>

          <AlertDialogFooter className="flex gap-3">
            <AlertDialogCancel 
              disabled={isUpgrading}
              className="flex-1 h-10 rounded-xl bg-white/5 border-none hover:bg-white/10 text-muted-foreground text-sm m-0"
            >
              Cancel
            </AlertDialogCancel>
            <button
              disabled={isUpgrading}
              onClick={handleUpgrade}
              className="flex-1 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white font-semibold text-sm flex items-center justify-center gap-2 hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isUpgrading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Upgrading...</span>
                </>
              ) : (
                <>
                  <Crown className="w-4 h-4" />
                  <span>Yes, Upgrade</span>
                </>
              )}
            </button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
