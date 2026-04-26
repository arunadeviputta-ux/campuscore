import { Navigate, createRoute } from "@tanstack/react-router";
import { Layout } from "../components/Layout";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { AdminAttendanceReports } from "../pages/admin/AdminAttendanceReports";
import { AdminCourses } from "../pages/admin/AdminCourses";
import { AdminDashboard } from "../pages/admin/AdminDashboard";
import { AdminDepartments } from "../pages/admin/AdminDepartments";
import { AdminExams } from "../pages/admin/AdminExams";
import { AdminResults } from "../pages/admin/AdminResults";
import { AdminTimetable } from "../pages/admin/AdminTimetable";
import { Route as RootRoute } from "./__root";

/* ── Parent: /admin — auth guard ── */
export const Route = createRoute({
  getParentRoute: () => RootRoute,
  path: "/admin",
  component: () => <ProtectedRoute allowedRole="admin" />,
});

/* ── /admin layout shell ── */
export const AdminLayoutRoute = createRoute({
  getParentRoute: () => Route,
  id: "admin-layout",
  component: Layout,
});

export const AdminIndexRoute = createRoute({
  getParentRoute: () => AdminLayoutRoute,
  path: "/",
  component: () => <Navigate to="/admin/dashboard" />,
});

export const AdminDashboardRoute = createRoute({
  getParentRoute: () => AdminLayoutRoute,
  path: "/dashboard",
  component: AdminDashboard,
});

export const AdminDepartmentsRoute = createRoute({
  getParentRoute: () => AdminLayoutRoute,
  path: "/departments",
  component: AdminDepartments,
});

export const AdminCoursesRoute = createRoute({
  getParentRoute: () => AdminLayoutRoute,
  path: "/courses",
  component: AdminCourses,
});

export const AdminTimetableRoute = createRoute({
  getParentRoute: () => AdminLayoutRoute,
  path: "/timetable",
  component: AdminTimetable,
});

export const AdminExamsRoute = createRoute({
  getParentRoute: () => AdminLayoutRoute,
  path: "/exams",
  component: AdminExams,
});

export const AdminAttendanceReportsRoute = createRoute({
  getParentRoute: () => AdminLayoutRoute,
  path: "/attendance-reports",
  component: AdminAttendanceReports,
});

export const AdminResultsRoute = createRoute({
  getParentRoute: () => AdminLayoutRoute,
  path: "/results",
  component: AdminResults,
});
