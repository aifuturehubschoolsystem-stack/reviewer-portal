"use client";

import { useState, useEffect } from "react";
import { Search, Users, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { getAllStudentsPaginated } from "@/actions/review";
import type { StudentWithStats } from "@/types";
import StudentCard from "@/components/dashboard/StudentCard";
import { cn } from "@/lib/utils";

type FilterType = "all" | "hasSubmissions" | "pendingReview" | "premium" | "trialActive" | "trialExpired";

export default function AllStudentsPage() {
  const [data, setData] = useState<{
    students: StudentWithStats[];
    total: number;
    pages: number;
    counts: {
      all: number;
      hasSubmissions: number;
      pendingReview: number;
      premium: number;
      trialActive: number;
      trialExpired: number;
    };
  } | null>(null);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");
  const [isLoading, setIsLoading] = useState(true);

  // Debounced search would be better, but for now simple fetch on change
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const result = await getAllStudentsPaginated({ page, limit: 20, search, filter });
        if (result.success && result.data) {
          setData(result.data);
        }
      } catch (error) {
        console.error("Failed to fetch students:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [page, search, filter]);

  const tabs: { id: FilterType; label: string; countKey: "all" | "hasSubmissions" | "pendingReview" | "premium" | "trialActive" | "trialExpired" }[] = [
    { id: "all", label: "All", countKey: "all" },
    { id: "hasSubmissions", label: "Has Submissions", countKey: "hasSubmissions" },
    { id: "pendingReview", label: "Pending Review", countKey: "pendingReview" },
    { id: "premium", label: "Premium", countKey: "premium" },
    { id: "trialActive", label: "Trial Active", countKey: "trialActive" },
    { id: "trialExpired", label: "Trial Expired", countKey: "trialExpired" },
  ];

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= (data?.pages || 1)) {
      setPage(newPage);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">All Students</h1>
          <p className="text-muted-foreground text-sm">
            {data ? `${data.counts.all} students enrolled` : "Loading students..."}
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative group">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
          <Search className="w-5 h-5 text-muted-foreground group-focus-within:text-indigo-400 transition-colors" />
        </div>
        <input
          type="text"
          placeholder="Search by name, email, username..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1); // Reset to first page on search
          }}
          className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/40 transition-all shadow-xl"
        />
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-white/5 pb-4">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setFilter(tab.id);
              setPage(1); // Reset to first page on filter change
            }}
            className={cn(
              "px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 flex items-center gap-2 border",
              filter === tab.id
                ? "bg-indigo-500/10 border-indigo-500/30 text-indigo-300 shadow-[0_0_15px_rgba(99,102,241,0.05)]"
                : "bg-white/[0.02] border-transparent text-muted-foreground hover:bg-white/5 hover:text-white"
            )}
          >
            {tab.label}
            {data && (
              <span className={cn(
                "px-2 py-0.5 rounded-md text-[10px] font-bold",
                filter === tab.id ? "bg-indigo-500/20 text-indigo-200" : "bg-white/5 text-muted-foreground/60"
              )}>
                {data.counts[tab.countKey]}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Student Grid */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-32 text-center">
          <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
          <p className="text-muted-foreground font-medium">Fetching students...</p>
        </div>
      ) : data?.students.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.students.map((student, idx) => (
            <StudentCard key={student.id} student={student} index={idx} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-32 text-center bg-white/[0.02] border border-dashed border-white/10 rounded-3xl">
          <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/5 flex items-center justify-center mb-4">
            <Users className="w-8 h-8 text-muted-foreground/20" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-1">No students found</h3>
          <p className="text-muted-foreground text-sm max-w-xs">
            {search ? `We couldn't find any results matching "${search}"` : "There are no students in this category yet."}
          </p>
        </div>
      )}

      {/* Pagination */}
      {data && data.pages > 1 && (
        <div className="flex flex-col items-center gap-4 pt-8">
          <p className="text-sm text-muted-foreground">
            Showing <span className="text-white font-medium">{((page - 1) * 20) + 1}</span>-
            <span className="text-white font-medium">{Math.min(page * 20, data.total)}</span> of{" "}
            <span className="text-white font-medium">{data.total}</span> students
          </p>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => handlePageChange(page - 1)}
              disabled={page === 1}
              className="p-2 rounded-lg bg-white/[0.03] border border-white/10 text-muted-foreground hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            
            <div className="flex items-center gap-1">
              {[...Array(data.pages)].map((_, i) => {
                const pageNum = i + 1;
                // Show only current page, one before, one after, and first/last
                if (
                  pageNum === 1 ||
                  pageNum === data.pages ||
                  (pageNum >= page - 1 && pageNum <= page + 1)
                ) {
                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={cn(
                        "w-10 h-10 rounded-lg text-sm font-semibold transition-all",
                        page === pageNum
                          ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                          : "bg-white/[0.03] border border-white/10 text-muted-foreground hover:bg-white/10 hover:text-white"
                      )}
                    >
                      {pageNum}
                    </button>
                  );
                } else if (
                  (pageNum === 2 && page > 3) ||
                  (pageNum === data.pages - 1 && page < data.pages - 2)
                ) {
                  return <span key={pageNum} className="px-1 text-muted-foreground/30">...</span>;
                }
                return null;
              })}
            </div>

            <button
              onClick={() => handlePageChange(page + 1)}
              disabled={page === data.pages}
              className="p-2 rounded-lg bg-white/[0.03] border border-white/10 text-muted-foreground hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
