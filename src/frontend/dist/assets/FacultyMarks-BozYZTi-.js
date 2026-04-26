import { u as useBackend, i as useQueryClient, r as reactExports, a as useQuery, k as useMutation, j as jsxRuntimeExports, b as Card, f as CardContent, l as Label, S as Skeleton, m as Select, n as SelectTrigger, o as SelectValue, p as SelectContent, q as SelectItem, I as Input, d as CardHeader, e as CardTitle, s as Button, T as Table, t as TableHeader, v as TableRow, w as TableHead, x as TableBody, y as TableCell, z as ue } from "./index-utSpfymP.js";
import { a as AssessmentType } from "./backend.d-CEMDhhER.js";
import { S as Save } from "./save-CcnAT71L.js";
const ASSESSMENT_OPTIONS = [
  { value: AssessmentType.test, label: "Test" },
  { value: AssessmentType.quiz, label: "Quiz" },
  { value: AssessmentType.assignment, label: "Assignment" },
  { value: AssessmentType.final_, label: "Final Exam" }
];
function FacultyMarks() {
  const { actor, isFetching } = useBackend();
  const qc = useQueryClient();
  const [selectedCourseId, setSelectedCourseId] = reactExports.useState("");
  const [assessmentType, setAssessmentType] = reactExports.useState(
    AssessmentType.test
  );
  const [maxMarks, setMaxMarks] = reactExports.useState("100");
  const [marksMap, setMarksMap] = reactExports.useState({});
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
  const handleCourseChange = (val) => {
    setSelectedCourseId(val);
    setMarksMap({});
  };
  const max = Number.parseInt(maxMarks, 10) || 100;
  const marksError = (sid) => {
    const v = marksMap[sid];
    if (v === void 0 || v === "") return null;
    const n = Number.parseInt(v, 10);
    if (Number.isNaN(n) || n < 0) return "Must be ≥ 0";
    if (n > max) return `Must be ≤ ${max}`;
    return null;
  };
  const { mutate: saveMarks, isPending: saving } = useMutation({
    mutationFn: async () => {
      if (!actor || facultyId === null || courseId === null) return;
      const ts = BigInt(Date.now()) * BigInt(1e6);
      const maxM = BigInt(max);
      for (const student of roster) {
        const sid = String(student.id);
        const v = marksMap[sid];
        if (v === void 0 || v === "") continue;
        if (marksError(sid)) continue;
        await actor.enterGrade(
          student.id,
          courseId,
          assessmentType,
          BigInt(Number.parseInt(v, 10)),
          maxM,
          facultyId,
          ts
        );
      }
    },
    onSuccess: () => {
      ue.success("Marks saved successfully");
      qc.invalidateQueries({ queryKey: ["marks", courseId] });
    },
    onError: () => ue.error("Failed to save marks")
  });
  const hasErrors = roster.some((s) => marksError(String(s.id)) !== null);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6", "data-ocid": "faculty_marks.page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-2xl font-bold text-foreground", children: "Marks Entry" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm mt-1", children: "Enter assessment marks for your students" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { className: "border-border", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "pt-5 pb-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-4 items-end", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5 min-w-[200px]", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-xs text-muted-foreground", children: "Course" }),
        coursesLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-9 w-full" }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Select,
          {
            value: selectedCourseId,
            onValueChange: handleCourseChange,
            "data-ocid": "marks.course.select",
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
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5 min-w-[160px]", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-xs text-muted-foreground", children: "Assessment Type" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Select,
          {
            value: assessmentType,
            onValueChange: (v) => setAssessmentType(v),
            "data-ocid": "marks.assessment_type.select",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(SelectTrigger, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(SelectValue, {}) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(SelectContent, { children: ASSESSMENT_OPTIONS.map((o) => /* @__PURE__ */ jsxRuntimeExports.jsx(SelectItem, { value: o.value, children: o.label }, o.value)) })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5 w-28", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-xs text-muted-foreground", children: "Max Marks" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Input,
          {
            type: "number",
            min: 1,
            value: maxMarks,
            onChange: (e) => setMaxMarks(e.target.value),
            className: "h-9",
            "data-ocid": "marks.max_marks.input"
          }
        )
      ] })
    ] }) }) }),
    courseId && /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "border-border", "data-ocid": "faculty.marks.table.card", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(CardHeader, { className: "pb-3 flex flex-row items-center justify-between", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(CardTitle, { className: "text-base font-semibold", children: [
          "Enter Marks",
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "ml-2 text-xs text-muted-foreground font-normal", children: [
            "(out of ",
            maxMarks,
            ")"
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Button,
          {
            onClick: () => saveMarks(),
            disabled: saving || roster.length === 0 || hasErrors,
            "data-ocid": "marks.save.submit_button",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Save, { size: 15, className: "mr-1.5" }),
              saving ? "Saving…" : "Save All Marks"
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { children: rosterLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-2", children: [1, 2, 3, 4, 5].map((i) => /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-12 w-full" }, i)) }) : roster.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          className: "py-10 text-center text-muted-foreground text-sm",
          "data-ocid": "marks.roster.empty_state",
          children: "No students enrolled in this course."
        }
      ) : /* @__PURE__ */ jsxRuntimeExports.jsxs(Table, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(TableHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(TableRow, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { children: "Student" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(TableHead, { children: "Enrollment ID" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(TableHead, { className: "w-36", children: [
            "Marks (/",
            maxMarks,
            ")"
          ] })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(TableBody, { children: roster.map((s, idx) => {
          const sid = String(s.id);
          const err = marksError(sid);
          return /* @__PURE__ */ jsxRuntimeExports.jsxs(
            TableRow,
            {
              "data-ocid": `marks.student.item.${idx + 1}`,
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { className: "font-medium", children: s.name }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { className: "text-muted-foreground text-sm", children: s.enrollmentId }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(TableCell, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    Input,
                    {
                      type: "number",
                      min: 0,
                      max,
                      placeholder: "—",
                      value: marksMap[sid] ?? "",
                      onChange: (e) => setMarksMap((m) => ({
                        ...m,
                        [sid]: e.target.value
                      })),
                      className: `h-8 w-24 text-right text-sm ${err ? "border-destructive" : ""}`,
                      "data-ocid": `marks.student.input.${idx + 1}`
                    }
                  ),
                  err && /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "p",
                    {
                      className: "text-[11px] text-destructive",
                      "data-ocid": `marks.student.field_error.${idx + 1}`,
                      children: err
                    }
                  )
                ] }) })
              ]
            },
            sid
          );
        }) })
      ] }) })
    ] })
  ] });
}
export {
  FacultyMarks as default
};
