import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { motion } from "framer-motion";
import { Menu, Sun, Moon, Link as LinkIcon } from "lucide-react";
import Link from "next/link";
import { cn, getInitials, getAvatarColor } from "@/lib/utils";
import type { ReviewerSession } from "@/types";

interface HeaderProps {
  session: ReviewerSession;
  onMobileMenuToggle?: () => void;
  pendingCount?: number;
}

export default function Header({ session, onMobileMenuToggle, pendingCount = 0 }: HeaderProps) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Dynamic title based on pathname
  const getTitle = () => {
    if (pathname === "/dashboard") return "Overview";
    if (pathname.includes("/dashboard/student")) return "Student Detail";
    if (pathname.startsWith("/dashboard/upgrade")) return "Upgrade to Premium";
    if (pathname.startsWith("/dashboard/facilitators")) return "Manage Facilitators";
    return "Dashboard";
  };

  return (
    <header className="sticky top-0 z-30 h-16 w-full bg-background/80 backdrop-blur-md border-b border-white/5 px-6">
      <div className="h-full flex items-center justify-between gap-4">
        {/* Left Side */}
        <div className="flex items-center gap-4">
          <button
            onClick={onMobileMenuToggle}
            className="lg:hidden w-8 h-8 flex items-center justify-center rounded-md bg-white/5 hover:bg-white/10 transition-colors"
            aria-label="Toggle mobile menu"
          >
            <Menu className="w-4 h-4 text-foreground" />
          </button>

          <div className="hidden lg:flex flex-col">
            <h1 className="text-base font-semibold text-foreground leading-none">
              {getTitle()}
            </h1>
            {pathname.includes("/dashboard/student/") && (
              <p className="text-xs text-muted-foreground mt-1">
                Students / Student Detail
              </p>
            )}
          </div>
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-3">
          {/* Pending Reviews Badge */}
          <Link
            href="/dashboard"
            className={cn(
              "hidden sm:flex items-center gap-1.5 border rounded-full px-3 py-1 transition-colors",
              pendingCount === 0 
                ? "bg-emerald-500/10 border-emerald-500/20 hover:border-emerald-500/40" 
                : "bg-amber-500/10 border-amber-500/20 hover:border-amber-500/40"
            )}
          >
            <span className={cn(
              "w-1.5 h-1.5 rounded-full",
              pendingCount === 0 ? "bg-emerald-400" : "bg-amber-400 animate-pulse"
            )} />
            <span className={cn(
              "text-xs font-medium",
              pendingCount === 0 ? "text-emerald-400" : "text-amber-400"
            )}>
              {pendingCount === 0 ? "All caught up" : `${pendingCount} pending`}
            </span>
          </Link>

          {/* Theme Toggle */}
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="w-8 h-8 flex items-center justify-center rounded-md bg-white/5 hover:bg-white/10 transition-colors"
            title="Toggle theme"
          >
            {mounted ? (
              theme === "dark" ? (
                <Sun className="w-4 h-4 text-muted-foreground" />
              ) : (
                <Moon className="w-4 h-4 text-muted-foreground" />
              )
            ) : (
              <div className="w-4 h-4" />
            )}
          </button>

          <div className="w-px h-5 bg-white/10 hidden sm:block" />

          {/* Reviewer Avatar Chip */}
          <div className="flex items-center gap-2 group hover:bg-white/5 rounded-lg px-2 py-1 transition-colors cursor-default">
            <div
              className={cn(
                "w-7 h-7 flex items-center justify-center rounded-md bg-gradient-to-br text-white text-[10px] font-bold",
                getAvatarColor(session.displayName)
              )}
            >
              {getInitials(session.displayName)}
            </div>
            <span className="hidden sm:block text-sm font-medium text-foreground/80 max-w-[100px] truncate">
              {session.displayName || session.username}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
