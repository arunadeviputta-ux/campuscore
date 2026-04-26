import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Save, Upload } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { SyllabusStatus } from "../../backend.d";
import { useBackend } from "../../hooks/useBackend";

interface UnitState {
  unitId: number;
  unitName: string;
  status: SyllabusStatus;
  percentage: string;
  dirty: boolean;
}

const DEFAULT_UNITS = [
  "Unit 1: Introduction & Fundamentals",
  "Unit 2: Core Concepts & Theory",
  "Unit 3: Advanced Topics",
  "Unit 4: Practical Applications",
  "Unit 5: Case Studies & Review",
];

function statusColor(s: SyllabusStatus): string {
  if (s === SyllabusStatus.completed)
    return "bg-accent/15 text-accent border-accent/30";
  if (s === SyllabusStatus.inProgress)
    return "bg-chart-3/15 text-chart-3 border-chart-3/30";
  return "bg-muted text-muted-foreground border-border";
}

function statusLabel(s: SyllabusStatus): string {
  if (s === SyllabusStatus.completed) return "Completed";
  if (s === SyllabusStatus.inProgress) return "In Progress";
  return "Pending";
}

const STATUS_CYCLE: SyllabusStatus[] = [
  SyllabusStatus.pending,
  SyllabusStatus.inProgress,
  SyllabusStatus.completed,
];

