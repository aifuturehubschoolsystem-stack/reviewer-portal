"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { 
  Shield, 
  Crown, 
  CheckSquare,
  Users
} from "lucide-react"
import { toast } from "sonner"
import type { FacilitatorMember } from "@/types"
import CreateFacilitatorForm from "@/components/facilitators/CreateFacilitatorForm"
import FacilitatorList from "@/components/facilitators/FacilitatorList"

interface FacilitatorsPageClientProps {
  initialFacilitators: FacilitatorMember[]
  currentUserId: string
}

export default function FacilitatorsPageClient({ 
  initialFacilitators, 
  currentUserId 
}: FacilitatorsPageClientProps) {
  const [facilitators, setFacilitators] = useState<FacilitatorMember[]>(initialFacilitators)

  const handleCreated = (newMember: FacilitatorMember) => {
    setFacilitators(prev => [newMember, ...prev])
    toast.success(`${newMember.displayName || newMember.username} added to portal!`)
  }

  const handleRemoved = (id: string) => {
    setFacilitators(prev => prev.filter(f => f.id !== id))
  }

  const facilitatorsCount = facilitators.filter(f => f.role === "FACILITATOR").length
  const reviewersCount = facilitators.filter(f => f.role === "REVIEWER").length
  const adminsCount = facilitators.filter(f => f.role === "ADMIN").length

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 }
  }

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8 pb-12"
    >
      {/* Page Header */}
      <motion.div variants={itemVariants}>
        <div className="flex items-center gap-3 mb-1">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500/20 to-purple-500/10 border border-violet-500/20 flex items-center justify-center shrink-0">
            <Shield className="w-4 h-4 text-violet-400" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Manage Facilitators</h1>
        </div>
        <p className="text-muted-foreground text-sm max-w-2xl leading-relaxed">
          Create and manage reviewer and facilitator accounts for the portal. 
          Control team access and monitor review activity.
        </p>
      </motion.div>

      {/* Stats Quick Overview */}
      <motion.div variants={itemVariants} className="flex gap-3 flex-wrap">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-medium">
          <Users className="w-3.5 h-3.5" />
          <span>{facilitators.length} Portal Members</span>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-medium">
          <Crown className="w-3.5 h-3.5" />
          <span>{facilitatorsCount + adminsCount} Facilitators / Admins</span>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-medium">
          <CheckSquare className="w-3.5 h-3.5" />
          <span>{reviewersCount} Reviewers</span>
        </div>
      </motion.div>

      {/* Main Grid */}
      {/* Main Layout Container */}
      <div className="flex flex-col lg:flex-row gap-8 items-start relative">
        {/* Left: Create Form (Fixed width on desktop, full width on mobile) */}
        <div className="w-full lg:w-[400px] shrink-0">
          <motion.div variants={itemVariants}>
            <CreateFacilitatorForm onCreated={handleCreated} />
          </motion.div>
        </div>

        {/* Right: Team List (Flex-1 to take remaining space) */}
        <div className="flex-1 w-full min-w-0">
          <motion.div variants={itemVariants}>
            <FacilitatorList 
              facilitators={facilitators}
              currentUserId={currentUserId}
              onRemoved={handleRemoved}
            />
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}
