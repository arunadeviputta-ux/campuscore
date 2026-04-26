import { RouterProvider, createRouter } from "@tanstack/react-router";

// Root
import { Route as RootRoute } from "./routes/__root";
// Admin
import {
  AdminAttendanceReportsRoute,
  AdminCoursesRoute,
  AdminDashboardRoute,
  AdminDepartmentsRoute,
  AdminExamsRoute,
  AdminIndexRoute,
  AdminLayoutRoute,
  AdminResultsRoute,
  Route as AdminRoute,
  AdminTimetableRoute,
} from "./routes/admin";
// Faculty
import {
  FacultyAttendanceRoute,
  FacultyDashboardRoute,
  FacultyGradesRoute,
  FacultyIndexRoute,
  FacultyLayoutRoute,
  FacultyMarksRoute,
  FacultyRosterRoute,
  Route as FacultyRoute,
  FacultyScheduleRoute,
  FacultySyllabusRoute,
} from "./routes/faculty";
// Index
import { Route as IndexRoute } from "./routes/index";
// Onboarding
import { OnboardingRoute } from "./routes/onboarding";
// Student
import {
  StudentAttendanceRoute,
  StudentCatalogRoute,
  StudentCoursesRoute,
  StudentDashboardRoute,
  StudentFeesRoute,
  StudentGradebookRoute,
  StudentIdCardRoute,
  StudentIndexRoute,
  StudentLayoutRoute,
  StudentPaymentsRoute,
  StudentProfileRoute,
  Route as StudentRoute,
} from "./routes/student";

const routeTree = RootRoute.addChildren([
  IndexRoute,
  OnboardingRoute,
  StudentRoute.addChildren([
    StudentLayoutRoute.addChildren([
      StudentIndexRoute,
      StudentDashboardRoute,
      StudentProfileRoute,
      StudentIdCardRoute,
      StudentCoursesRoute,
      StudentGradebookRoute,
      StudentAttendanceRoute,
      StudentCatalogRoute,
      StudentFeesRoute,
      StudentPaymentsRoute,
    ]),
  ]),
  AdminRoute.addChildren([
    AdminLayoutRoute.addChildren([
      AdminIndexRoute,
      AdminDashboardRoute,
      AdminDepartmentsRoute,
      AdminCoursesRoute,
      AdminTimetableRoute,
      AdminExamsRoute,
      AdminAttendanceReportsRoute,
      AdminResultsRoute,
    ]),
  ]),
  FacultyRoute.addChildren([
    FacultyLayoutRoute.addChildren([
      FacultyIndexRoute,
      FacultyDashboardRoute,
      FacultyScheduleRoute,
      FacultyAttendanceRoute,
      FacultyMarksRoute,
      FacultyGradesRoute,
      FacultyRosterRoute,
      FacultySyllabusRoute,
    ]),
  ]),
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
