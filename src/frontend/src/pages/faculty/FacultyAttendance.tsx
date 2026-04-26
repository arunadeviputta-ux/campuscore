import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { CheckCheck, Save, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AttendanceStatus } from "../../backend.d";
import { useBackend } from "../../hooks/useBackend";
import type { AttendanceRecord, StudentProfile } from "../../types";

type StatusMap = Record<string, AttendanceStatus>;

function todayISO(): string {
  return new Date().toISOString().split("T")[0];
}

function dateToTimestamp(dateStr: string): bigint {
  return BigInt(new Date(dateStr).getTime()) * BigInt(1_000_000);
}

function formatDate(ts: bigint): string {
  return new Date(Number(ts) / 1_000_000).toLocaleDateString();
}

export default function FacultyAttendance() {
  const { actor, isFetching } = useBackend();
  const qc = useQueryClient();

  const [selectedCourseId, setSelectedCourseId] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<string>(todayISO());
  const [statusMap, setStatusMap] = useState<StatusMap>({});
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");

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

  const { data: history = [], isLoading: historyLoading } = useQuery({
    queryKey: ["attendance", facultyId, courseId],
    queryFn: async () => {
      if (!actor || facultyId === null || courseId === null) return [];
      return actor.getAttendanceByFacultyCourse(facultyId, courseId);
    },
    enabled: !!actor && !isFetching && facultyId !== null && courseId !== null,
  });

  // Init status map when roster loads
  const initStatuses = (students: StudentProfile[]) => {
    const map: StatusMap = {};
    for (const s of students) {
      if (!map[String(s.id)]) map[String(s.id)] = AttendanceStatus.present;
    }
    setStatusMap(map);
  };

  const handleCourseChange = (val: string) => {
    setSelectedCourseId(val);
    setStatusMap({});
  };

  const setAll = (status: AttendanceStatus) => {
    const map: StatusMap = {};
    for (const s of roster) {
      map[String(s.id)] = status;
    }
    setStatusMap(map);
  };

  const { mutate: saveAttendance, isPending: saving } = useMutation({
    mutationFn: async () => {
      if (!actor || facultyId === null || courseId === null) return;
      const dateTs = dateToTimestamp(selectedDate);
      for (const student of roster) {
        const sid = student.id;
        const status = statusMap[String(sid)] ?? AttendanceStatus.present;
        await actor.markAttendance(sid, courseId, dateTs, status, facultyId);
      }
    },
    onSuccess: () => {
      toast.success("Attendance saved successfully");
      qc.invalidateQueries({ queryKey: ["attendance", facultyId, courseId] });
    },
    onError: () => toast.error("Failed to save attendance"),
  });

  const filteredHistory = history.filter((r: AttendanceRecord) => {
    const d = new Date(Number(r.date) / 1_000_000);
    if (dateFrom && d < new Date(dateFrom)) return false;
    if (dateTo && d > new Date(dateTo)) return false;
    return true;
  });

  const statusBadge = (s: AttendanceStatus) => {
    if (s === AttendanceStatus.present)
      return (
        <Badge className="bg-accent/20 text-accent border-0 text-xs">
          Present
        </Badge>
      );
    if (s === AttendanceStatus.late)
      return (
        <Badge className="bg-chart-3/20 text-chart-3 border-0 text-xs">
          Late
        </Badge>
      );
    return (
      <Badge className="bg-destructive/20 text-destructive border-0 text-xs">
        Absent
      </Badge>
    );
  };

  // Init statuses when roster first loads
  const hasInitialized =
    roster.length > 0 && Object.keys(statusMap).length === 0;
  if (hasInitialized) initStatuses(roster);

  return (
    <div className="space-y-6" data-ocid="faculty_attendance.page">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">
          Attendance Register
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Mark and track student attendance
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
                  data-ocid="attendance.course.select"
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
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Date</Label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                data-ocid="attendance.date.input"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Student Roster */}
      {courseId && (
        <Card
          className="border-border"
          data-ocid="faculty.attendance.roster.card"
        >
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <CardTitle className="text-base font-semibold">
              Mark Attendance
            </CardTitle>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setAll(AttendanceStatus.present)}
                data-ocid="attendance.mark_all_present.button"
              >
                <CheckCheck size={14} className="mr-1" />
                All Present
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setAll(AttendanceStatus.absent)}
                data-ocid="attendance.mark_all_absent.button"
              >
                <X size={14} className="mr-1" />
                All Absent
              </Button>
            </div>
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
                data-ocid="attendance.roster.empty_state"
              >
                No students enrolled in this course.
              </div>
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Enrollment ID</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {roster.map((s, idx) => {
                      const sid = String(s.id);
                      const current =
                        statusMap[sid] ?? AttendanceStatus.present;
                      return (
                        <TableRow
                          key={sid}
                          data-ocid={`attendance.student.item.${idx + 1}`}
                        >
                          <TableCell className="font-medium">
                            {s.name}
                          </TableCell>
                          <TableCell className="text-muted-foreground text-sm">
                            {s.enrollmentId}
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              {(
                                [
                                  {
                                    v: AttendanceStatus.present,
                                    label: "Present",
                                  },
                                  {
                                    v: AttendanceStatus.absent,
                                    label: "Absent",
                                  },
                                  { v: AttendanceStatus.late, label: "Late" },
                                ] as { v: AttendanceStatus; label: string }[]
                              ).map(({ v, label }) => (
                                <button
                                  key={v}
                                  onClick={() =>
                                    setStatusMap((m) => ({ ...m, [sid]: v }))
                                  }
                                  type="button"
                                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium border transition-smooth ${
                                    current === v
                                      ? v === AttendanceStatus.present
                                        ? "bg-accent text-accent-foreground border-accent"
                                        : v === AttendanceStatus.absent
                                          ? "bg-destructive text-destructive-foreground border-destructive"
                                          : "bg-chart-3/80 text-primary-foreground border-chart-3"
                                      : "bg-muted text-muted-foreground border-border hover:border-primary/40"
                                  }`}
                                  data-ocid={`attendance.${label.toLowerCase()}.toggle.${idx + 1}`}
                                >
                                  {label}
                                </button>
                              ))}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
                <div className="mt-4 flex justify-end">
                  <Button
                    onClick={() => saveAttendance()}
                    disabled={saving || roster.length === 0}
                    data-ocid="attendance.save.submit_button"
                  >
                    <Save size={15} className="mr-1.5" />
                    {saving ? "Saving…" : "Save Attendance"}
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Attendance History */}
      {courseId && (
        <Card
          className="border-border"
          data-ocid="faculty.attendance.history.card"
        >
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">
              Attendance History
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3 mb-4 items-end">
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">From</Label>
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  data-ocid="attendance.history.date_from.input"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">To</Label>
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  data-ocid="attendance.history.date_to.input"
                />
              </div>
            </div>
            {historyLoading ? (
              <Skeleton className="h-32 w-full" />
            ) : filteredHistory.length === 0 ? (
              <div
                className="py-8 text-center text-muted-foreground text-sm"
                data-ocid="attendance.history.empty_state"
              >
                No attendance records found for this range.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Student ID</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredHistory
                    .slice(0, 50)
                    .map((r: AttendanceRecord, idx: number) => (
                      <TableRow
                        key={String(r.id)}
                        data-ocid={`attendance.history.item.${idx + 1}`}
                      >
                        <TableCell className="text-sm">
                          {formatDate(r.date)}
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {String(r.studentId)}
                        </TableCell>
                        <TableCell>{statusBadge(r.status)}</TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
