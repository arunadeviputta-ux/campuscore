import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { Download, Users } from "lucide-react";
import { AttendanceStatus } from "../../backend";
import { useBackend } from "../../hooks/useBackend";
import type { AttendanceRecord, StudentProfile } from "../../types";

interface StudentAttRow {
  student: StudentProfile;
  total: number;
  present: number;
  pct: number;
}

function buildRows(
  students: StudentProfile[],
  records: AttendanceRecord[],
): StudentAttRow[] {
  return students.map((s) => {
    const mine = records.filter((r) => r.studentId === s.id);
    const present = mine.filter(
      (r) =>
        r.status === AttendanceStatus.present ||
        r.status === AttendanceStatus.late,
    ).length;
    return {
      student: s,
      total: mine.length,
      present,
      pct: mine.length ? Math.round((present / mine.length) * 100) : 0,
    };
  });
}

function pctColor(pct: number) {
  if (pct >= 75) return "text-emerald-600 dark:text-emerald-400";
  if (pct >= 60) return "text-yellow-600 dark:text-yellow-400";
  return "text-destructive";
}

function rowBg(pct: number) {
  if (pct >= 75) return "";
  if (pct >= 60) return "bg-yellow-50/60 dark:bg-yellow-900/10";
  return "bg-red-50/60 dark:bg-red-900/10";
}

function exportCSV(rows: StudentAttRow[]) {
  const header = "Name,Enrollment ID,Total Classes,Present,Attendance %";
  const lines = rows.map(
    (r) =>
      `"${r.student.name}","${r.student.enrollmentId}",${r.total},${r.present},${r.pct}%`,
  );
  const blob = new Blob([[header, ...lines].join("\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "attendance_report.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export function AdminAttendanceReports() {
  const { actor, isFetching } = useBackend();

  const { data: students, isLoading: loadingStudents } = useQuery({
    queryKey: ["adminAllStudents"],
    queryFn: () => actor!.adminGetAllStudents(),
    enabled: !!actor && !isFetching,
  });

  const { data: records, isLoading: loadingRecords } = useQuery({
    queryKey: ["adminAttendanceReport"],
    queryFn: () => actor!.adminGetAttendanceReport(),
    enabled: !!actor && !isFetching,
  });

  const isLoading = loadingStudents || loadingRecords;
  const rows = students && records ? buildRows(students, records) : [];
  const overall = rows.length
    ? Math.round(rows.reduce((s, r) => s + r.pct, 0) / rows.length)
    : 0;
  const lowCount = rows.filter((r) => r.pct < 75).length;

  return (
    <div className="space-y-6" data-ocid="admin.attendance_reports.page">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">
            Attendance Reports
          </h1>
          <p className="mt-1 text-muted-foreground">
            Student-wise attendance analytics.
          </p>
        </div>
        <Button
          variant="outline"
          disabled={!rows.length}
          onClick={() => exportCSV(rows)}
          data-ocid="admin.attendance.export_button"
        >
          <Download className="h-4 w-4 mr-2" /> Export CSV
        </Button>
      </div>

      {/* Summary Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="kpi-card flex items-center gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total Students</p>
            {isLoading ? (
              <Skeleton className="h-6 w-12 mt-0.5" />
            ) : (
              <p className="text-xl font-bold font-display">
                {students?.length ?? 0}
              </p>
            )}
          </div>
        </div>
        <div className="kpi-card flex items-center gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-accent/20 text-accent-foreground">
            <span className="text-base font-bold">%</span>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Overall Attendance</p>
            {isLoading ? (
              <Skeleton className="h-6 w-12 mt-0.5" />
            ) : (
              <p
                className={`text-xl font-bold font-display ${pctColor(overall)}`}
              >
                {overall}%
              </p>
            )}
          </div>
        </div>
        <div className="kpi-card flex items-center gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-destructive/10 text-destructive">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Below 75%</p>
            {isLoading ? (
              <Skeleton className="h-6 w-12 mt-0.5" />
            ) : (
              <p className="text-xl font-bold font-display text-destructive">
                {lowCount}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Table */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Student-Wise Attendance</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4 space-y-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : !rows.length ? (
            <div
              className="p-10 text-center text-muted-foreground text-sm"
              data-ocid="admin.attendance.empty_state"
            >
              No attendance data available.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">
                      Name
                    </th>
                    <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">
                      Enrollment ID
                    </th>
                    <th className="px-4 py-2.5 text-right font-medium text-muted-foreground">
                      Total Classes
                    </th>
                    <th className="px-4 py-2.5 text-right font-medium text-muted-foreground">
                      Present
                    </th>
                    <th className="px-4 py-2.5 text-right font-medium text-muted-foreground">
                      Attendance %
                    </th>
                    <th className="px-4 py-2.5 text-center font-medium text-muted-foreground">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, idx) => (
                    <tr
                      key={String(row.student.id)}
                      className={`border-b border-border ${rowBg(row.pct)}`}
                      data-ocid={`admin.attendance.item.${idx + 1}`}
                    >
                      <td className="px-4 py-2.5 font-medium">
                        {row.student.name}
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground font-mono text-xs">
                        {row.student.enrollmentId}
                      </td>
                      <td className="px-4 py-2.5 text-right">{row.total}</td>
                      <td className="px-4 py-2.5 text-right">{row.present}</td>
                      <td
                        className={`px-4 py-2.5 text-right font-bold ${pctColor(row.pct)}`}
                      >
                        {row.pct}%
                      </td>
                      <td className="px-4 py-2.5 text-center">
                        <Badge
                          variant={
                            row.pct >= 75
                              ? "default"
                              : row.pct >= 60
                                ? "secondary"
                                : "destructive"
                          }
                          className="text-xs"
                        >
                          {row.pct >= 75
                            ? "Good"
                            : row.pct >= 60
                              ? "Low"
                              : "Critical"}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
