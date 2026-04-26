import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { Outlet } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useBackend } from "../hooks/useBackend";
import { useRole } from "../hooks/useRole";
import { ErrorBoundary } from "./ErrorBoundary";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

function useDisplayName(role: ReturnType<typeof useRole>["role"]) {
  const { actor, isFetching } = useBackend();
  const { isAuthenticated } = useAuth();

  const { data: studentProfile } = useQuery({
    queryKey: ["myStudentProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getMyStudentProfile();
    },
    enabled: !!actor && !isFetching && isAuthenticated && role === "student",
  });

  const { data: facultyProfile } = useQuery({
    queryKey: ["myFacultyProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getMyFacultyProfile();
    },
    enabled: !!actor && !isFetching && isAuthenticated && role === "faculty",
  });

  if (role === "student" && studentProfile) return studentProfile.name;
  if (role === "faculty" && facultyProfile) return facultyProfile.name;
  if (role === "admin") return "Administrator";
  return undefined;
}

export function Layout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { role } = useRole();
  const displayName = useDisplayName(role);

  return (
    <div
      className="flex h-screen overflow-hidden bg-background"
      data-ocid="layout.panel"
    >
      {/* Sidebar */}
      <Sidebar
        role={role}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((v) => !v)}
      />

      {/* Main */}
      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
        <TopBar role={role} userName={displayName} />

        <main
          className={cn("flex-1 overflow-y-auto bg-background", "p-6")}
          data-ocid="layout.main"
        >
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </main>

        {/* Footer */}
        <footer className="shrink-0 border-t border-border bg-muted/40 px-6 py-2.5 text-xs text-muted-foreground">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground transition-colors"
          >
            caffeine.ai
          </a>
        </footer>
      </div>
    </div>
  );
}
