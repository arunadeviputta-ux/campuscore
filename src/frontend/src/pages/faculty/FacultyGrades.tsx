import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { CheckCircle2, Lock, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useBackend } from "../../hooks/useBackend";
import type { Grade, StudentProfile } from "../../types";

interface StudentGradeSummary {
  student: StudentProfile;
  grades: Grade[];
  totalMarks: number;
  totalMax: number;
  percentage: number;
  submitted: boolean;
}

function letterGrade(pct: number): string {
  if (pct >= 90) return "A+";
  if (pct >= 80) return "A";
  if (pct >= 70) return "B+";
  if (pct >= 60) return "B";
  if (pct >= 50) return "C";
  if (pct >= 40) return "D";
  return "F";
}

export default function FacultyGrades() {
  const { actor, isFetching } = useBackend();
  const qc = useQueryClient();

  const [selectedCourseId, setSelectedCourseId] = useState<string>("");
  const [confirmOpen, setConfirmOpen] = useState(false);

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

  const { data: marks = [], isLoading: marksLoading } = useQuery({
    queryKey: ["marks", courseId],
    queryFn: async () => {
      if (!actor || courseId === null) return [];
      return actor.getMarksByFacultyCourse(courseId);
    },
    enabled: !!actor && !isFetching && courseId !== null,
  });

  const isLoading = rosterLoading || marksLoading;

  const summaries: StudentGradeSummary[] = roster.map((student) => {
    const studentGrades = marks.filter(
      (g: Grade) => String(g.studentId) === String(student.id),
    );
    const totalMarks = studentGrades.reduce(
      (acc: number, g: Grade) => acc + Number(g.marks),
      0,
    );
    const totalMax = studentGrades.reduce(
      (acc: number, g: Grade) => acc + Number(g.maxMarks),
      0,
    );
    const percentage = totalMax > 0 ? (totalMarks / totalMax) * 100 : 0;
    return {
      student,
      grades: studentGrades,
      totalMarks,
      totalMax,
      percentage,
      submitted: studentGrades.length > 0,
    };
  });

  const { mutate: submitGrades, isPending: submitting } = useMutation({
    mutationFn: async () => {
      if (!actor || courseId === null) return;
      const gradeInputs = summaries
        .filter((s) => s.totalMax > 0)
        .map((s) => ({
          studentId: s.student.id,
          marks: BigInt(s.totalMarks),
          maxMarks: BigInt(s.totalMax),
        }));
      await actor.submitFinalGrades(courseId, gradeInputs);
    },
    onSuccess: () => {
      toast.success("Final grades submitted successfully");
      setConfirmOpen(false);
      qc.invalidateQueries({ queryKey: ["marks", courseId] });
    },
    onError: () => {
      toast.error("Failed to submit grades");
      setConfirmOpen(false);
    },
  });

  return (
    <div className="space-y-6" data-ocid="faculty_grades.page">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">
          Final Grade Submission
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Review accumulated marks and submit final grades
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
                data-ocid="grades.course.select"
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

      {/* Grades Table */}
      {courseId && (
        <Card className="border-border" data-ocid="faculty.grades.table.card">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-base font-semibold">
              Student Grade Summary
            </CardTitle>
            <Button
              onClick={() => setConfirmOpen(true)}
              disabled={summaries.every((s) => s.totalMax === 0) || submitting}
              data-ocid="grades.submit.open_modal_button"
            >
              <Send size={15} className="mr-1.5" />
              Submit Final Grades
            </Button>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-2">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : summaries.length === 0 ? (
              <div
                className="py-10 text-center text-muted-foreground text-sm"
                data-ocid="grades.students.empty_state"
              >
                No students enrolled in this course.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Enrollment ID</TableHead>
                    <TableHead className="text-right">Total Marks</TableHead>
                    <TableHead className="text-right">Percentage</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {summaries.map((s, idx) => (
                    <TableRow
                      key={String(s.student.id)}
                      data-ocid={`grades.student.item.${idx + 1}`}
                    >
                      <TableCell className="font-medium">
                        {s.student.name}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {s.student.enrollmentId}
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        {s.totalMarks}/{s.totalMax}
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        {s.totalMax > 0 ? `${s.percentage.toFixed(1)}%` : "—"}
                      </TableCell>
                      <TableCell>
                        {s.totalMax > 0 ? (
                          <Badge
                            variant="outline"
                            className="font-bold text-xs border-primary/40 text-primary"
                          >
                            {letterGrade(s.percentage)}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground text-xs">
                            —
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        {s.grades.length > 0 ? (
                          <span className="flex items-center gap-1 text-xs text-accent">
                            <CheckCircle2 size={13} />
                            Recorded
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            No marks
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      )}

      {/* Confirmation Dialog */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent data-ocid="grades.confirm.dialog">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lock size={16} /> Submit Final Grades
            </DialogTitle>
            <DialogDescription>
              This will submit final grades for all students in the selected
              course. This action cannot be undone. Are you sure you want to
              proceed?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setConfirmOpen(false)}
              data-ocid="grades.confirm.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={() => submitGrades()}
              disabled={submitting}
              data-ocid="grades.confirm.confirm_button"
            >
              {submitting ? "Submitting…" : "Yes, Submit"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
