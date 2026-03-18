"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Crown, 
  Clock, 
  AlertCircle, 
  User as UserIcon,
  ChevronRight 
} from "lucide-react"
import { 
  cn, 
  getInitials, 
  getAvatarColor, 
  formatDate,
  formatRelativeTime,
  getDaysUntilExpiry
} from "@/lib/utils"
import type { StudentWithStats } from "@/types"

interface TrialOverviewProps {
  data: {
    trialActive: StudentWithStats[]
    trialExpired: StudentWithStats[]
    premium: StudentWithStats[]
    noTrial: StudentWithStats[]
  }
}

type TabType = "expired" | "active" | "premium" | "notrial"

export default function TrialOverview({ data }: TrialOverviewProps) {
  const [activeTab, setActiveTab] = useState<TabType>("expired")

  const tabs = [
    { id: "expired", label: "Trial Expired", count: data.trialExpired.length, icon: AlertCircle, color: "text-rose-400" },
    { id: "active", label: "Active Trial", count: data.trialActive.length, icon: Clock, color: "text-amber-400" },
    { id: "premium", label: "Premium", count: data.premium.length, icon: Crown, color: "text-emerald-400" },
    { id: "notrial", label: "No Trial", count: data.noTrial.length, icon: Clock, color: "text-slate-400" },
  ] as const

  const getActiveList = () => {
    switch (activeTab) {
      case "expired": return data.trialExpired
      case "active": return data.trialActive
      case "premium": return data.premium
      case "notrial": return data.noTrial
      default: return []
    }
  }

  const activeList = getActiveList()
  const totalStudents = data.trialActive.length + data.trialExpired.length + data.premium.length + data.noTrial.length

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Trial Overview</h3>
          <p className="text-sm text-muted-foreground mt-0.5">{totalStudents} students total</p>
        </div>
      </div>

      {/* Summary Stat Chips */}
      <div className="flex gap-3 flex-wrap mt-4">
        {tabs.map((tab) => (
          <div 
            key={tab.id}
            className={cn(
              "flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium backdrop-blur-sm",
              tab.id === "premium" && "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
              tab.id === "active" && "bg-amber-500/10 border-amber-500/20 text-amber-400",
              tab.id === "expired" && "bg-rose-500/10 border-rose-500/20 text-rose-400",
              tab.id === "notrial" && "bg-slate-500/10 border-slate-500/20 text-slate-400",
            )}
          >
            <tab.icon className="w-3 h-3" />
            <span>{tab.label} ({tab.count})</span>
          </div>
        ))}
      </div>

      {/* Custom Tabs */}
      <div className="mt-6 border-b border-white/5 flex gap-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as TabType)}
            className={cn(
              "px-4 py-2 text-xs font-medium transition-all duration-150 rounded-t-lg relative",
              activeTab === tab.id 
                ? "text-foreground bg-white/[0.03]" 
                : "text-muted-foreground/60 hover:text-muted-foreground hover:bg-white/[0.01]"
            )}
          >
            <div className="flex items-center gap-2">
              <tab.icon className={cn("w-3 h-3", activeTab === tab.id ? tab.color : "text-current")} />
              <span>{tab.label}</span>
              <span className="opacity-40 text-[10px]">{tab.count}</span>
            </div>
            {activeTab === tab.id && (
              <motion.div 
                layoutId="activeTab"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500"
              />
            )}
          </button>
        ))}
      </div>

      {/* Student List */}
      <div className="max-h-80 overflow-y-auto custom-scrollbar space-y-2 pt-3 pr-1">
        <AnimatePresence mode="wait">
          {activeList.length > 0 ? (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-2"
            >
              {activeList.map((student) => {
                const name = student.displayName || student.username
                return (
                  <div 
                    key={student.id}
                    className="bg-white/[0.02] border border-white/5 rounded-xl px-4 py-3 flex items-center gap-3 hover:bg-white/[0.04] transition-all duration-150 group"
                  >
                    <div className={cn(
                      "w-8 h-8 rounded-lg flex items-center justify-center text-white text-[10px] font-bold bg-gradient-to-br",
                      getAvatarColor(name)
                    )}>
                      {getInitials(name)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{name}</p>
                      <p className="text-xs text-muted-foreground/60 truncate">{student.email}</p>
                    </div>

                    <div className="text-right shrink-0">
                      {activeTab === "expired" && (
                        <p className="text-[10px] text-rose-400/80">
                          Expired {formatRelativeTime(student.trialEndsAt!)}
                        </p>
                      )}
                      {activeTab === "active" && (
                        <p className="text-[10px] text-amber-400/80">
                          {getDaysUntilExpiry(student.trialEndsAt)} days left
                        </p>
                      )}
                      {activeTab === "premium" && (
                        <div className="flex items-center gap-1.5 text-amber-400/80">
                          <Crown className="w-3 h-3" />
                          <span className="text-[10px]">Premium</span>
                        </div>
                      )}
                      {activeTab === "notrial" && (
                        <p className="text-[10px] text-muted-foreground/40">
                          No trial set
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-12 flex flex-col items-center justify-center text-center"
            >
              <div className="w-12 h-12 rounded-full bg-white/[0.02] border border-white/5 flex items-center justify-center mb-3">
                <UserIcon className="w-6 h-6 text-muted-foreground/20" />
              </div>
              <p className="text-sm text-muted-foreground/40 font-medium">No students in this category</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
