import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AlertTriangle, Calendar, LayoutList } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import {
  useMyAttendance,
  useMyStudentProfile,
  useStudentCourses,
} from "../../hooks/useQueries";
import type { AttendanceRecord } from "../../types";

function AttendancePctBar({ pct }: { pct: number }) {
  const color =
    pct >= 75 ? "bg-green-500" : pct >= 65 ? "bg-yellow-500" : "bg-red-500";
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${Math.min(pct, 100)}%` }}
        />
      </div>
      <span
        className={`text-sm font-bold tabular-nums ${pct >= 75 ? "text-green-600" : pct >= 65 ? "text-yellow-600" : "text-red-600"}`}
      >
        {pct}%
      </span>
    </div>
  );
}

type CourseSummary = {
  courseId: bigint;
  courseName: string;
  courseCode: string;
  total: number;
  present: number;
  pct: number;
  records: AttendanceRecord[];
};

export default function StudentAttendance() {
  const { data: profile, isLoading: profileLoading } = useMyStudentProfile();
  const studentId = profile?.id;
  const { data: records, isLoading: recordsLoading } = useMyAttendance();
  const { data: courses } = useStudentCourses(studentId);
  const [view, setView] = useState<"cards" | "table">("cards");

  const courseMap = useMemo(() => {
    const map = new Map<string, { name: string; code: string }>();
    for (const c of courses ?? [])
      map.set(c.id.toString(), { name: c.name, code: c.code });
    return map;
  }, [courses]);

  const summaries = useMemo<CourseSummary[]>(() => {
    if (!records) return [];
    const byId = new Map<string, AttendanceRecord[]>();
    for (const r of records) {
      const key = r.courseId.toString();
      if (!byId.has(key)) byId.set(key, []);
      byId.get(key)!.push(r);
    }
    return [...byId.entries()].map(([cid, recs]) => {
      const present = recs.filter(
        (r) => r.status === "present" || r.status === "late",
      ).length;
      const pct = recs.length ? Math.round((present / recs.length) * 100) : 0;
      const meta = courseMap.get(cid) ?? { name: `Course #${cid}`, code: "" };
      return {
        courseId: BigInt(cid),
        courseName: meta.name,
        courseCode: meta.code,
        total: recs.length,
        present,
        pct,
        records: recs,
      };
    });
  }, [records, courseMap]);

  const overallPct = summaries.length
    ? Math.round(
        summaries.reduce((acc, s) => acc + s.pct, 0) / summaries.length,
      )
    : 0;
  const lowAttendance = summaries.filter((s) => s.pct < 75);
  const isLoading = profileLoading || recordsLoading;

  return (
    <div className="space-y-6" data-ocid="student_attendance.page">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            Attendance
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Subject-wise attendance tracker
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={view === "cards" ? "default" : "outline"}
            size="sm"
            onClick={() => setView("cards")}
            data-ocid="attendance.cards_toggle"
          >
            <Calendar className="h-4 w-4 mr-1.5" /> Cards
          </Button>
          <Button
            variant={view === "table" ? "default" : "outline"}
            size="sm"
            onClick={() => setView("table")}
            data-ocid="attendance.table_toggle"
          >
            <LayoutList className="h-4 w-4 mr-1.5" /> Table
          </Button>
        </div>
      </div>

      {/* Overall stat */}
      <Card className="bg-card" data-ocid="attendance.overall_card">
        <CardContent className="flex items-center gap-5 p-5">
          <div className="p-3 rounded-xl bg-primary/10">
            <Calendar className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-muted-foreground">Overall Attendance</p>
            <div className="mt-1">
              {isLoading ? (
                <Skeleton className="h-7 w-20" />
              ) : (
                <AttendancePctBar pct={overallPct} />
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Low attendance alert */}
      {!isLoading && lowAttendance.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-3 p-4 rounded-lg border border-destructive/40 bg-destructive/5"
          data-ocid="attendance.low_alert"
        >
          <AlertTriangle className="h-5 w-5 text-destructive mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-semibold text-destructive">
              Low Attendance Warning
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {lowAttendance.map((s) => s.courseName).join(", ")} — below 75%
              threshold.
            </p>
          </div>
        </motion.div>
      )}

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 rounded-lg" />
          ))}
        </div>
      ) : summaries.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-20 text-center"
          data-ocid="attendance.empty_state"
        >
          <Calendar className="h-12 w-12 text-muted-foreground mb-3" />
          <h3 className="font-semibold text-foreground">
            No attendance records
          </h3>
          <p className="text-muted-foreground text-sm mt-1">
            Attendance will appear once faculty marks it.
          </p>
        </div>
      ) : view === "cards" ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {summaries.map((s, i) => (
            <motion.div
              key={s.courseId.toString()}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card data-ocid={`attendance.course.${i + 1}`}>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground truncate">
                        {s.courseName}
                      </p>
                      <p className="font-mono text-xs text-muted-foreground">
                        {s.courseCode}
                      </p>
                    </div>
                    <Badge
                      variant={
                        s.pct >= 75
                          ? "default"
                          : s.pct >= 65
                            ? "secondary"
                            : "destructive"
                      }
                      className="shrink-0"
                    >
                      {s.pct >= 75
                        ? "Good"
                        : s.pct >= 65
                          ? "At Risk"
                          : "Critical"}
                    </Badge>
                  </div>
                  <AttendancePctBar pct={s.pct} />
                  <p className="text-xs text-muted-foreground">
                    {s.present} present out of {s.total} classes
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      ) : (
        <div
          className="rounded-lg border border-border overflow-hidden"
          data-ocid="attendance.table"
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records
                ?.sort((a, b) => Number(b.date) - Number(a.date))
                .map((r, i) => {
                  const meta = courseMap.get(r.courseId.toString());
                  return (
                    <TableRow
                      key={r.id.toString()}
                      className="data-table-row"
                      data-ocid={`attendance.record.${i + 1}`}
                    >
                      <TableCell>
                        {new Date(
                          Number(r.date) / 1_000_000,
                        ).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </TableCell>
                      <TableCell>
                        {meta?.name ?? `Course #${r.courseId.toString()}`}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            r.status === "present"
                              ? "default"
                              : r.status === "late"
                                ? "secondary"
                                : "destructive"
                          }
                        >
                          {r.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
