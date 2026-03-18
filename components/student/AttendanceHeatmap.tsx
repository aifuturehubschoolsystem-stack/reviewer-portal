"use client";

import { useMemo } from "react";
import { format } from "date-fns";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn, formatTime, formatDuration } from "@/lib/utils";
import type { AttendanceRecord } from "@/types";

interface AttendanceHeatmapProps {
  records: AttendanceRecord[];
}

export default function AttendanceHeatmap({ records }: AttendanceHeatmapProps) {
  // Generate the last 30 days
  const days = useMemo(() => {
    return Array.from({ length: 30 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (29 - i));
      date.setHours(0, 0, 0, 0);
      return date;
    });
  }, []);

  // Process data for the days
  const data = useMemo(() => {
    let presentCount = 0;
    let partialCount = 0;
    let absentCount = 0;

    const dayData = days.map((day) => {
      const record = records.find((r) => {
        const recordDate = new Date(r.date);
        return (
          recordDate.getFullYear() === day.getFullYear() &&
          recordDate.getMonth() === day.getMonth() &&
          recordDate.getDate() === day.getDate()
        );
      });

      let status: "present" | "partial" | "absent" = "absent";
      if (record) {
        if (record.checkIn && record.checkOut) {
          status = "present";
          presentCount++;
        } else if (record.checkIn) {
          status = "partial";
          partialCount++;
        } else {
          absentCount++;
        }
      } else {
        absentCount++;
      }

      return { date: day, record, status };
    });

    const attendanceRate = Math.round(
      ((presentCount + partialCount) / 30) * 100
    );

    return { dayData, presentCount, partialCount, absentCount, attendanceRate };
  }, [days, records]);

  return (
    <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6">
      {/* Summary Stats */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/10 text-emerald-400">
          Present: {data.presentCount}
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-teal-500/10 text-teal-400">
          Partial: {data.partialCount}
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-rose-500/10 text-rose-400">
          Absent: {data.absentCount}
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-500/10 text-indigo-400">
          Rate: {data.attendanceRate}%
        </div>
      </div>

      <h3 className="text-xs font-medium text-muted-foreground/70 uppercase tracking-wider mb-4">
        Last 30 Days
      </h3>

      <div className="flex flex-wrap gap-2 max-w-[400px]">
        <TooltipProvider delay={100}>
          {data.dayData.map((dayInfo, i) => (
            <Tooltip key={i}>
              <TooltipTrigger
                className={cn(
                  "w-8 h-8 rounded-lg cursor-default transition-colors duration-150 border-none outline-none appearance-none block p-0",
                  dayInfo.status === "present" &&
                    "bg-emerald-500 hover:bg-emerald-400",
                  dayInfo.status === "partial" &&
                    "bg-teal-500/50 hover:bg-teal-500/70",
                  dayInfo.status === "absent" &&
                    "bg-rose-500/10 hover:bg-rose-500/20"
                )}
              />
              <TooltipContent
                side="top"
                className="bg-[#1a1a24] border-white/10 p-3 text-left min-w-[140px] shadow-xl"
              >
                <p className="text-xs font-medium text-foreground mb-1.5">
                  {format(dayInfo.date, "E, MMM d")}
                </p>

                {dayInfo.status === "present" && dayInfo.record && (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">
                      <span className="text-muted-foreground/70 inline-block w-8">In:</span>
                      {formatTime(dayInfo.record.checkIn)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      <span className="text-muted-foreground/70 inline-block w-8">Out:</span>
                      {formatTime(dayInfo.record.checkOut)}
                    </p>
                    <div className="h-px bg-white/10 my-1.5" />
                    <p className="text-xs text-emerald-400 font-medium">
                      Duration:{" "}
                      {formatDuration(
                        dayInfo.record.checkIn,
                        dayInfo.record.checkOut
                      )}
                    </p>
                  </div>
                )}

                {dayInfo.status === "partial" && dayInfo.record && (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">
                      <span className="text-muted-foreground/70 inline-block w-8">In:</span>
                      {formatTime(dayInfo.record.checkIn)}
                    </p>
                    <p className="text-xs text-amber-400/80 mt-1 italic">
                      Not checked out
                    </p>
                  </div>
                )}

                {dayInfo.status === "absent" && (
                  <p className="text-xs text-muted-foreground/50">
                    No attendance record
                  </p>
                )}
              </TooltipContent>
            </Tooltip>
          ))}
        </TooltipProvider>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-6 text-[10px] text-muted-foreground/60">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-emerald-500" />
          <span>Present</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-teal-500/50" />
          <span>Partial</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-rose-500/10" />
          <span>Absent</span>
        </div>
      </div>
    </div>
  );
}