export default function FacultySyllabus() {
  const { actor, isFetching } = useBackend();
  const qc = useQueryClient();

  const [selectedCourseId, setSelectedCourseId] = useState<string>("");
  const [units, setUnits] = useState<UnitState[]>([]);

  const { data: profile } = useQuery({
    queryKey: ["myFacultyProfile"],
    queryFn: () => actor?.getMyFacultyProfile() ?? null,
    enabled: !!actor && !isFetching,
  });

  const facultyId = profile?.id ?? null;

  const { data: courses = [], isLoading: coursesLoading } = useQuery({
    queryKey: ["facultySchedule", facultyId],
    queryFn: async () => {
      if (!actor || facultyId === null) return [];
      return actor.getFacultySchedule(facultyId);
    },
    enabled: !!actor && !isFetching && facultyId !== null,
  });

  const courseId = selectedCourseId ? BigInt(selectedCourseId) : null;

  const { data: syllabusData = [], isLoading: syllabusLoading } = useQuery({
    queryKey: ["syllabus", facultyId, courseId],
    queryFn: async () => {
      if (!actor || facultyId === null || courseId === null) return [];
      return actor.getSyllabusProgress(facultyId, courseId);
    },
    enabled: !!actor && !isFetching && facultyId !== null && courseId !== null,
  });

  // Merge backend data with defaults when course or syllabus data changes
  useEffect(() => {
    const merged: UnitState[] = DEFAULT_UNITS.map((name, i) => {
      const unitId = i + 1;
      const existing = syllabusData.find((s) => Number(s.unitId) === unitId);
      return {
        unitId,
        unitName: existing?.unitName ?? name,
        status: existing?.status ?? SyllabusStatus.pending,
        percentage: existing ? String(Number(existing.percentageCovered)) : "0",
        dirty: false,
      };
    });
    setUnits(merged);
  }, [syllabusData]);

  const totalProgress =
    units.length > 0
      ? Math.round(
          units.reduce(
            (acc, u) => acc + (Number.parseInt(u.percentage) || 0),
            0,
          ) / units.length,
        )
      : 0;

  const completedCount = units.filter(
    (u) => u.status === SyllabusStatus.completed,
  ).length;

  const cycleStatus = (idx: number) => {
    setUnits((prev) => {
      const next = [...prev];
      const current = next[idx].status;
      const ci = STATUS_CYCLE.indexOf(current);
      next[idx] = {
        ...next[idx],
        status: STATUS_CYCLE[(ci + 1) % STATUS_CYCLE.length],
        dirty: true,
      };
      return next;
    });
  };

  const setPercentage = (idx: number, val: string) => {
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
          Math.max(0, Number.parseInt(u.percentage) || 0),
        );
        await actor.upsertSyllabusProgress(
          facultyId,
          courseId,
          BigInt(u.unitId),
          u.unitName,
          u.status,
          BigInt(pct),
        );
      }
    },
    onSuccess: () => {
      toast.success("Syllabus progress saved");
      qc.invalidateQueries({ queryKey: ["syllabus", facultyId, courseId] });
      setUnits((prev) => prev.map((u) => ({ ...u, dirty: false })));
    },
    onError: () => toast.error("Failed to save syllabus progress"),
  });

  const hasDirty = units.some((u) => u.dirty);

  return (
    <TooltipProvider>
      <div className="space-y-6" data-ocid="faculty_syllabus.page">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            Syllabus Tracker
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Track curriculum progress and unit completion
          </p>
        </div>

        {/* Course Selector */}
        <Card className="border-border">
          <CardContent className="pt-5 pb-4">
            <div className="space-y-1.5 max-w-xs">
              <Label className="text-xs text-muted-foreground">
                Select Course
              </Label>
              {coursesLoading ? (
                <Skeleton className="h-9 w-full" />
              ) : (
                <Select
                  value={selectedCourseId}
                  onValueChange={setSelectedCourseId}
                  data-ocid="syllabus.course.select"
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select course…" />
                  </SelectTrigger>
                  <SelectContent>
                    {courses.map((c) => (
                      <SelectItem key={String(c.id)} value={String(c.id)}>
                        {c.name} ({c.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          </CardContent>
        </Card>

        {courseId && (
          <>
            {/* Progress Summary */}
            <Card
              className="border-border"
              data-ocid="faculty.syllabus.progress.card"
            >
              <CardContent className="pt-5 pb-4">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Overall Progress
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {completedCount}/{units.length} units completed
                    </p>
                  </div>
                  <span className="text-2xl font-bold font-display text-primary">
                    {totalProgress}%
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-500"
                    style={{ width: `${totalProgress}%` }}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Units */}
            <Card
              className="border-border"
              data-ocid="faculty.syllabus.units.card"
            >
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <CardTitle className="text-base font-semibold">
                  Syllabus Units
                </CardTitle>
                <Button
                  size="sm"
                  onClick={() => saveAll()}
                  disabled={saving || !hasDirty}
                  data-ocid="syllabus.save.submit_button"
                >
                  <Save size={14} className="mr-1.5" />
                  {saving ? "Saving…" : "Save Progress"}
                </Button>
              </CardHeader>
              <CardContent>
                {syllabusLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Skeleton key={i} className="h-16 w-full" />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {units.map((unit, idx) => (
                      <div
                        key={unit.unitId}
                        className="border border-border rounded-lg p-4 space-y-3"
                        data-ocid={`syllabus.unit.item.${idx + 1}`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm text-foreground truncate">
                              {unit.unitName}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => cycleStatus(idx)}
                            className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium border cursor-pointer transition-smooth ${statusColor(unit.status)}`}
                            data-ocid={`syllabus.unit.toggle.${idx + 1}`}
                          >
                            {statusLabel(unit.status)}
                          </button>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                            <div
                              className="h-full rounded-full bg-primary/70 transition-all duration-300"
                              style={{
                                width: `${Math.min(100, Number.parseInt(unit.percentage) || 0)}%`,
                              }}
                            />
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <Input
                              type="number"
                              min={0}
                              max={100}
                              value={unit.percentage}
                              onChange={(e) =>
                                setPercentage(idx, e.target.value)
                              }
                              className="h-7 w-16 text-right text-xs"
                              data-ocid={`syllabus.unit.percentage.input.${idx + 1}`}
                            />
                            <span className="text-xs text-muted-foreground">
                              %
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Study Materials Upload (disabled) */}
            <Card
              className="border-border opacity-70"
              data-ocid="faculty.syllabus.materials.card"
            >
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  Study Materials Upload
                  <Badge
                    variant="outline"
                    className="text-xs text-muted-foreground"
                  >
                    Coming Soon
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="w-full border-2 border-dashed border-border rounded-lg p-8 text-center cursor-not-allowed">
                      <Upload
                        size={28}
                        className="mx-auto text-muted-foreground mb-3"
                      />
                      <p className="text-sm font-medium text-muted-foreground">
                        Upload Study Materials
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        PDFs, slides, and documents
                      </p>
                      <Button
                        disabled
                        size="sm"
                        className="mt-4"
                        data-ocid="syllabus.upload.upload_button"
                      >
                        <Upload size={14} className="mr-1.5" />
                        Choose Files
                      </Button>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent data-ocid="syllabus.upload.tooltip">
                    File uploads coming in next phase
                  </TooltipContent>
                </Tooltip>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </TooltipProvider>
  );
}
