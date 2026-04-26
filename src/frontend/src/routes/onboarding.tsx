import { Button } from "@/components/ui/button";
import { createRoute, useNavigate } from "@tanstack/react-router";
import { GraduationCap, Loader2, LogOut } from "lucide-react";
import { useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import { useRole } from "../hooks/useRole";
import { Route as RootRoute } from "./__root";

export const OnboardingRoute = createRoute({
  getParentRoute: () => RootRoute,
  path: "/onboarding",
  component: OnboardingPage,
});

function OnboardingPage() {
  const { isAuthenticated, logout, principal } = useAuth();
  const { role, isLoading } = useRole();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate({ to: "/" });
      return;
    }
    if (!isLoading && role !== "unassigned") {
      if (role === "student") navigate({ to: "/student/dashboard" });
      else if (role === "faculty") navigate({ to: "/faculty/dashboard" });
      else if (role === "admin") navigate({ to: "/admin/dashboard" });
    }
  }, [isAuthenticated, role, isLoading, navigate]);

  return (
    <div
      className="min-h-screen bg-background flex flex-col items-center justify-center p-8"
      data-ocid="onboarding.page"
    >
      <div className="w-full max-w-md space-y-6 text-center">
        <div className="flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <GraduationCap className="h-8 w-8 text-muted-foreground" />
          </div>
        </div>
        <div className="space-y-2">
          <h1 className="font-display text-2xl font-bold text-foreground">
            Waiting for role assignment
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Your account has been created but a role has not been assigned yet.
            Please contact your institution&apos;s administrator to get access.
          </p>
          {principal && (
            <p className="mt-2 rounded-md bg-muted px-3 py-2 font-mono text-xs text-muted-foreground break-all">
              Principal: {principal}
            </p>
          )}
        </div>
        {isLoading && (
          <div
            className="flex items-center justify-center gap-2 text-sm text-muted-foreground"
            data-ocid="onboarding.loading_state"
          >
            <Loader2 className="h-4 w-4 animate-spin" />
            Checking role…
          </div>
        )}
        <Button
          variant="outline"
          onClick={logout}
          className="mt-4"
          data-ocid="onboarding.logout_button"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Sign out
        </Button>
      </div>
    </div>
  );
}
