"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  Crown,
  Shield,
  LogOut,
  X,
} from "lucide-react";
import { cn, getInitials, getAvatarColor } from "@/lib/utils";
import { logoutReviewerAction } from "@/actions/auth";
import type { ReviewerSession } from "@/types";

interface SidebarProps {
  session: ReviewerSession;
  isMobileOpen?: boolean;
  onMobileClose?: () => void;
}

const navItems = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    label: "Students",
    href: "/dashboard/students",
    icon: Users,
    exact: false,
  },
  {
    label: "Upgrade to Premium",
    href: "/dashboard/upgrade",
    icon: Crown,
    exact: false,
    accent: "amber",
  },
  {
    label: "Manage Facilitators",
    href: "/dashboard/facilitators",
    icon: Shield,
    exact: false,
    accent: "violet",
  },
];

export default function Sidebar({ session, isMobileOpen, onMobileClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    await logoutReviewerAction();
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#0d0d16] border-r border-white/5">
      {/* Logo Section */}
      <div className="h-16 flex items-center px-5 gap-3 border-b border-white/5">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 shadow-[0_0_20px_rgba(99,102,241,0.4)] flex items-center justify-center">
          <Shield className="w-4 h-4 text-white" />
        </div>
        <span className="text-sm font-semibold text-white tracking-tight">
          Reviewer Portal
        </span>
        {isMobileOpen && (
          <button
            onClick={onMobileClose}
            className="ml-auto p-1 text-slate-400 hover:text-white lg:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Reviewer Profile Card */}
      <div className="mx-3 mt-4 mb-2 p-3 rounded-xl bg-white/[0.03] border border-white/5 flex items-center gap-3">
        <div
          className={cn(
            "w-9 h-9 rounded-lg flex items-center justify-center text-white text-xs font-bold",
            getAvatarColor(session.displayName)
          )}
        >
          {getInitials(session.displayName)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-white truncate">
            {session.displayName || session.username}
          </p>
          <div className="mt-1">
            <span
              className={cn(
                "inline-flex px-1.5 py-0.5 rounded-md text-[10px] font-medium uppercase tracking-wide",
                session.role === "FACILITATOR"
                  ? "bg-violet-500/20 text-violet-300"
                  : session.role === "ADMIN"
                  ? "bg-amber-500/20 text-amber-300"
                  : "bg-indigo-500/20 text-indigo-300"
              )}
            >
              {session.role}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        <p className="text-[10px] text-muted-foreground/50 font-semibold tracking-widest px-2 mb-2 uppercase">
          Navigation
        </p>
        {navItems.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);

          let activeClass = "bg-indigo-500/10 text-indigo-400";
          let borderClass = "bg-indigo-500";
          let iconClass = "text-indigo-400";

          if (item.accent === "amber") {
            activeClass = "bg-amber-500/10 text-amber-400";
            borderClass = "bg-amber-500";
            iconClass = "text-amber-400";
          } else if (item.accent === "violet") {
            activeClass = "bg-violet-500/10 text-violet-400";
            borderClass = "bg-violet-500";
            iconClass = "text-violet-400";
          }

          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "relative flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 cursor-pointer overflow-hidden group",
                  isActive
                    ? activeClass
                    : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="active-indicator"
                    className={cn(
                      "absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full",
                      borderClass
                    )}
                  />
                )}
                <item.icon
                  className={cn(
                    "w-4 h-4 shrink-0 transition-colors",
                    isActive ? iconClass : "text-slate-500 group-hover:text-slate-300"
                  )}
                />
                <span className="text-sm font-medium truncate">{item.label}</span>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Section */}
      <div className="px-3 pb-4 mt-auto border-t border-white/5 pt-4">
        <button
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-500 hover:bg-rose-500/10 hover:text-rose-400 transition-all duration-150 disabled:opacity-50"
        >
          {isLoggingOut ? (
            <div className="w-4 h-4 border-2 border-rose-400/30 border-t-rose-400 rounded-full animate-spin" />
          ) : (
            <LogOut className="w-4 h-4" />
          )}
          <span className="text-sm font-medium">
            {isLoggingOut ? "Signing out..." : "Sign out"}
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="fixed left-0 top-0 bottom-0 w-60 z-40 hidden lg:block">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {isMobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onMobileClose}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            {/* Drawer */}
            <motion.aside
              initial={{ x: -240 }}
              animate={{ x: 0 }}
              exit={{ x: -240 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="absolute left-0 top-0 bottom-0 w-60 shadow-xl"
            >
              {SidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
