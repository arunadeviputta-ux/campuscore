import { c as createLucideIcon, u as useBackend, i as useQueryClient, r as reactExports, a as useQuery, k as useMutation, j as jsxRuntimeExports, N as TooltipProvider, b as Card, f as CardContent, l as Label, S as Skeleton, m as Select, n as SelectTrigger, o as SelectValue, p as SelectContent, q as SelectItem, d as CardHeader, e as CardTitle, s as Button, I as Input, g as Badge, O as Tooltip, P as TooltipTrigger, Q as TooltipContent, z as ue } from "./index-utSpfymP.js";
import { S as SyllabusStatus } from "./backend.d-CEMDhhER.js";
import { S as Save } from "./save-CcnAT71L.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "M12 3v12", key: "1x0j5s" }],
  ["path", { d: "m17 8-5-5-5 5", key: "7q97r8" }],
  ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }]
];
const Upload = createLucideIcon("upload", __iconNode);
const DEFAULT_UNITS = [
  "Unit 1: Introduction & Fundamentals",
  "Unit 2: Core Concepts & Theory",
  "Unit 3: Advanced Topics",
  "Unit 4: Practical Applications",
  "Unit 5: Case Studies & Review"
];
function statusColor(s) {
  if (s === SyllabusStatus.completed)
    return "bg-accent/15 text-accent border-accent/30";
  if (s === SyllabusStatus.inProgress)
    return "bg-chart-3/15 text-chart-3 border-chart-3/30";
  return "bg-muted text-muted-foreground border-border";
}
function statusLabel(s) {
  if (s === SyllabusStatus.completed) return "Completed";
  if (s === SyllabusStatus.inProgress) return "In Progress";
  return "Pending";
}
const STATUS_CYCLE = [
  SyllabusStatus.pending,
  SyllabusStatus.inProgress,
  SyllabusStatus.completed
];
function FacultySyllabus() {
  const { actor, isFetching } = useBackend();
  const qc = useQueryClient();
  const [selectedCourseId, setSelectedCourseId] = reactExports.useState("");
  const [units, setUnits] = reactExports.useState([]);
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
  const { data: syllabusData = [], isLoading: syllabusLoading } = useQuery({
    queryKey: ["syllabus", facultyId, courseId],
    queryFn: async () => {
      if (!actor || facultyId === null || courseId === null) return [];
      return actor.getSyllabusProgress(facultyId, courseId);
    },
    enabled: !!actor && !isFetching && facultyId !== null && courseId !== null
  });
  reactExports.useEffect(() => {
    const merged = DEFAULT_UNITS.map((name, i) => {
      const unitId = i + 1;
      const existing = syllabusData.find((s) => Number(s.unitId) === unitId);
      return {
        unitId,
        unitName: (existing == null ? void 0 : existing.unitName) ?? name,
        status: (existing == null ? void 0 : existing.status) ?? SyllabusStatus.pending,
        percentage: existing ? String(Number(existing.percentageCovered)) : "0",
        dirty: false
      };
    });
    setUnits(merged);
  }, [syllabusData]);
  const totalProgress = units.length > 0 ? Math.round(
    units.reduce(
      (acc, u) => acc + (Number.parseInt(u.percentage) || 0),
      0
    ) / units.length
  ) : 0;
  const completedCount = units.filter(
    (u) => u.status === SyllabusStatus.completed
  ).length;
  const cycleStatus = (idx) => {
    setUnits((prev) => {
      const next = [...prev];
      const current = next[idx].status;
      const ci = STATUS_CYCLE.indexOf(current);
      next[idx] = {
        ...next[idx],
        status: STATUS_CYCLE[(ci + 1) % STATUS_CYCLE.length],
        dirty: true
      };
      return next;
    });
  };
  const setPercentage = (idx, val) => {
    setUnits((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], percentage: val, dirty: true };
      return next;
    });
  };
  const { mutate: saveAll, isPending: saving } = useMutation({
    mutationFn: async () => {
      if (!actor || facultyId === null || courseId === null) return;
      const dirty = units.filter((u) => u.dirty);
      for (const u of dirty) {
        const pct = Math.min(
          100,
          Math.max(0, Number.parseInt(u.percentage) || 0)
        );
        await actor.upsertSyllabusProgress(
          facultyId,
          courseId,
          BigInt(u.unitId),
          u.unitName,
          u.status,
          BigInt(pct)
        );
      }
    },
    onSuccess: () => {
      ue.success("Syllabus progress saved");
      qc.invalidateQueries({ queryKey: ["syllabus", facultyId, courseId] });
      setUnits((prev) => prev.map((u) => ({ ...u, dirty: false })));
    },
    onError: () => ue.error("Failed to save syllabus progress")
  });
  const hasDirty = units.some((u) => u.dirty);
  return /* @__PURE__ */ jsxRuntimeExports.jsx(TooltipProvider, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6", "data-ocid": "faculty_syllabus.page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-2xl font-bold text-foreground", children: "Syllabus Tracker" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm mt-1", children: "Track curriculum progress and unit completion" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Card, { className: "border-border", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "pt-5 pb-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5 max-w-xs", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { className: "text-xs text-muted-foreground", children: "Select Course" }),
      coursesLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-9 w-full" }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(
        Select,
        {
          value: selectedCourseId,
          onValueChange: setSelectedCourseId,
          "data-ocid": "syllabus.course.select",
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
    courseId && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Card,
        {
          className: "border-border",
          "data-ocid": "faculty.syllabus.progress.card",
          children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardContent, { className: "pt-5 pb-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between mb-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-semibold text-foreground", children: "Overall Progress" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-muted-foreground", children: [
                  completedCount,
                  "/",
                  units.length,
                  " units completed"
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-2xl font-bold font-display text-primary", children: [
                totalProgress,
                "%"
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-2.5 rounded-full bg-muted overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                className: "h-full rounded-full bg-primary transition-all duration-500",
                style: { width: `${totalProgress}%` }
              }
            ) })
          ] })
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        Card,
        {
          className: "border-border",
          "data-ocid": "faculty.syllabus.units.card",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs(CardHeader, { className: "pb-3 flex flex-row items-center justify-between", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(CardTitle, { className: "text-base font-semibold", children: "Syllabus Units" }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs(
                Button,
                {
                  size: "sm",
                  onClick: () => saveAll(),
                  disabled: saving || !hasDirty,
                  "data-ocid": "syllabus.save.submit_button",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(Save, { size: 14, className: "mr-1.5" }),
                    saving ? "Saving…" : "Save Progress"
                  ]
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { children: syllabusLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-3", children: [1, 2, 3, 4, 5].map((i) => /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-16 w-full" }, i)) }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-3", children: units.map((unit, idx) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: "border border-border rounded-lg p-4 space-y-3",
                "data-ocid": `syllabus.unit.item.${idx + 1}`,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-start justify-between gap-3", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1 min-w-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium text-sm text-foreground truncate", children: unit.unitName }) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "button",
                      {
                        type: "button",
                        onClick: () => cycleStatus(idx),
                        className: `shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium border cursor-pointer transition-smooth ${statusColor(unit.status)}`,
                        "data-ocid": `syllabus.unit.toggle.${idx + 1}`,
                        children: statusLabel(unit.status)
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex-1 h-1.5 rounded-full bg-muted overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "div",
                      {
                        className: "h-full rounded-full bg-primary/70 transition-all duration-300",
                        style: {
                          width: `${Math.min(100, Number.parseInt(unit.percentage) || 0)}%`
                        }
                      }
                    ) }),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1 shrink-0", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(
                        Input,
                        {
                          type: "number",
                          min: 0,
                          max: 100,
                          value: unit.percentage,
                          onChange: (e) => setPercentage(idx, e.target.value),
                          className: "h-7 w-16 text-right text-xs",
                          "data-ocid": `syllabus.unit.percentage.input.${idx + 1}`
                        }
                      ),
                      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground", children: "%" })
                    ] })
                  ] })
                ]
              },
              unit.unitId
            )) }) })
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        Card,
        {
          className: "border-border opacity-70",
          "data-ocid": "faculty.syllabus.materials.card",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(CardHeader, { className: "pb-3", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(CardTitle, { className: "text-base font-semibold flex items-center gap-2", children: [
              "Study Materials Upload",
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Badge,
                {
                  variant: "outline",
                  className: "text-xs text-muted-foreground",
                  children: "Coming Soon"
                }
              )
            ] }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Tooltip, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(TooltipTrigger, { asChild: true, children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "w-full border-2 border-dashed border-border rounded-lg p-8 text-center cursor-not-allowed", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(
                  Upload,
                  {
                    size: 28,
                    className: "mx-auto text-muted-foreground mb-3"
                  }
                ),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-medium text-muted-foreground", children: "Upload Study Materials" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground mt-1", children: "PDFs, slides, and documents" }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs(
                  Button,
                  {
                    disabled: true,
                    size: "sm",
                    className: "mt-4",
                    "data-ocid": "syllabus.upload.upload_button",
                    children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(Upload, { size: 14, className: "mr-1.5" }),
                      "Choose Files"
                    ]
                  }
                )
              ] }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(TooltipContent, { "data-ocid": "syllabus.upload.tooltip", children: "File uploads coming in next phase" })
            ] }) })
          ]
        }
      )
    ] })
  ] }) });
}
export {
  FacultySyllabus as default
};
