"use client";

import { motion } from "framer-motion";
import { Clock, CheckCircle, Users, TrendingUp, Star } from "lucide-react";
import StatsCard from "./StatsCard";
import type { DashboardStats } from "@/types";

interface StatsGridProps {
  stats: DashboardStats;
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3 },
  },
};

export default function StatsGrid({ stats }: StatsGridProps) {
  return (
    <motion.div
      className="grid grid-cols-2 lg:grid-cols-5 gap-4"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      <motion.div variants={itemVariants}>
        <StatsCard
          title="Pending Reviews"
          value={stats.pendingReviews}
          icon={Clock}
          iconColor="text-amber-400"
          iconBg="bg-amber-500/10"
          trend={
            stats.pendingReviews > 0
              ? { value: "Needs attention", positive: false }
              : { value: "All caught up", positive: true }
          }
        />
      </motion.div>

      <motion.div variants={itemVariants}>
        <StatsCard
          title="Approved Today"
          value={stats.approvedToday}
          icon={CheckCircle}
          iconColor="text-emerald-400"
          iconBg="bg-emerald-500/10"
          trend={{ value: "Today's progress", positive: true }}
        />
      </motion.div>

      <motion.div variants={itemVariants}>
        <StatsCard
          title="Total Students"
          value={stats.totalStudents}
          icon={Users}
          iconColor="text-indigo-400"
          iconBg="bg-indigo-500/10"
        />
      </motion.div>

      <motion.div variants={itemVariants}>
        <StatsCard
          title="Approval Rate"
          value={`${stats.approvalRate}%`}
          icon={TrendingUp}
          iconColor="text-violet-400"
          iconBg="bg-violet-500/10"
          trend={{
            value: `${stats.totalReviewed} reviewed`,
            positive: stats.approvalRate >= 70,
          }}
        />
      </motion.div>

      <motion.div variants={itemVariants}>
        <StatsCard
          title="Total Reviewed"
          value={stats.totalReviewed}
          icon={Star}
          iconColor="text-cyan-400"
          iconBg="bg-cyan-500/10"
        />
      </motion.div>
    </motion.div>
  );
}
