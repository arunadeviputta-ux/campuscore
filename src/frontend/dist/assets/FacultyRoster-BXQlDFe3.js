import { c as createLucideIcon, u as useBackend, r as reactExports, a as useQuery, j as jsxRuntimeExports, b as Card, f as CardContent, l as Label, S as Skeleton, m as Select, n as SelectTrigger, o as SelectValue, p as SelectContent, q as SelectItem, I as Input, d as CardHeader, e as CardTitle, T as Table, t as TableHeader, v as TableRow, w as TableHead, x as TableBody, y as TableCell, J as ChevronRight, g as Badge, s as Button, X, K as User } from "./index-utSpfymP.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  ["path", { d: "m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7", key: "132q7q" }],
  ["rect", { x: "2", y: "4", width: "20", height: "16", rx: "2", key: "izxlao" }]
];
const Mail = createLucideIcon("mail", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  [
    "path",
    {
      d: "M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384",
      key: "9njp5v"
    }
  ]
];
const Phone = createLucideIcon("phone", __iconNode);
function EnrollmentBadge({ status }) {
  const variants = {
    active: "bg-accent/15 text-accent border-accent/30",
    inactive: "bg-muted text-muted-foreground border-border",
    graduated: "bg-primary/15 text-primary border-primary/30",
    suspended: "bg-destructive/15 text-destructive border-destructive/30"
  };
  const cls = variants[status] ?? variants.inactive;
  return /* @__PURE__ */ jsxRuntimeExports.jsx(Badge, { variant: "outline", className: `text-xs capitalize ${cls}`, children: status });
}
function StudentSidePanel({
  student,
  onClose
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "fixed inset-y-0 right-0 z-50 w-80 bg-card border-l border-border shadow-xl flex flex-col",
      "data-ocid": "roster.student_panel.panel",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between px-5 py-4 border-b border-border", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-semibold text-foreground", children: "Student Profile" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Button,
            {
              variant: "ghost",
              size: "icon",
              onClick: onClose,
              "data-ocid": "roster.student_panel.close_button",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { size: 16 })
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 overflow-y-auto p-5 space-y-5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center gap-2 text-center", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(User, { size: 28, className: "text-primary" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-bold text-foreground text-lg", children: student.name }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: student.enrollmentId }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-1.5", children: /* @__PURE__ */ jsxRuntimeExports.jsx(EnrollmentBadge, { status: student.enrollmentStatus }) })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3 text-sm", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold text-muted-foreground uppercase tracking-wide", children: "Contact" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-foreground", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Mail, { size: 13, className: "text-muted-foreground shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "break-all", children: student.email })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-foreground", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Phone, { size: 13, className: "text-muted-foreground shrink-0" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: student.contactDetails.phone })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold text-muted-foreground uppercase tracking-wide", children: "Academic" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-muted/40 rounded-md p-2 text-center", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Semester" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-bold text-foreground", children: Number(student.currentSemester) })
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-muted/40 rounded-md p-2 text-center", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Branch" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-bold text-foreground text-xs truncate", children: String(student.branchId) })
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold text-muted-foreground uppercase tracking-wide", children: "Address" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-foreground leading-relaxed", children: [
                student.contactDetails.address,
                ", ",
                student.contactDetails.city
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold text-muted-foreground uppercase tracking-wide", children: "Emergency Contact" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-foreground", children: [
                student.emergencyContact.name,
                " ",
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-muted-foreground", children: [
                  "(",
                  student.emergencyContact.relation,
                  ")"
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5 text-foreground", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Phone, { size: 12, className: "text-muted-foreground" }),
                student.emergencyContact.phone
              ] })
            ] })
          ] })
        ] })
      ]
    }
  );
}
function FacultyRoster() {
  const { actor, isFetching } = useBackend();
  const [selectedCourseId, setSelectedCourseId] = reactExports.useState("");
  const [search, setSearch] = reactExports.useState("");
  const [selectedStudent, setSelectedStudent] = reactExports.useState(
    null
  );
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
  const filtered = roster.filter((s) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return s.name.toLowerCase().includes(q) || s.enrollmentId.toLowerCase().includes(q) || s.email.toLowerCase().includes(q);
  });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6 relative", "data-ocid": "faculty_roster.page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-2xl font-bold text-foreground", children: "Student Roster" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm mt-1", children: "View and search enrolled students per course" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { className: "border-border", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "pt-5 pb-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-4 items-end", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5 min-w-[220px]", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-xs text-muted-foreground", children: "Course" }),
        coursesLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-9 w-full" }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Select,
          {
            value: selectedCourseId,
            onValueChange: (v) => {
              setSelectedCourseId(v);
              setSelectedStudent(null);
              setSearch("");
            },
            "data-ocid": "roster.course.select",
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
      courseId && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5 flex-1 min-w-[200px]", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-xs text-muted-foreground", children: "Search" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Input,
          {
            placeholder: "Name, enrollment ID, or email…",
            value: search,
            onChange: (e) => setSearch(e.target.value),
            className: "h-9",
            "data-ocid": "roster.search.search_input"
          }
        )
      ] })
    ] }) }) }),
    courseId && /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "border-border", "data-ocid": "faculty.roster.table.card", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { className: "pb-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardTitle, { className: "text-base font-semibold", children: [
        "Enrolled Students",
        roster.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "ml-2 text-muted-foreground font-normal text-sm", children: [
          "(",
          filtered.length,
          "/",
          roster.length,
          ")"
        ] })
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { children: rosterLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", children: [1, 2, 3, 4, 5].map((i) => /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-14 w-full" }, i)) }) : filtered.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          className: "py-12 text-center text-muted-foreground text-sm",
          "data-ocid": "roster.students.empty_state",
          children: search ? "No students match your search." : "No students enrolled in this course."
        }
      ) : /* @__PURE__ */ jsxRuntimeExports.jsxs(Table, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(TableHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(TableRow, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { children: "Name" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { children: "Enrollment ID" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { children: "Email" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { children: "Phone" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { children: "Status" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, {})
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(TableBody, { children: filtered.map((s, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
          TableRow,
          {
            className: "cursor-pointer hover:bg-muted/40",
            onClick: () => setSelectedStudent(s),
            "data-ocid": `roster.student.item.${idx + 1}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { className: "font-medium", children: s.name }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { className: "text-muted-foreground text-sm", children: s.enrollmentId }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { className: "text-sm truncate max-w-[160px]", children: s.email }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { className: "text-sm text-muted-foreground", children: s.contactDetails.phone }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(EnrollmentBadge, { status: s.enrollmentStatus }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                ChevronRight,
                {
                  size: 16,
                  className: "text-muted-foreground"
                }
              ) })
            ]
          },
          String(s.id)
        )) })
      ] }) })
    ] }),
    selectedStudent && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          className: "fixed inset-0 z-40 bg-black/30",
          onClick: () => setSelectedStudent(null),
          onKeyDown: (e) => e.key === "Escape" && setSelectedStudent(null),
          role: "button",
          tabIndex: -1,
          "aria-label": "Close student panel"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        StudentSidePanel,
        {
          student: selectedStudent,
          onClose: () => setSelectedStudent(null)
        }
      )
    ] })
  ] });
}
export {
  FacultyRoster as default
};
