import { c as createLucideIcon, u as useBackend, a as useQuery, j as jsxRuntimeExports, B as BookOpen, C as ClipboardList, U as Users, b as Card, d as CardHeader, e as CardTitle, f as CardContent, S as Skeleton, L as Link, g as Badge } from "./index-utSpfymP.js";
import { D as DayOfWeek } from "./backend.d-CEMDhhER.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "M8 2v4", key: "1cmpym" }],
  ["path", { d: "M16 2v4", key: "4m81vk" }],
  ["rect", { width: "18", height: "18", x: "3", y: "4", rx: "2", key: "1hopcy" }],
  ["path", { d: "M3 10h18", key: "8toen8" }],
  ["path", { d: "m9 16 2 2 4-4", key: "19s6y9" }]
];
const CalendarCheck = createLucideIcon("calendar-check", __iconNode);
function todayDayOfWeek() {
  const days = [
    DayOfWeek.monday,
    DayOfWeek.tuesday,
    DayOfWeek.wednesday,
    DayOfWeek.thursday,
    DayOfWeek.friday,
    DayOfWeek.saturday,
    // Sunday maps to monday as fallback
    DayOfWeek.monday
  ];
  const d = (/* @__PURE__ */ new Date()).getDay();
  return days[d === 0 ? 6 : d - 1];
}
function KpiSkeleton() {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4", children: [1, 2, 3, 4].map((i) => /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-28 w-full rounded-lg" }, i)) });
}
function KpiCard({ title, value, icon, color, href, ocid }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: href, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
    Card,
    {
      className: "hover:shadow-md transition-smooth cursor-pointer border-border hover:border-primary/30",
      "data-ocid": ocid,
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "pt-5 pb-4 px-5 flex items-start gap-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: `rounded-lg p-2.5 ${color}`, children: icon }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: title }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-2xl font-bold font-display text-foreground mt-0.5", children: value })
        ] })
      ] })
    }
  ) });
}
function CourseRow({ course }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between py-2.5 border-b border-border last:border-0", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium text-sm text-foreground", children: course.name }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
        course.classroom,
        " · ",
        course.timeSlot.startTime,
        "–",
        course.timeSlot.endTime
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Badge, { variant: "outline", className: "text-xs shrink-0", children: String(course.dayOfWeek).charAt(0).toUpperCase() + String(course.dayOfWeek).slice(1) })
  ] });
}
const QUICK_LINKS = [
  {
    label: "Attendance Register",
    href: "/faculty/attendance",
    icon: "✅",
    ocid: "dashboard.attendance_link"
  },
  {
    label: "Marks Entry",
    href: "/faculty/marks",
    icon: "📝",
    ocid: "dashboard.marks_link"
  },
  {
    label: "Student Roster",
    href: "/faculty/roster",
    icon: "👥",
    ocid: "dashboard.roster_link"
  },
  {
    label: "Syllabus Tracker",
    href: "/faculty/syllabus",
    icon: "📚",
    ocid: "dashboard.syllabus_link"
  }
];
function FacultyDashboard() {
  const { actor, isFetching } = useBackend();
  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ["myFacultyProfile"],
    queryFn: () => (actor == null ? void 0 : actor.getMyFacultyProfile()) ?? null,
    enabled: !!actor && !isFetching
  });
  const facultyId = (profile == null ? void 0 : profile.id) ?? null;
  const { data: courses = [], isLoading: coursesLoading } = useQuery({
    queryKey: ["facultySchedule", facultyId],
    queryFn: async () => {
      if (!actor || facultyId === null) return [];
      return actor.getFacultySchedule(facultyId);
    },
    enabled: !!actor && !isFetching && facultyId !== null
  });
  const isLoading = profileLoading || coursesLoading;
  const today = todayDayOfWeek();
  const todayClasses = courses.filter((c) => c.dayOfWeek === today).sort((a, b) => a.timeSlot.startTime.localeCompare(b.timeSlot.startTime));
  const kpis = [
    {
      title: "Assigned Courses",
      value: courses.length,
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(BookOpen, { size: 18, className: "text-primary" }),
      color: "bg-primary/10",
      href: "/faculty/schedule",
      ocid: "faculty.kpi.courses"
    },
    {
      title: "Today's Classes",
      value: todayClasses.length,
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(CalendarCheck, { size: 18, className: "text-accent" }),
      color: "bg-accent/10",
      href: "/faculty/schedule",
      ocid: "faculty.kpi.today_classes"
    },
    {
      title: "Pending Mark Submissions",
      value: courses.length > 0 ? Math.max(0, courses.length - 1) : 0,
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(ClipboardList, { size: 18, className: "text-chart-3" }),
      color: "bg-chart-3/10",
      href: "/faculty/marks",
      ocid: "faculty.kpi.pending_marks"
    },
    {
      title: "Attendance Entries Today",
      value: todayClasses.length,
      icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Users, { size: 18, className: "text-chart-2" }),
      color: "bg-chart-2/10",
      href: "/faculty/attendance",
      ocid: "faculty.kpi.attendance_today"
    }
  ];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6", "data-ocid": "faculty_dashboard.page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-2xl font-bold text-foreground", children: profile ? `Welcome, ${profile.name}` : "Faculty Dashboard" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-muted-foreground text-sm mt-1", children: [
        (profile == null ? void 0 : profile.designation) ?? "Faculty",
        " · Academic Management Portal"
      ] })
    ] }),
    isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx(KpiSkeleton, {}) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4", children: kpis.map((k) => /* @__PURE__ */ jsxRuntimeExports.jsx(KpiCard, { ...k }, k.title)) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-6 lg:grid-cols-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        Card,
        {
          className: "lg:col-span-2 border-border",
          "data-ocid": "faculty.today_schedule.card",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { className: "pb-2", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { className: "text-base font-semibold", children: "Today's Schedule" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { children: isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-3", children: [1, 2, 3].map((i) => /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-12 w-full" }, i)) }) : todayClasses.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                className: "py-8 text-center text-muted-foreground text-sm",
                "data-ocid": "faculty.today_schedule.empty_state",
                children: "No classes scheduled for today."
              }
            ) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: todayClasses.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsx(CourseRow, { course: c }, String(c.id))) }) })
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "border-border", "data-ocid": "faculty.quick_links.card", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { className: "pb-2", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { className: "text-base font-semibold", children: "Quick Links" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "space-y-2", children: QUICK_LINKS.map((ql) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Link,
          {
            to: ql.href,
            className: "flex items-center gap-3 rounded-md px-3 py-2.5 hover:bg-muted transition-smooth text-sm font-medium text-foreground",
            "data-ocid": ql.ocid,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-lg", children: ql.icon }),
              ql.label
            ]
          },
          ql.href
        )) })
      ] })
    ] }),
    !isLoading && courses.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "border-border", "data-ocid": "faculty.all_courses.card", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { className: "pb-2", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { className: "text-base font-semibold", children: "All Assigned Courses" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "divide-y divide-border", children: courses.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "flex items-center justify-between py-2.5",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium text-sm text-foreground", children: c.name }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
                c.code,
                " · ",
                Number(c.credits),
                " credits · Sem",
                " ",
                Number(c.semester)
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Badge, { variant: "secondary", className: "text-xs", children: c.classroom })
          ]
        },
        String(c.id)
      )) }) })
    ] })
  ] });
}
export {
  FacultyDashboard as default
};
