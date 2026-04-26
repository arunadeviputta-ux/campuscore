import { c as createLucideIcon, u as useBackend, i as useQueryClient, r as reactExports, a as useQuery, k as useMutation, j as jsxRuntimeExports, b as Card, f as CardContent, l as Label, S as Skeleton, m as Select, n as SelectTrigger, o as SelectValue, p as SelectContent, q as SelectItem, d as CardHeader, e as CardTitle, s as Button, X, T as Table, t as TableHeader, v as TableRow, w as TableHead, x as TableBody, y as TableCell, g as Badge, z as ue } from "./index-utSpfymP.js";
import { A as AttendanceStatus } from "./backend.d-CEMDhhER.js";
import { S as Save } from "./save-CcnAT71L.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "M18 6 7 17l-5-5", key: "116fxf" }],
  ["path", { d: "m22 10-7.5 7.5L13 16", key: "ke71qq" }]
];
const CheckCheck = createLucideIcon("check-check", __iconNode);
function todayISO() {
  return (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
}
function dateToTimestamp(dateStr) {
  return BigInt(new Date(dateStr).getTime()) * BigInt(1e6);
}
function formatDate(ts) {
  return new Date(Number(ts) / 1e6).toLocaleDateString();
}
function FacultyAttendance() {
  const { actor, isFetching } = useBackend();
  const qc = useQueryClient();
  const [selectedCourseId, setSelectedCourseId] = reactExports.useState("");
  const [selectedDate, setSelectedDate] = reactExports.useState(todayISO());
  const [statusMap, setStatusMap] = reactExports.useState({});
  const [dateFrom, setDateFrom] = reactExports.useState("");
  const [dateTo, setDateTo] = reactExports.useState("");
  const { data: profile } = useQuery({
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
  const courseId = selectedCourseId ? BigInt(selectedCourseId) : null;
  const { data: roster = [], isLoading: rosterLoading } = useQuery({
    queryKey: ["roster", courseId],
    queryFn: async () => {
      if (!actor || courseId === null) return [];
      return actor.getFacultyStudentRoster(courseId);
    },
    enabled: !!actor && !isFetching && courseId !== null
  });
  const { data: history = [], isLoading: historyLoading } = useQuery({
    queryKey: ["attendance", facultyId, courseId],
    queryFn: async () => {
      if (!actor || facultyId === null || courseId === null) return [];
      return actor.getAttendanceByFacultyCourse(facultyId, courseId);
    },
    enabled: !!actor && !isFetching && facultyId !== null && courseId !== null
  });
  const initStatuses = (students) => {
    const map = {};
    for (const s of students) {
      if (!map[String(s.id)]) map[String(s.id)] = AttendanceStatus.present;
    }
    setStatusMap(map);
  };
  const handleCourseChange = (val) => {
    setSelectedCourseId(val);
    setStatusMap({});
  };
  const setAll = (status) => {
    const map = {};
    for (const s of roster) {
      map[String(s.id)] = status;
    }
    setStatusMap(map);
  };
  const { mutate: saveAttendance, isPending: saving } = useMutation({
    mutationFn: async () => {
      if (!actor || facultyId === null || courseId === null) return;
      const dateTs = dateToTimestamp(selectedDate);
      for (const student of roster) {
        const sid = student.id;
        const status = statusMap[String(sid)] ?? AttendanceStatus.present;
        await actor.markAttendance(sid, courseId, dateTs, status, facultyId);
      }
    },
    onSuccess: () => {
      ue.success("Attendance saved successfully");
      qc.invalidateQueries({ queryKey: ["attendance", facultyId, courseId] });
    },
    onError: () => ue.error("Failed to save attendance")
  });
  const filteredHistory = history.filter((r) => {
    const d = new Date(Number(r.date) / 1e6);
    if (dateFrom && d < new Date(dateFrom)) return false;
    if (dateTo && d > new Date(dateTo)) return false;
    return true;
  });
  const statusBadge = (s) => {
    if (s === AttendanceStatus.present)
      return /* @__PURE__ */ jsxRuntimeExports.jsx(Badge, { className: "bg-accent/20 text-accent border-0 text-xs", children: "Present" });
    if (s === AttendanceStatus.late)
      return /* @__PURE__ */ jsxRuntimeExports.jsx(Badge, { className: "bg-chart-3/20 text-chart-3 border-0 text-xs", children: "Late" });
    return /* @__PURE__ */ jsxRuntimeExports.jsx(Badge, { className: "bg-destructive/20 text-destructive border-0 text-xs", children: "Absent" });
  };
  const hasInitialized = roster.length > 0 && Object.keys(statusMap).length === 0;
  if (hasInitialized) initStatuses(roster);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6", "data-ocid": "faculty_attendance.page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-2xl font-bold text-foreground", children: "Attendance Register" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm mt-1", children: "Mark and track student attendance" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { className: "border-border", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "pt-5 pb-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-4 items-end", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5 min-w-[200px]", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-xs text-muted-foreground", children: "Course" }),
        coursesLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-9 w-full" }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Select,
          {
            value: selectedCourseId,
            onValueChange: handleCourseChange,
            "data-ocid": "attendance.course.select",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, { placeholder: "Select course…" }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(SelectContent, { children: courses.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsxs(SelectItem, { value: String(c.id), children: [
                c.name,
                " (",
                c.code,
                ")"
              ] }, String(c.id))) })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-xs text-muted-foreground", children: "Date" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "date",
            value: selectedDate,
            onChange: (e) => setSelectedDate(e.target.value),
            className: "h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring",
            "data-ocid": "attendance.date.input"
          }
        )
      ] })
    ] }) }) }),
    courseId && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      Card,
      {
        className: "border-border",
        "data-ocid": "faculty.attendance.roster.card",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs(CardHeader, { className: "pb-3 flex flex-row items-center justify-between", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { className: "text-base font-semibold", children: "Mark Attendance" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                Button,
                {
                  size: "sm",
                  variant: "outline",
                  onClick: () => setAll(AttendanceStatus.present),
                  "data-ocid": "attendance.mark_all_present.button",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(CheckCheck, { size: 14, className: "mr-1" }),
                    "All Present"
                  ]
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                Button,
                {
                  size: "sm",
                  variant: "outline",
                  onClick: () => setAll(AttendanceStatus.absent),
                  "data-ocid": "attendance.mark_all_absent.button",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(X, { size: 14, className: "mr-1" }),
                    "All Absent"
                  ]
                }
              )
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { children: rosterLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", children: [1, 2, 3, 4, 5].map((i) => /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-12 w-full" }, i)) }) : roster.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(
            "div",
            {
              className: "py-10 text-center text-muted-foreground text-sm",
              "data-ocid": "attendance.roster.empty_state",
              children: "No students enrolled in this course."
            }
          ) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(Table, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(TableHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(TableRow, { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { children: "Student" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { children: "Enrollment ID" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { children: "Status" })
              ] }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(TableBody, { children: roster.map((s, idx) => {
                const sid = String(s.id);
                const current = statusMap[sid] ?? AttendanceStatus.present;
                return /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  TableRow,
                  {
                    "data-ocid": `attendance.student.item.${idx + 1}`,
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { className: "font-medium", children: s.name }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { className: "text-muted-foreground text-sm", children: s.enrollmentId }),
                      /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex gap-2", children: [
                        {
                          v: AttendanceStatus.present,
                          label: "Present"
                        },
                        {
                          v: AttendanceStatus.absent,
                          label: "Absent"
                        },
                        { v: AttendanceStatus.late, label: "Late" }
                      ].map(({ v, label }) => /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "button",
                        {
                          onClick: () => setStatusMap((m) => ({ ...m, [sid]: v })),
                          type: "button",
                          className: `rounded-full px-2.5 py-0.5 text-xs font-medium border transition-smooth ${current === v ? v === AttendanceStatus.present ? "bg-accent text-accent-foreground border-accent" : v === AttendanceStatus.absent ? "bg-destructive text-destructive-foreground border-destructive" : "bg-chart-3/80 text-primary-foreground border-chart-3" : "bg-muted text-muted-foreground border-border hover:border-primary/40"}`,
                          "data-ocid": `attendance.${label.toLowerCase()}.toggle.${idx + 1}`,
                          children: label
                        },
                        v
                      )) }) })
                    ]
                  },
                  sid
                );
              }) })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-4 flex justify-end", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
              Button,
              {
                onClick: () => saveAttendance(),
                disabled: saving || roster.length === 0,
                "data-ocid": "attendance.save.submit_button",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Save, { size: 15, className: "mr-1.5" }),
                  saving ? "Saving…" : "Save Attendance"
                ]
              }
            ) })
          ] }) })
        ]
      }
    ),
    courseId && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      Card,
      {
        className: "border-border",
        "data-ocid": "faculty.attendance.history.card",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { className: "pb-3", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { className: "text-base font-semibold", children: "Attendance History" }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-3 mb-4 items-end", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-xs text-muted-foreground", children: "From" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    type: "date",
                    value: dateFrom,
                    onChange: (e) => setDateFrom(e.target.value),
                    className: "h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring",
                    "data-ocid": "attendance.history.date_from.input"
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-xs text-muted-foreground", children: "To" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  "input",
                  {
                    type: "date",
                    value: dateTo,
                    onChange: (e) => setDateTo(e.target.value),
                    className: "h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring",
                    "data-ocid": "attendance.history.date_to.input"
                  }
                )
              ] })
            ] }),
            historyLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-32 w-full" }) : filteredHistory.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                className: "py-8 text-center text-muted-foreground text-sm",
                "data-ocid": "attendance.history.empty_state",
                children: "No attendance records found for this range."
              }
            ) : /* @__PURE__ */ jsxRuntimeExports.jsxs(Table, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(TableHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(TableRow, { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { children: "Date" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { children: "Student ID" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { children: "Status" })
              ] }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(TableBody, { children: filteredHistory.slice(0, 50).map((r, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
                TableRow,
                {
                  "data-ocid": `attendance.history.item.${idx + 1}`,
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { className: "text-sm", children: formatDate(r.date) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { className: "text-muted-foreground text-sm", children: String(r.studentId) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { children: statusBadge(r.status) })
                  ]
                },
                String(r.id)
              )) })
            ] })
          ] })
        ]
      }
    )
  ] });
}
export {
  FacultyAttendance as default
};
