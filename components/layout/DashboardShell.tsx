"use client";

import { useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import type { ReviewerSession } from "@/types";

interface DashboardShellProps {
  session: ReviewerSession;
  children: React.ReactNode;
  pendingCount?: number;
}

export function DashboardShell({ session, children, pendingCount = 0 }: DashboardShellProps) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar - Fixed on desktop, Drawer on mobile */}
      <Sidebar
        session={session}
        isMobileOpen={isMobileOpen}
        onMobileClose={() => setIsMobileOpen(false)}
      />

      {/* Main Area */}
      <div className="flex flex-col flex-1 overflow-hidden lg:ml-60">
        {/* Header */}
        <Header
          session={session}
          onMobileMenuToggle={() => setIsMobileOpen((prev) => !prev)}
          pendingCount={pendingCount}
        />

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
