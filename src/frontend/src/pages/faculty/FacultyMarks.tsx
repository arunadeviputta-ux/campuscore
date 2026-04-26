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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Save } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AssessmentType } from "../../backend.d";
import { useBackend } from "../../hooks/useBackend";

type MarksMap = Record<string, string>;

const ASSESSMENT_OPTIONS: { value: AssessmentType; label: string }[] = [
  { value: AssessmentType.test, label: "Test" },
  { value: AssessmentType.quiz, label: "Quiz" },
  { value: AssessmentType.assignment, label: "Assignment" },
  { value: AssessmentType.final_, label: "Final Exam" },
];

export default function FacultyMarks() {
  const { actor, isFetching } = useBackend();
  const qc = useQueryClient();

  const [selectedCourseId, setSelectedCourseId] = useState<string>("");
  const [assessmentType, setAssessmentType] = useState<AssessmentType>(
    AssessmentType.test,
  );
  const [maxMarks, setMaxMarks] = useState<string>("100");
  const [marksMap, setMarksMap] = useState<MarksMap>({});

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

  const { data: roster = [], isLoading: rosterLoading } = useQuery({
    queryKey: ["roster", courseId],
    queryFn: async () => {
      if (!actor || courseId === null) return [];
      return actor.getFacultyStudentRoster(courseId);
    },
    enabled: !!actor && !isFetching && courseId !== null,
  });

  const handleCourseChange = (val: string) => {
    setSelectedCourseId(val);
    setMarksMap({});
  };

  const max = Number.parseInt(maxMarks, 10) || 100;

  const marksError = (sid: string): string | null => {
    const v = marksMap[sid];
    if (v === undefined || v === "") return null;
    const n = Number.parseInt(v, 10);
    if (Number.isNaN(n) || n < 0) return "Must be ≥ 0";
    if (n > max) return `Must be ≤ ${max}`;
    return null;
  };

  const { mutate: saveMarks, isPending: saving } = useMutation({
    mutationFn: async () => {
      if (!actor || facultyId === null || courseId === null) return;
      const ts = BigInt(Date.now()) * BigInt(1_000_000);
      const maxM = BigInt(max);
      for (const student of roster) {
        const sid = String(student.id);
        const v = marksMap[sid];
        if (v === undefined || v === "") continue;
        if (marksError(sid)) continue;
        await actor.enterGrade(
          student.id,
          courseId,
          assessmentType,
          BigInt(Number.parseInt(v, 10)),
          maxM,
          facultyId,
          ts,
        );
      }
    },
    onSuccess: () => {
      toast.success("Marks saved successfully");
      qc.invalidateQueries({ queryKey: ["marks", courseId] });
    },
    onError: () => toast.error("Failed to save marks"),
  });

  const hasErrors = roster.some((s) => marksError(String(s.id)) !== null);

  return (
    <div className="space-y-6" data-ocid="faculty_marks.page">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">
          Marks Entry
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Enter assessment marks for your students
        </p>
      </div>

      {/* Controls */}
      <Card className="border-border">
        <CardContent className="pt-5 pb-4">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="space-y-1.5 min-w-[200px]">
              <Label className="text-xs text-muted-foreground">Course</Label>
              {coursesLoading ? (
                <Skeleton className="h-9 w-full" />
              ) : (
                <Select
                  value={selectedCourseId}
                  onValueChange={handleCourseChange}
                  data-ocid="marks.course.select"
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
            <div className="space-y-1.5 min-w-[160px]">
              <Label className="text-xs text-muted-foreground">
                Assessment Type
              </Label>
              <Select
                value={assessmentType}
                onValueChange={(v) => setAssessmentType(v as AssessmentType)}
                data-ocid="marks.assessment_type.select"
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ASSESSMENT_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5 w-28">
              <Label className="text-xs text-muted-foreground">Max Marks</Label>
              <Input
                type="number"
                min={1}
                value={maxMarks}
                onChange={(e) => setMaxMarks(e.target.value)}
                className="h-9"
                data-ocid="marks.max_marks.input"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Marks Table */}
      {courseId && (
        <Card className="border-border" data-ocid="faculty.marks.table.card">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-base font-semibold">
              Enter Marks
              <span className="ml-2 text-xs text-muted-foreground font-normal">
                (out of {maxMarks})
              </span>
            </CardTitle>
            <Button
              onClick={() => saveMarks()}
              disabled={saving || roster.length === 0 || hasErrors}
              data-ocid="marks.save.submit_button"
            >
              <Save size={15} className="mr-1.5" />
              {saving ? "Saving…" : "Save All Marks"}
            </Button>
          </CardHeader>
          <CardContent>
            {rosterLoading ? (
              <div className="space-y-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : roster.length === 0 ? (
              <div
                className="py-10 text-center text-muted-foreground text-sm"
                data-ocid="marks.roster.empty_state"
              >
                No students enrolled in this course.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Enrollment ID</TableHead>
                    <TableHead className="w-36">Marks (/{maxMarks})</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {roster.map((s, idx) => {
                    const sid = String(s.id);
                    const err = marksError(sid);
                    return (
                      <TableRow
                        key={sid}
                        data-ocid={`marks.student.item.${idx + 1}`}
                      >
                        <TableCell className="font-medium">{s.name}</TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {s.enrollmentId}
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <Input
                              type="number"
                              min={0}
                              max={max}
                              placeholder="—"
                              value={marksMap[sid] ?? ""}
                              onChange={(e) =>
                                setMarksMap((m) => ({
                                  ...m,
                                  [sid]: e.target.value,
                                }))
                              }
                              className={`h-8 w-24 text-right text-sm ${err ? "border-destructive" : ""}`}
                              data-ocid={`marks.student.input.${idx + 1}`}
                            />
                            {err && (
                              <p
                                className="text-[11px] text-destructive"
                                data-ocid={`marks.student.field_error.${idx + 1}`}
                              >
                                {err}
                              </p>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
