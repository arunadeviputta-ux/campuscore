import { Skeleton } from "@/components/ui/skeleton";
import { Navigate, createRoute } from "@tanstack/react-router";
import { Suspense, lazy } from "react";
import { Layout } from "../components/Layout";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { Route as RootRoute } from "./__root";

const FacultyDashboard = lazy(
  () => import("../pages/faculty/FacultyDashboard"),
);
const FacultySchedule = lazy(() => import("../pages/faculty/FacultySchedule"));
const FacultyAttendance = lazy(
  () => import("../pages/faculty/FacultyAttendance"),
);
const FacultyMarks = lazy(() => import("../pages/faculty/FacultyMarks"));
const FacultyGrades = lazy(() => import("../pages/faculty/FacultyGrades"));
const FacultyRoster = lazy(() => import("../pages/faculty/FacultyRoster"));
const FacultySyllabus = lazy(() => import("../pages/faculty/FacultySyllabus"));

function PageLoader() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-48 rounded" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-28 w-full rounded-lg" />
        ))}
      </div>
    </div>
  );
}

function withSuspense(Component: React.ComponentType) {
  return function SuspenseWrapper() {
    return (
      <Suspense fallback={<PageLoader />}>
        <Component />
      </Suspense>
    );
  };
}

/* ── Parent: /faculty — auth guard ── */
export const Route = createRoute({
  getParentRoute: () => RootRoute,
  path: "/faculty",
  component: () => <ProtectedRoute allowedRole="faculty" />,
});

/* ── /faculty layout shell ── */
export const FacultyLayoutRoute = createRoute({
  getParentRoute: () => Route,
  id: "faculty-layout",
  component: Layout,
});

export const FacultyIndexRoute = createRoute({
  getParentRoute: () => FacultyLayoutRoute,
  path: "/",
  component: () => <Navigate to="/faculty/dashboard" />,
});

export const FacultyDashboardRoute = createRoute({
  getParentRoute: () => FacultyLayoutRoute,
  path: "/dashboard",
  component: withSuspense(FacultyDashboard),
});

export const FacultyScheduleRoute = createRoute({
  getParentRoute: () => FacultyLayoutRoute,
  path: "/schedule",
  component: withSuspense(FacultySchedule),
});

export const FacultyAttendanceRoute = createRoute({
  getParentRoute: () => FacultyLayoutRoute,
  path: "/attendance",
  component: withSuspense(FacultyAttendance),
});

export const FacultyMarksRoute = createRoute({
  getParentRoute: () => FacultyLayoutRoute,
  path: "/marks",
  component: withSuspense(FacultyMarks),
});

export const FacultyGradesRoute = createRoute({
  getParentRoute: () => FacultyLayoutRoute,
  path: "/grades",
  component: withSuspense(FacultyGrades),
});

export const FacultyRosterRoute = createRoute({
  getParentRoute: () => FacultyLayoutRoute,
  path: "/roster",
  component: withSuspense(FacultyRoster),
});

export const FacultySyllabusRoute = createRoute({
  getParentRoute: () => FacultyLayoutRoute,
  path: "/syllabus",
  component: withSuspense(FacultySyllabus),
});
