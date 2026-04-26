import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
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
import { GraduationCap } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import {
  useMyCGPA,
  useMyGrades,
  useMyStudentProfile,
  useStudentCourses,
} from "../../hooks/useQueries";
import type { Grade } from "../../types";

const ASSESSMENT_LABELS: Record<string, string> = {
  final_: "Final Exam",
  assignment: "Assignment",
  quiz: "Quiz",
  test: "Mid-term Test",
};

function gradeVariant(pct: number): "default" | "secondary" | "destructive" {
  if (pct >= 75) return "default";
  if (pct >= 50) return "secondary";
  return "destructive";
}

type CourseGradeGroup = {
  courseId: bigint;
  courseName: string;
  courseCode: string;
  grades: Grade[];
  avgPct: number;
};

export default function StudentGradebook() {
  const { data: profile, isLoading: profileLoading } = useMyStudentProfile();
  const studentId = profile?.id;
  const { data: allGrades, isLoading: gradesLoading } = useMyGrades();
  const { data: cgpa, isLoading: cgpaLoading } = useMyCGPA(studentId);
  const { data: courses } = useStudentCourses(studentId);

  const semesterNumbers = useMemo(() => {
    if (!courses) return [];
    const semesters = [...new Set(courses.map((c) => Number(c.semester)))].sort(
      (a, b) => a - b,
    );
    return semesters;
  }, [courses]);

  const [selectedSemester, setSelectedSemester] = useState<string>("all");

  const courseMap = useMemo(() => {
    const map = new Map<
      string,
      { name: string; code: string; semester: number }
    >();
    for (const c of courses ?? [])
      map.set(c.id.toString(), {
        name: c.name,
        code: c.code,
        semester: Number(c.semester),
      });
    return map;
  }, [courses]);

  const groups = useMemo<CourseGradeGroup[]>(() => {
    if (!allGrades || !courses) return [];
    const filtered =
      selectedSemester === "all"
        ? allGrades
        : allGrades.filter((g) => {
            const sem = courseMap.get(g.courseId.toString())?.semester;
            return sem?.toString() === selectedSemester;
          });

    const byId = new Map<string, Grade[]>();
    for (const g of filtered) {
      const key = g.courseId.toString();
      if (!byId.has(key)) byId.set(key, []);
      byId.get(key)!.push(g);
    }

    return [...byId.entries()].map(([cid, grades]) => {
      const meta = courseMap.get(cid) ?? {
        name: `Course #${cid}`,
        code: "",
        semester: 0,
      };
      const totalPct = grades.reduce(
        (acc, g) => acc + (Number(g.marks) / Number(g.maxMarks)) * 100,
        0,
      );
      return {
        courseId: BigInt(cid),
        courseName: meta.name,
        courseCode: meta.code,
        grades,
        avgPct: grades.length ? Math.round(totalPct / grades.length) : 0,
      };
    });
  }, [allGrades, courses, selectedSemester, courseMap]);

  const isLoading = profileLoading || gradesLoading;

  return (
    <div className="space-y-6" data-ocid="student_gradebook.page">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            Gradebook
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Academic performance across all courses
          </p>
        </div>
        <Select value={selectedSemester} onValueChange={setSelectedSemester}>
          <SelectTrigger className="w-44" data-ocid="gradebook.semester_select">
            <SelectValue placeholder="All Semesters" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Semesters</SelectItem>
            {semesterNumbers.map((s) => (
              <SelectItem key={s} value={s.toString()}>
                Semester {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* CGPA Banner */}
      <Card
        className="bg-primary text-primary-foreground border-0"
        data-ocid="gradebook.cgpa_banner"
      >
        <CardContent className="flex items-center gap-4 p-5">
          <div className="p-3 rounded-xl bg-primary-foreground/10">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <p className="text-primary-foreground/70 text-sm">Cumulative GPA</p>
            {cgpaLoading ? (
              <Skeleton className="h-9 w-20 bg-primary-foreground/20" />
            ) : (
              <p className="font-display text-4xl font-bold">
                {cgpa?.toFixed(2) ?? "—"}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-40 w-full rounded-lg" />
          ))}
        </div>
      ) : groups.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-20 text-center"
          data-ocid="gradebook.empty_state"
        >
          <GraduationCap className="h-12 w-12 text-muted-foreground mb-3" />
          <h3 className="font-semibold text-foreground">No grades recorded</h3>
          <p className="text-muted-foreground text-sm mt-1">
            Grades will appear here once entered by faculty.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groups.map((group, gi) => (
            <motion.div
              key={group.courseId.toString()}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: gi * 0.06 }}
              data-ocid={`gradebook.course.${gi + 1}`}
            >
              <div className="rounded-lg border border-border overflow-hidden">
                <div className="bg-muted/40 px-4 py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-foreground">
                      {group.courseName}
                    </p>
                    <p className="font-mono text-xs text-muted-foreground">
                      {group.courseCode}
                    </p>
                  </div>
                  <Badge variant={gradeVariant(group.avgPct)}>
                    Avg {group.avgPct}%
                  </Badge>
                </div>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Assessment</TableHead>
                      <TableHead className="text-right">Marks</TableHead>
                      <TableHead className="text-right">Max</TableHead>
                      <TableHead className="text-right">Percentage</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {group.grades.map((g, ri) => {
                      const pct = Math.round(
                        (Number(g.marks) / Number(g.maxMarks)) * 100,
                      );
                      return (
                        <TableRow
                          key={g.id.toString()}
                          className="data-table-row"
                          data-ocid={`gradebook.grade.${gi + 1}.${ri + 1}`}
                        >
                          <TableCell>
                            {ASSESSMENT_LABELS[g.assessmentType] ??
                              g.assessmentType}
                          </TableCell>
                          <TableCell className="text-right font-mono">
                            {Number(g.marks)}
                          </TableCell>
                          <TableCell className="text-right font-mono text-muted-foreground">
                            {Number(g.maxMarks)}
                          </TableCell>
                          <TableCell className="text-right">
                            <Badge
                              variant={gradeVariant(pct)}
                              className="text-xs"
                            >
                              {pct}%
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                    {/* Summary Row */}
                    <TableRow className="bg-muted/20 font-semibold">
                      <TableCell>Course Average</TableCell>
                      <TableCell className="text-right font-mono">
                        {group.grades.reduce((s, g) => s + Number(g.marks), 0)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-muted-foreground">
                        {group.grades.reduce(
                          (s, g) => s + Number(g.maxMarks),
                          0,
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant={gradeVariant(group.avgPct)}>
                          {group.avgPct}%
                        </Badge>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
