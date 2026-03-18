"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Users, 
  Search, 
  Shield, 
  Crown, 
  CheckSquare, 
  UserMinus, 
  AlertTriangle,
  Lock,
  X
} from "lucide-react"
import { toast } from "sonner"
import { 
  cn, 
  getInitials, 
  getAvatarColor, 
  formatDate 
} from "@/lib/utils"
import { removeFacilitatorAction } from "@/actions/facilitators"
import type { FacilitatorMember } from "@/types"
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

interface FacilitatorListProps {
  facilitators: FacilitatorMember[]
  currentUserId: string
  onRemoved: (id: string) => void
}

export default function FacilitatorList({ facilitators, currentUserId, onRemoved }: FacilitatorListProps) {
  const [confirmRemove, setConfirmRemove] = useState<FacilitatorMember | null>(null)
  const [isRemoving, setIsRemoving] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  const filtered = facilitators.filter(f =>
    f.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (f.displayName || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (f.email || "").toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleRemove = async () => {
    if (!confirmRemove) return
    setIsRemoving(true)
    
    const result = await removeFacilitatorAction(confirmRemove.id)
    
    if (!result.success) {
      setIsRemoving(false)
      setConfirmRemove(null)
      toast.error(result.error || "Failed to remove")
      return
    }
    
    setIsRemoving(false)
    setConfirmRemove(null)
    toast.success(`${confirmRemove.displayName || confirmRemove.username}'s access removed`)
    onRemoved(confirmRemove.id)
  }

  return (
    <div className="space-y-4">
      {/* List Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Team Members</h3>
          <p className="text-sm text-muted-foreground mt-0.5">
            {facilitators.length} active member{facilitators.length !== 1 ? 's' : ''}
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
          <input 
            type="text"
            placeholder="Search members..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 h-9 bg-white/[0.03] border border-white/10 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500/50 transition-all"
          />
        </div>
      </div>

      {/* Member Cards */}
      <div className="grid grid-cols-1 gap-3">
        <AnimatePresence mode="popLayout">
          {filtered.length > 0 ? (
            filtered.map((f) => {
              const isMe = currentUserId === f.id
              const name = f.displayName || f.username
              return (
                <motion.div
                  key={f.id}
                  layout
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10, scale: 0.98 }}
                  className={cn(
                    "bg-white/[0.02] border rounded-2xl p-4 flex items-center gap-4 transition-all duration-200 group",
                    isMe ? "border-indigo-500/20 bg-indigo-500/[0.02]" : "border-white/5"
                  )}
                >
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold bg-gradient-to-br",
                    getAvatarColor(name)
                  )}>
                    {getInitials(name)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-foreground truncate">{name}</p>
                      {isMe && (
                        <span className="bg-indigo-500/15 text-indigo-400 text-[10px] px-2 py-0.5 rounded-md font-medium">You</span>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-muted-foreground/60 truncate">@{f.username}</span>
                      <span className="w-1 h-1 rounded-full bg-white/10" />
                      <span className="text-xs text-muted-foreground/40 truncate max-w-[120px] sm:max-w-none">{f.email}</span>
                    </div>

                    <div className="flex items-center gap-3 mt-2">
                      <div className={cn(
                        "text-[10px] font-medium px-2 py-0.5 rounded-md border flex items-center gap-1",
                        f.role === "ADMIN" ? "bg-amber-500/10 text-amber-300 border-amber-500/20" :
                        f.role === "FACILITATOR" ? "bg-violet-500/10 text-violet-300 border-violet-500/20" :
                        "bg-indigo-500/10 text-indigo-300 border-indigo-500/20"
                      )}>
                        {f.role === "ADMIN" ? <Crown className="w-2.5 h-2.5" /> : <Shield className="w-2.5 h-2.5" />}
                        {f.role.charAt(0) + f.role.slice(1).toLowerCase()}
                      </div>
                      
                      <div className="flex items-center gap-1 text-[10px] text-muted-foreground/60">
                        <CheckSquare className="w-2.5 h-2.5" />
                        <span>{f.reviewedTasksCount} reviews</span>
                      </div>

                      <div className="text-[10px] text-muted-foreground/40 hidden sm:block">
                        Joined {formatDate(f.createdAt)}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  {!isMe && (
                    <div className="shrink-0 bg-white/[0.02] p-1 rounded-lg">
                      {f.role === "ADMIN" ? (
                        <div className="w-8 h-8 flex items-center justify-center text-muted-foreground/20" title="Admin accounts cannot be removed">
                          <Lock className="w-4 h-4" />
                        </div>
                      ) : (
                        <button 
                          onClick={() => setConfirmRemove(f)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground/40 hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all"
                          title="Remove access"
                        >
                          <UserMinus className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  )}
                </motion.div>
              )
            })
          ) : (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-12 flex flex-col items-center justify-center text-center bg-white/[0.01] border border-dashed border-white/5 rounded-2xl"
            >
              <Users className="w-12 h-12 text-muted-foreground/10 mb-3" />
              <p className="text-sm text-muted-foreground/40 font-medium">No members found</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Confirm Remove Dialog */}
      <AlertDialog open={!!confirmRemove} onOpenChange={(open) => !open && setConfirmRemove(null)}>
        <AlertDialogContent className="bg-[#111118] border-white/10 rounded-2xl max-w-sm">
          <AlertDialogHeader>
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mx-auto mb-4">
              <UserMinus className="w-6 h-6 text-rose-400" />
            </div>
            <AlertDialogTitle className="text-lg font-bold text-center">Remove Access</AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-muted-foreground text-center mt-2">
              You are about to remove portal access for <br/>
              <span className="font-semibold text-foreground block mt-1">
                {confirmRemove?.displayName || confirmRemove?.username}
              </span>
              This will permanently delete their reviewer account.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="bg-amber-500/5 border border-amber-500/10 rounded-xl p-3 mt-4 flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-[10px] text-amber-300/80 leading-relaxed">
              Any reviews they submitted will be retained, but their account will be permanently deleted. This action cannot be undone.
            </p>
          </div>

          <AlertDialogFooter className="flex gap-3 mt-6 sm:justify-center">
            <button 
              onClick={() => setConfirmRemove(null)}
              className="flex-1 h-10 rounded-xl bg-white/5 hover:bg-white/10 text-muted-foreground text-sm font-medium transition-colors"
            >
              Cancel
            </button>
            <button 
              onClick={handleRemove}
              disabled={isRemoving}
              className="flex-1 h-10 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isRemoving ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Removing...</span>
                </>
              ) : (
                <>
                  <UserMinus className="w-3.5 h-3.5" />
                  <span>Remove Access</span>
                </>
              )}
            </button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

function Loader2(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
        </svg>
    )
}
