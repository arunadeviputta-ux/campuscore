import { u as useBackend, a as useQuery, j as jsxRuntimeExports, b as Card, d as CardHeader, e as CardTitle, f as CardContent, S as Skeleton, g as Badge, M as MapPin, h as Clock } from "./index-utSpfymP.js";
import { D as DayOfWeek } from "./backend.d-CEMDhhER.js";
const DAY_LABELS = [
  { key: DayOfWeek.monday, label: "Monday" },
  { key: DayOfWeek.tuesday, label: "Tuesday" },
  { key: DayOfWeek.wednesday, label: "Wednesday" },
  { key: DayOfWeek.thursday, label: "Thursday" },
  { key: DayOfWeek.friday, label: "Friday" },
  { key: DayOfWeek.saturday, label: "Saturday" }
];
function DayColumn({
  label,
  courses
}) {
  const sorted = [...courses].sort(
    (a, b) => a.timeSlot.startTime.localeCompare(b.timeSlot.startTime)
  );
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-w-[130px]", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bg-primary/10 rounded-t-md px-2 py-1.5 text-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold text-primary", children: label }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "border border-t-0 border-border rounded-b-md min-h-[80px] p-1.5 space-y-1.5 bg-card", children: sorted.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-center h-16", children: /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "—" }) }) : sorted.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "bg-primary/5 border border-primary/20 rounded px-2 py-1.5",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold text-foreground truncate", children: c.name }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[10px] text-muted-foreground flex items-center gap-0.5 mt-0.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { size: 9 }),
            c.timeSlot.startTime,
            "–",
            c.timeSlot.endTime
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-[10px] text-muted-foreground flex items-center gap-0.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { size: 9 }),
            c.classroom
          ] })
        ]
      },
      String(c.id)
    )) })
  ] });
}
function FacultySchedule() {
  const { actor, isFetching } = useBackend();
  const { data: profile } = useQuery({
    queryKey: ["myFacultyProfile"],
    queryFn: () => (actor == null ? void 0 : actor.getMyFacultyProfile()) ?? null,
    enabled: !!actor && !isFetching
  });
  const facultyId = (profile == null ? void 0 : profile.id) ?? null;
  const { data: courses = [], isLoading } = useQuery({
    queryKey: ["facultySchedule", facultyId],
    queryFn: async () => {
      if (!actor || facultyId === null) return [];
      return actor.getFacultySchedule(facultyId);
    },
    enabled: !!actor && !isFetching && facultyId !== null
  });
  const coursesByDay = (day) => courses.filter((c) => c.dayOfWeek === day);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6", "data-ocid": "faculty_schedule.page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-2xl font-bold text-foreground", children: "My Schedule" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm mt-1", children: "Weekly timetable and assigned courses" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "border-border", "data-ocid": "faculty.schedule.weekly_grid", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { className: "pb-3", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { className: "text-base font-semibold", children: "Weekly Overview" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { children: isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-3 gap-3 sm:grid-cols-6", children: [1, 2, 3, 4, 5, 6].map((i) => /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-32 w-full rounded-md" }, i)) }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-x-auto", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex gap-2 min-w-[700px]", children: DAY_LABELS.map((d) => /* @__PURE__ */ jsxRuntimeExports.jsx(
        DayColumn,
        {
          label: d.label,
          courses: coursesByDay(d.key)
        },
        d.key
      )) }) }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "border-border", "data-ocid": "faculty.schedule.course_list", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { className: "pb-3", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { className: "text-base font-semibold", children: "Assigned Courses" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { children: isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-3", children: [1, 2, 3].map((i) => /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-16 w-full rounded-md" }, i)) }) : courses.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          className: "py-12 text-center text-muted-foreground text-sm",
          "data-ocid": "faculty.schedule.empty_state",
          children: "No courses assigned yet. Contact admin to assign courses."
        }
      ) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "divide-y divide-border", children: courses.map((c, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "flex flex-wrap items-center justify-between gap-3 py-3",
          "data-ocid": `faculty.schedule.course.item.${idx + 1}`,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-0.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold text-sm text-foreground", children: c.name }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(Badge, { variant: "outline", className: "text-xs", children: c.code })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
                "Semester ",
                Number(c.semester),
                " · ",
                Number(c.credits),
                " ",
                "credits"
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-4 text-xs text-muted-foreground", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { size: 12 }),
                c.classroom
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { size: 12 }),
                c.timeSlot.startTime,
                "–",
                c.timeSlot.endTime
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Badge, { variant: "secondary", className: "text-xs capitalize", children: String(c.dayOfWeek) })
            ] })
          ]
        },
        String(c.id)
      )) }) })
    ] })
  ] });
}
export {
  FacultySchedule as default
};
