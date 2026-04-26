import { c as createLucideIcon, u as useBackend, i as useQueryClient, r as reactExports, a as useQuery, k as useMutation, j as jsxRuntimeExports, b as Card, f as CardContent, l as Label, S as Skeleton, m as Select, n as SelectTrigger, o as SelectValue, p as SelectContent, q as SelectItem, d as CardHeader, e as CardTitle, s as Button, T as Table, t as TableHeader, v as TableRow, w as TableHead, x as TableBody, y as TableCell, g as Badge, D as Dialog, A as DialogContent, E as DialogHeader, F as DialogTitle, G as DialogDescription, H as DialogFooter, z as ue } from "./index-utSpfymP.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$2 = [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }]
];
const CircleCheck = createLucideIcon("circle-check", __iconNode$2);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  ["rect", { width: "18", height: "11", x: "3", y: "11", rx: "2", ry: "2", key: "1w4ew1" }],
  ["path", { d: "M7 11V7a5 5 0 0 1 10 0v4", key: "fwvmzm" }]
];
const Lock = createLucideIcon("lock", __iconNode$1);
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
      d: "M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z",
      key: "1ffxy3"
    }
  ],
  ["path", { d: "m21.854 2.147-10.94 10.939", key: "12cjpa" }]
];
const Send = createLucideIcon("send", __iconNode);
function letterGrade(pct) {
  if (pct >= 90) return "A+";
  if (pct >= 80) return "A";
  if (pct >= 70) return "B+";
  if (pct >= 60) return "B";
  if (pct >= 50) return "C";
  if (pct >= 40) return "D";
  return "F";
}
function FacultyGrades() {
  const { actor, isFetching } = useBackend();
  const qc = useQueryClient();
  const [selectedCourseId, setSelectedCourseId] = reactExports.useState("");
  const [confirmOpen, setConfirmOpen] = reactExports.useState(false);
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
  const { data: marks = [], isLoading: marksLoading } = useQuery({
    queryKey: ["marks", courseId],
    queryFn: async () => {
      if (!actor || courseId === null) return [];
      return actor.getMarksByFacultyCourse(courseId);
    },
    enabled: !!actor && !isFetching && courseId !== null
  });
  const isLoading = rosterLoading || marksLoading;
  const summaries = roster.map((student) => {
    const studentGrades = marks.filter(
      (g) => String(g.studentId) === String(student.id)
    );
    const totalMarks = studentGrades.reduce(
      (acc, g) => acc + Number(g.marks),
      0
    );
    const totalMax = studentGrades.reduce(
      (acc, g) => acc + Number(g.maxMarks),
      0
    );
    const percentage = totalMax > 0 ? totalMarks / totalMax * 100 : 0;
    return {
      student,
      grades: studentGrades,
      totalMarks,
      totalMax,
      percentage,
      submitted: studentGrades.length > 0
    };
  });
  const { mutate: submitGrades, isPending: submitting } = useMutation({
    mutationFn: async () => {
      if (!actor || courseId === null) return;
      const gradeInputs = summaries.filter((s) => s.totalMax > 0).map((s) => ({
        studentId: s.student.id,
        marks: BigInt(s.totalMarks),
        maxMarks: BigInt(s.totalMax)
      }));
      await actor.submitFinalGrades(courseId, gradeInputs);
    },
    onSuccess: () => {
      ue.success("Final grades submitted successfully");
      setConfirmOpen(false);
      qc.invalidateQueries({ queryKey: ["marks", courseId] });
    },
    onError: () => {
      ue.error("Failed to submit grades");
      setConfirmOpen(false);
    }
  });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6", "data-ocid": "faculty_grades.page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-2xl font-bold text-foreground", children: "Final Grade Submission" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm mt-1", children: "Review accumulated marks and submit final grades" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { className: "border-border", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "pt-5 pb-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5 max-w-xs", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-xs text-muted-foreground", children: "Select Course" }),
      coursesLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-9 w-full" }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(
        Select,
        {
          value: selectedCourseId,
          onValueChange: setSelectedCourseId,
          "data-ocid": "grades.course.select",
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
    ] }) }) }),
    courseId && /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "border-border", "data-ocid": "faculty.grades.table.card", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(CardHeader, { className: "pb-3 flex flex-row items-center justify-between", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { className: "text-base font-semibold", children: "Student Grade Summary" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Button,
          {
            onClick: () => setConfirmOpen(true),
            disabled: summaries.every((s) => s.totalMax === 0) || submitting,
            "data-ocid": "grades.submit.open_modal_button",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Send, { size: 15, className: "mr-1.5" }),
              "Submit Final Grades"
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { children: isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", children: [1, 2, 3, 4].map((i) => /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-12 w-full" }, i)) }) : summaries.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          className: "py-10 text-center text-muted-foreground text-sm",
          "data-ocid": "grades.students.empty_state",
          children: "No students enrolled in this course."
        }
      ) : /* @__PURE__ */ jsxRuntimeExports.jsxs(Table, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(TableHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(TableRow, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { children: "Student" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { children: "Enrollment ID" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { className: "text-right", children: "Total Marks" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { className: "text-right", children: "Percentage" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { children: "Grade" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { children: "Status" })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(TableBody, { children: summaries.map((s, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
          TableRow,
          {
            "data-ocid": `grades.student.item.${idx + 1}`,
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { className: "font-medium", children: s.student.name }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { className: "text-muted-foreground text-sm", children: s.student.enrollmentId }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(TableCell, { className: "text-right font-mono text-sm", children: [
                s.totalMarks,
                "/",
                s.totalMax
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { className: "text-right font-mono text-sm", children: s.totalMax > 0 ? `${s.percentage.toFixed(1)}%` : "—" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { children: s.totalMax > 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(
                Badge,
                {
                  variant: "outline",
                  className: "font-bold text-xs border-primary/40 text-primary",
                  children: letterGrade(s.percentage)
                }
              ) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-muted-foreground text-xs", children: "—" }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { children: s.grades.length > 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-1 text-xs text-accent", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { size: 13 }),
                "Recorded"
              ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground", children: "No marks" }) })
            ]
          },
          String(s.student.id)
        )) })
      ] }) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: confirmOpen, onOpenChange: setConfirmOpen, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { "data-ocid": "grades.confirm.dialog", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogHeader, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogTitle, { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Lock, { size: 16 }),
          " Submit Final Grades"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(DialogDescription, { children: "This will submit final grades for all students in the selected course. This action cannot be undone. Are you sure you want to proceed?" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogFooter, { className: "gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Button,
          {
            variant: "outline",
            onClick: () => setConfirmOpen(false),
            "data-ocid": "grades.confirm.cancel_button",
            children: "Cancel"
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Button,
          {
            onClick: () => submitGrades(),
            disabled: submitting,
            "data-ocid": "grades.confirm.confirm_button",
            children: submitting ? "Submitting…" : "Yes, Submit"
          }
        )
      ] })
    ] }) })
  ] });
}
export {
  FacultyGrades as default
};
