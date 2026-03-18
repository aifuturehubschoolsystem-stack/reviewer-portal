"use client";

import { motion } from "framer-motion";
import { Shield, CheckSquare, Users, Crown } from "lucide-react";

const features = [
  {
    icon: CheckSquare,
    color: "text-emerald-400",
    text: "Review and approve student submissions",
  },
  {
    icon: Users,
    color: "text-indigo-400",
    text: "Manage facilitator access and permissions",
  },
  {
    icon: Crown,
    color: "text-amber-400",
    text: "Upgrade students to premium access",
  },
];

const stats = [
  { value: "2,450+", label: "Students Enrolled" },
  { value: "98%", label: "Satisfaction Rate" },
  { value: "41 Days", label: "Program Duration" },
];

export default function BrandingPanel() {
  return (
    <div
      className="relative hidden lg:flex flex-col items-center justify-center overflow-hidden"
      style={{
        background: "linear-gradient(135deg, #0f0c29, #302b63, #24243e)",
      }}
    >
      {/* Animated gradient overlay */}
      <motion.div
        className="absolute inset-0 opacity-40"
        style={{
          background:
            "radial-gradient(ellipse at 30% 50%, rgba(99,102,241,0.3), transparent 70%)",
        }}
        animate={{ opacity: [0.4, 0.7, 0.4] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center gap-8 px-12">
        {/* Portal icon */}
        <motion.div
          initial={{ scale: 0, rotate: -10 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ duration: 0.6, delay: 0.2, type: "spring" }}
          className="relative"
        >
          <div
            className="flex items-center justify-center w-20 h-20 rounded-full border-2 border-indigo-500/30"
            style={{ boxShadow: "0 0 40px rgba(99,102,241,0.3)" }}
          >
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-indigo-500/20 backdrop-blur-sm">
              <Shield className="w-8 h-8 text-indigo-400" />
            </div>
          </div>
        </motion.div>

        {/* Title */}
        <div className="text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="text-4xl font-bold bg-gradient-to-b from-white to-slate-400 bg-clip-text text-transparent"
          >
            AI Future Hub
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="text-slate-400 text-lg tracking-[0.2em] uppercase mt-2"
          >
            Reviewer Portal
          </motion.p>
        </div>

        {/* Divider */}
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: 64 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="h-px bg-indigo-500/30"
        />

        {/* Features */}
        <div className="flex flex-col gap-4 mt-2">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.7 + i * 0.1 }}
              className="flex items-center gap-3"
            >
              <feature.icon className={`w-[18px] h-[18px] ${feature.color} shrink-0`} />
              <span className="text-slate-300 text-sm">{feature.text}</span>
            </motion.div>
          ))}
        </div>

        {/* Stats cards */}
        <div className="flex items-end gap-4 mt-8">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              animate={{
                opacity: 1,
                y: [0, -6, 0],
              }}
              transition={{
                opacity: { duration: 0.5, delay: 1 + i * 0.15 },
                y: {
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: i * 1,
                },
              }}
              className="glass rounded-xl px-5 py-3 text-center"
            >
              <p className="text-white font-bold text-xl">{stat.value}</p>
              <p className="text-slate-400 text-xs mt-0.5">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
