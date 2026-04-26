import { Skeleton } from "@/components/ui/skeleton";
import { Navigate, Outlet } from "@tanstack/react-router";
import { useAuth } from "../hooks/useAuth";
import { useRole } from "../hooks/useRole";
import type { PortalRole } from "../types/index";

interface ProtectedRouteProps {
  allowedRole: PortalRole;
}

export function ProtectedRoute({ allowedRole }: ProtectedRouteProps) {
  const { isAuthenticated, loginStatus } = useAuth();
  const { role, isLoading } = useRole();

  const isLoggingIn = loginStatus === "logging-in";

  if (isLoggingIn || (isAuthenticated && isLoading)) {
    return (
      <div
        className="flex min-h-screen flex-col gap-4 p-8"
        data-ocid="protected_route.loading_state"
      >
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/" />;
  }

  if (role === "unassigned") {
    return <Navigate to="/onboarding" />;
  }

  if (role !== allowedRole) {
    const redirectMap: Record<PortalRole, string> = {
      student: "/student/dashboard",
      faculty: "/faculty/dashboard",
      admin: "/admin/dashboard",
      unassigned: "/onboarding",
    };
    return <Navigate to={redirectMap[role]} />;
  }

  return <Outlet />;
}
