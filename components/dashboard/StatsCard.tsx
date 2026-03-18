"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  iconColor: string;
  iconBg: string;
  trend?: {
    value: string;
    positive?: boolean;
  };
  loading?: boolean;
}

export default function StatsCard({
  title,
  value,
  icon: Icon,
  iconColor,
  iconBg,
  trend,
  loading,
}: StatsCardProps) {
  return (
    <motion.div
      className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-5 hover:bg-white/[0.04] hover:border-white/[0.1] transition-all duration-200"
    >
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <p className="text-sm font-medium text-muted-foreground mb-3">{title}</p>
          
          {loading ? (
            <div className="space-y-2">
              <div className="h-8 w-16 rounded-lg bg-white/5 animate-pulse mt-1" />
              <div className="h-3 w-20 rounded bg-white/5 animate-pulse mt-2" />
            </div>
          ) : (
            <>
              <h3 className="text-3xl font-bold text-foreground tracking-tight tabular-nums">
                {value}
              </h3>
              {trend && (
                <div className="mt-1 flex items-center gap-1">
                  {trend.positive !== undefined && (
                    trend.positive ? (
                      <TrendingUp className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <TrendingDown className="w-3 h-3 text-rose-400" />
                    )
                  )}
                  <span
                    className={cn(
                      "text-xs font-medium",
                      trend.positive === true
                        ? "text-emerald-400"
                        : trend.positive === false
                        ? "text-rose-400"
                        : "text-muted-foreground"
                    )}
                  >
                    {trend.value}
                  </span>
                </div>
              )}
            </>
          )}
        </div>

        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0", iconBg)}>
          <Icon className={cn("w-5 h-5", iconColor)} />
        </div>
      </div>
    </motion.div>
  );
}
