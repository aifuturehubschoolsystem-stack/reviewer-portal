"use client";

import { useMemo } from "react";
import { format } from "date-fns";
import { Calendar } from "lucide-react";
import { formatDate, formatTime, formatDuration } from "@/lib/utils";
import type { AttendanceRecord } from "@/types";

interface AttendanceTableProps {
  records: AttendanceRecord[];
}

export default function AttendanceTable({ records }: AttendanceTableProps) {
  const processedRecords = useMemo(() => {
    // Only look at the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    thirtyDaysAgo.setHours(0, 0, 0, 0);

    const filtered = records.filter(
      (r) => new Date(r.date) >= thirtyDaysAgo
    );

    return filtered
      .map((r) => {
        let status: "present" | "partial" | "absent" = "absent";
        if (r.checkIn && r.checkOut) status = "present";
        else if (r.checkIn) status = "partial";

        return {
          ...r,
          status,
          dayName: format(new Date(r.date), "EEEE"),
          duration: formatDuration(r.checkIn, r.checkOut),
        };
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [records]);

  // Aggregate stats
  const stats = useMemo(() => {
    let presentCount = 0;
    let partialCount = 0;
    let absentCount =
      30 -
      processedRecords.filter((r) => r.status === "present" || r.status === "partial")
        .length;
    
    // Default negative tracking for fully absent is just 30 minus the active records 
    // This is an approximation since records only represent actual check-ins, but absent is handled globally

    let totalCheckInMins = 0;
    let checkInCount = 0;

    let totalDurationMins = 0;
    let durationCount = 0;

    processedRecords.forEach((r) => {
      if (r.status === "present") presentCount++;
      if (r.status === "partial") partialCount++;

      if (r.checkIn) {
        const d = new Date(r.checkIn);
        totalCheckInMins += d.getHours() * 60 + d.getMinutes();
        checkInCount++;
      }

      if (r.checkIn && r.checkOut) {
        const inD = new Date(r.checkIn);
        const outD = new Date(r.checkOut);
        totalDurationMins += Math.max(0, (outD.getTime() - inD.getTime()) / 60000);
        durationCount++;
      }
    });

    // Formatting average check-in
    let avgCheckIn = "—";
    if (checkInCount > 0) {
      const avgMins = Math.round(totalCheckInMins / checkInCount);
      const h = Math.floor(avgMins / 60);
      const m = avgMins % 60;
      const ampm = h >= 12 ? "PM" : "AM";
      const displayH = h % 12 || 12;
      avgCheckIn = `${displayH}:${m.toString().padStart(2, "0")} ${ampm}`;
    }

    // Formatting average duration
    let avgDuration = "—";
    if (durationCount > 0) {
      const avgMins = Math.round(totalDurationMins / durationCount);
      const h = Math.floor(avgMins / 60);
      const m = avgMins % 60;
      avgDuration = h > 0 ? `${h}h ${m}m` : `${m}m`;
    }

    return {
      present: presentCount,
      partial: partialCount,
      absent: absentCount,
      avgCheckIn,
      avgDuration,
    };
  }, [processedRecords]);

  return (
    <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl overflow-hidden">
      <div className="p-5 pb-0">
        <h2 className="text-sm font-semibold text-foreground">
          Attendance Log — Last 30 Days
        </h2>
      </div>

      <div className="px-5 pb-4 pt-2 flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted-foreground">
        <span>Present: {stats.present}</span>
        <span>Partial: {stats.partial}</span>
        <span>Absent: {stats.absent}</span>
        <span className="hidden sm:inline">|</span>
        <span>Avg Check-in: {stats.avgCheckIn}</span>
        <span>Avg Duration: {stats.avgDuration}</span>
      </div>

      <div className="w-full overflow-x-auto custom-scrollbar">
        <table className="w-full border-collapse min-w-[600px]">
          <thead className="bg-white/[0.02] border-y border-white/5 text-[10px] uppercase tracking-wider text-muted-foreground/60 font-medium">
            <tr>
              <th className="px-5 py-3 text-left w-[140px]">Date</th>
              <th className="px-5 py-3 text-left w-[120px]">Day</th>
              <th className="px-5 py-3 text-left">Check-in</th>
              <th className="px-5 py-3 text-left">Check-out</th>
              <th className="px-5 py-3 text-left">Duration</th>
              <th className="px-5 py-3 text-left w-[100px]">Status</th>
            </tr>
          </thead>
          <tbody>
            {processedRecords.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center">
                  <div className="flex flex-col items-center justify-center text-muted-foreground/40 gap-3">
                    <Calendar className="w-8 h-8 opacity-50" />
                    <span className="text-sm">No attendance records for the last 30 days</span>
                  </div>
                </td>
              </tr>
            ) : (
              processedRecords.map((record) => (
                <tr
                  key={record.id}
                  className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors duration-100 text-sm"
                >
                  <td className="px-5 py-3 text-foreground whitespace-nowrap">
                    {formatDate(record.date)}
                  </td>
                  <td className="px-5 py-3 text-muted-foreground text-xs">
                    {record.dayName}
                  </td>
                  <td className="px-5 py-3">
                    {record.checkIn ? (
                      <span className="text-emerald-400">
                        {formatTime(record.checkIn)}
                      </span>
                    ) : (
                      <span className="text-muted-foreground/30">—</span>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    {record.checkOut ? (
                      <span className="text-blue-400">
                        {formatTime(record.checkOut)}
                      </span>
                    ) : (
                      <span className="text-muted-foreground/30">—</span>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    {record.duration !== "—" ? (
                      <span className="text-foreground">{record.duration}</span>
                    ) : (
                      <span className="text-muted-foreground/30">—</span>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    {record.status === "present" && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 text-[10px] font-medium">
                        Present
                      </span>
                    )}
                    {record.status === "partial" && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full border border-teal-500/20 bg-teal-500/10 text-teal-400 text-[10px] font-medium">
                        Partial
                      </span>
                    )}
                    {record.status === "absent" && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full border border-rose-500/20 bg-rose-500/10 text-rose-400 text-[10px] font-medium">
                        Absent
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
