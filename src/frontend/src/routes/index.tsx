import { Button } from "@/components/ui/button";
import { createRoute, useNavigate } from "@tanstack/react-router";
import { BookOpen, GraduationCap, Loader2, Shield } from "lucide-react";
import { useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import { useRole } from "../hooks/useRole";
import { Route as RootRoute } from "./__root";

export const Route = createRoute({
  getParentRoute: () => RootRoute,
  path: "/",
  component: LoginPage,
});

function LoginPage() {
  const { isAuthenticated, login, loginStatus } = useAuth();
  const { role, isLoading } = useRole();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated || isLoading) return;
    if (role === "student") navigate({ to: "/student/dashboard" });
    else if (role === "faculty") navigate({ to: "/faculty/dashboard" });
    else if (role === "admin") navigate({ to: "/admin/dashboard" });
    else navigate({ to: "/onboarding" });
  }, [isAuthenticated, role, isLoading, navigate]);

  const isLoggingIn =
    loginStatus === "logging-in" || (isAuthenticated && isLoading);

  const features = [
    {
      icon: GraduationCap,
      title: "Student Portal",
      desc: "View grades, attendance, courses, and fees in one place.",
      colorClass: "text-primary",
      bgClass: "bg-primary/10",
    },
    {
      icon: BookOpen,
      title: "Faculty Portal",
      desc: "Manage schedules, mark attendance, and enter grades.",
      colorClass: "text-accent",
      bgClass: "bg-accent/10",
    },
    {
      icon: Shield,
      title: "Admin Portal",
      desc: "Oversee departments, courses, exams, and reports.",
      colorClass: "text-destructive",
      bgClass: "bg-destructive/10",
    },
  ];

  return (
    <div
      className="min-h-screen bg-background flex flex-col"
      data-ocid="login.page"
    >
      {/* Top bar */}
      <header className="border-b border-border bg-card shadow-sm px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
            <GraduationCap className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-display text-xl font-bold tracking-tight text-foreground">
            Campus<span className="text-primary">Core</span>
          </span>
        </div>
        <span className="text-xs text-muted-foreground hidden sm:block">
          Institutional Management System
        </span>
      </header>

      {/* Hero */}
      <main className="flex flex-1 items-center justify-center px-6 py-16 bg-background">
        <div className="w-full max-w-4xl space-y-12">
          {/* Headline */}
          <div className="text-center space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/50 px-3 py-1 text-xs text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              Powered by Internet Identity
            </div>
            <h1 className="font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
              Your campus,{" "}
              <span className="text-primary">all in one place.</span>
            </h1>
            <p className="mx-auto max-w-lg text-base text-muted-foreground leading-relaxed">
              CampusCore brings together students, faculty, and administrators
              in a unified platform — secure, real-time, and built on the
              Internet Computer.
            </p>
          </div>

          {/* Portal cards */}
          <div className="grid gap-4 sm:grid-cols-3">
            {features.map(
              ({ icon: Icon, title, desc, colorClass, bgClass }) => (
                <div
                  key={title}
                  className="kpi-card flex flex-col gap-3 rounded-lg p-5 transition-smooth hover:-translate-y-0.5"
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg ${bgClass}`}
                  >
                    <Icon className={`h-5 w-5 ${colorClass}`} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{title}</h3>
                    <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                      {desc}
                    </p>
                  </div>
                </div>
              ),
            )}
          </div>

          {/* CTA */}
          <div className="flex flex-col items-center gap-3">
            <Button
              size="lg"
              onClick={login}
              disabled={isLoggingIn}
              className="min-w-48 font-semibold"
              data-ocid="login.signin_button"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Signing in…
                </>
              ) : (
                <>
                  <Shield className="mr-2 h-4 w-4" />
                  Sign in with Internet Identity
                </>
              )}
            </Button>
            <p className="text-xs text-muted-foreground">
              Your role is determined automatically after login.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/40 px-8 py-3 text-center text-xs text-muted-foreground">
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
  );
}
