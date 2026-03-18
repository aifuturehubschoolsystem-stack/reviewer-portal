"use client";

import { useState, useMemo } from "react";
import { Search, Users } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getStudentsWithPendingTasks } from "@/actions/review";
import type { StudentWithStats } from "@/types";
import StudentCard from "./StudentCard";
import { Loader2 } from "lucide-react";

interface StudentGridProps {
  initialStudents: StudentWithStats[];
  totalCount: number;
  initialHasMore: boolean;
}

export default function StudentGrid({ 
  initialStudents, 
  totalCount,
  initialHasMore 
}: StudentGridProps) {
  const [students, setStudents] = useState<StudentWithStats[]>(initialStudents);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"pending" | "recent" | "alphabetical">(
    "pending"
  );

  const filteredStudents = useMemo(() => {
    let result = [...students];

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (s) =>
          s.username.toLowerCase().includes(q) ||
          s.displayName?.toLowerCase().includes(q) ||
          s.email?.toLowerCase().includes(q)
      );
    }

    // Sort logic
    switch (sortBy) {
      case "pending":
        result.sort((a, b) => b.pendingCount - a.pendingCount);
        break;
      case "recent":
        result.sort((a, b) => {
          const aTime = a.lastSubmittedAt
            ? new Date(a.lastSubmittedAt).getTime()
            : 0;
          const bTime = b.lastSubmittedAt
            ? new Date(b.lastSubmittedAt).getTime()
            : 0;
          return bTime - aTime;
        });
        break;
      case "alphabetical":
        result.sort((a, b) => {
          const aName = (a.displayName || a.username).toLowerCase();
          const bName = (b.displayName || b.username).toLowerCase();
          return aName.localeCompare(bName);
        });
        break;
    }

    return result;
  }, [students, searchQuery, sortBy]);

  const handleLoadMore = async () => {
    if (isLoadingMore || !hasMore) return;
    
    setIsLoadingMore(true);
    const nextPage = page + 1;
    
    try {
      const result = await getStudentsWithPendingTasks(nextPage, 24);
      if (result.success && result.data) {
        setStudents(prev => [...prev, ...result.data!.students]);
        setPage(nextPage);
        setHasMore(result.data.hasMore);
      }
    } catch (error) {
      console.error("Error loading more students:", error);
    } finally {
      setIsLoadingMore(false);
    }
  };

  if (students.length === 0 && !searchQuery) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/5 flex items-center justify-center mb-4">
          <Users className="w-8 h-8 text-muted-foreground/30" />
        </div>
        <h3 className="text-lg font-medium text-muted-foreground/50">No students yet</h3>
        <p className="text-sm text-muted-foreground/30 mt-1 max-w-xs">
          Students will appear here once they sign up and submit tasks for review.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search + Sort Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div className="relative flex-1 w-full min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/50 pointer-events-none" />
          <input
            type="text"
            placeholder="Search students..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-10 pr-4 bg-white/[0.03] border border-white/10 rounded-xl text-sm placeholder:text-muted-foreground/30 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 transition-all"
          />
        </div>

        <div className="w-full sm:w-auto flex items-center gap-3">
          <Select
            value={sortBy}
            onValueChange={(value: any) => setSortBy(value)}
          >
            <SelectTrigger className="h-10 w-full sm:w-[180px] bg-white/[0.03] border-white/10 rounded-xl text-xs focus:ring-indigo-500/20">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent className="bg-[#0d0d16] border-white/10 text-white">
              <SelectItem value="pending" className="text-xs">Most Pending</SelectItem>
              <SelectItem value="recent" className="text-xs">Most Recent</SelectItem>
              <SelectItem value="alphabetical" className="text-xs">A → Z</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {searchQuery && (
        <p className="text-xs text-muted-foreground ml-1">
          Showing {filteredStudents.length} of {students.length} students
        </p>
      )}

      {!searchQuery && (
        <p className="text-xs text-muted-foreground ml-1">
          Showing {students.length} of {totalCount} students
        </p>
      )}

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence mode="popLayout" initial={false}>
          {filteredStudents.length > 0 ? (
            filteredStudents.map((student, index) => (
              <StudentCard
                key={student.id}
                student={student}
                index={index}
              />
            ))
          ) : (
            <motion.div
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="col-span-full py-20 text-center"
            >
              <Search className="w-10 h-10 text-muted-foreground/20 mx-auto mb-4" />
              <h3 className="text-base font-medium text-muted-foreground/50">
                No students found for "{searchQuery}"
              </h3>
              <p className="text-sm text-muted-foreground/30 mt-1">
                Try searching by different name, username, or email.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Load More Button */}
      {hasMore && !searchQuery && (
        <div className="flex justify-center pt-8 pb-4">
          <button
            onClick={handleLoadMore}
            disabled={isLoadingMore}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 text-white rounded-xl text-sm font-semibold shadow-lg shadow-indigo-500/20 transition-all hover:-translate-y-0.5"
          >
            {isLoadingMore ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Loading...
              </>
            ) : (
              `Load More Students (${totalCount - students.length} remaining)`
            )}
          </button>
        </div>
      )}
    </div>
  );
}
