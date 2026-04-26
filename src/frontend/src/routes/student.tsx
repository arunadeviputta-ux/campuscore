import { Navigate, createRoute } from "@tanstack/react-router";
import { Layout } from "../components/Layout";
import { ProtectedRoute } from "../components/ProtectedRoute";
import StudentAttendance from "../pages/student/StudentAttendance";
import StudentCatalog from "../pages/student/StudentCatalog";
import StudentCourses from "../pages/student/StudentCourses";
import StudentDashboard from "../pages/student/StudentDashboard";
import StudentFees from "../pages/student/StudentFees";
import StudentGradebook from "../pages/student/StudentGradebook";
import StudentIdCard from "../pages/student/StudentIdCard";
import StudentPayments from "../pages/student/StudentPayments";
import StudentProfile from "../pages/student/StudentProfile";
import { Route as RootRoute } from "./__root";

/* ── Parent: /student — auth guard ── */
export const Route = createRoute({
  getParentRoute: () => RootRoute,
  path: "/student",
  component: () => <ProtectedRoute allowedRole="student" />,
});

/* ── /student layout shell ── */
export const StudentLayoutRoute = createRoute({
  getParentRoute: () => Route,
  id: "student-layout",
  component: Layout,
});

/* ── /student/ → redirect to dashboard ── */
export const StudentIndexRoute = createRoute({
  getParentRoute: () => StudentLayoutRoute,
  path: "/",
  component: () => <Navigate to="/student/dashboard" />,
});

export const StudentDashboardRoute = createRoute({
  getParentRoute: () => StudentLayoutRoute,
  path: "/dashboard",
  component: StudentDashboard,
});

export const StudentProfileRoute = createRoute({
  getParentRoute: () => StudentLayoutRoute,
  path: "/profile",
  component: StudentProfile,
});

export const StudentIdCardRoute = createRoute({
  getParentRoute: () => StudentLayoutRoute,
  path: "/id-card",
  component: StudentIdCard,
});

export const StudentCoursesRoute = createRoute({
  getParentRoute: () => StudentLayoutRoute,
  path: "/courses",
  component: StudentCourses,
});

export const StudentGradebookRoute = createRoute({
  getParentRoute: () => StudentLayoutRoute,
  path: "/gradebook",
  component: StudentGradebook,
});

export const StudentAttendanceRoute = createRoute({
  getParentRoute: () => StudentLayoutRoute,
  path: "/attendance",
  component: StudentAttendance,
});

export const StudentCatalogRoute = createRoute({
  getParentRoute: () => StudentLayoutRoute,
  path: "/catalog",
  component: StudentCatalog,
});

export const StudentFeesRoute = createRoute({
  getParentRoute: () => StudentLayoutRoute,
  path: "/fees",
  component: StudentFees,
});

export const StudentPaymentsRoute = createRoute({
  getParentRoute: () => StudentLayoutRoute,
  path: "/payments",
  component: StudentPayments,
});
