"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Crown, CheckCircle, X } from "lucide-react"
import { getTrialOverview } from "@/actions/upgrade"
import type { StudentWithStats } from "@/types"
import StudentSearchForm from "@/components/upgrade/StudentSearchForm"
import StudentPreviewCard from "@/components/upgrade/StudentPreviewCard"
import TrialOverview from "@/components/upgrade/TrialOverview"

interface UpgradePageClientProps {
  initialOverview: {
    trialActive: StudentWithStats[]
    trialExpired: StudentWithStats[]
    premium: StudentWithStats[]
    noTrial: StudentWithStats[]
  }
}

export default function UpgradePageClient({ initialOverview }: UpgradePageClientProps) {
  const [foundStudent, setFoundStudent] = useState<StudentWithStats | null>(null)
  const [overview, setOverview] = useState(initialOverview)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  // Auto-dismiss success message
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage(null)
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [successMessage])

  const handleUpgradeComplete = async (name: string) => {
    setSuccessMessage(`${name} now has full premium access!`)
    setFoundStudent(null)
    
    // Refresh overview data
    const result = await getTrialOverview()
    if (result.success && result.data) {
      setOverview(result.data)
    }
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-8 pb-12"
    >
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500/20 to-orange-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
              <Crown className="w-4 h-4 text-amber-400" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">Upgrade to Premium</h1>
          </div>
          <p className="text-muted-foreground text-sm max-w-2xl leading-relaxed">
            Search for a student and grant them full premium access to the program. 
            This action removes all trial limitations immediately.
          </p>
        </div>
      </div>

      {/* Success Toast Banner */}
      <AnimatePresence>
        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -20, height: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
                <CheckCircle className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="flex-1">
                <p className="text-emerald-400 font-semibold text-sm">🎉 Upgrade Successful!</p>
                <p className="text-emerald-400/80 text-xs mt-0.5">{successMessage}</p>
              </div>
              <button 
                onClick={() => setSuccessMessage(null)}
                className="p-2 hover:bg-emerald-500/10 rounded-full transition-colors"
                aria-label="Close message"
              >
                <X className="w-4 h-4 text-emerald-400/60" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[380px,1fr] gap-6">
        {/* Left Search Panel */}
        <div className="space-y-6">
          <StudentSearchForm 
            onStudentFound={setFoundStudent}
            onClear={() => setFoundStudent(null)}
          />
        </div>

        {/* Right Preview Panel */}
        <div className="min-h-[400px]">
          {foundStudent ? (
            <StudentPreviewCard 
              student={foundStudent}
              onUpgradeComplete={handleUpgradeComplete}
            />
          ) : (
            <div className="h-full bg-white/[0.02] border border-white/[0.06] rounded-2xl flex flex-col items-center justify-center p-8 text-center backdrop-blur-sm border-dashed">
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="mb-4"
              >
                <Crown className="w-16 h-16 text-muted-foreground/20" />
              </motion.div>
              <h3 className="text-lg font-medium text-muted-foreground/40">Search for a student</h3>
              <p className="text-sm text-muted-foreground/30 max-w-[280px] mt-2 leading-relaxed">
                Enter a student's email address on the left to preview their account and upgrade them to premium.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Trial Overview Section */}
      <div className="border-t border-white/5 pt-8">
        <TrialOverview data={overview} />
      </div>
    </motion.div>
  )
}
