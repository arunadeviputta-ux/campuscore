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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, Mail, Phone, User, X } from "lucide-react";
import { useState } from "react";
import { useBackend } from "../../hooks/useBackend";
import type { StudentProfile } from "../../types";

function EnrollmentBadge({ status }: { status: string }) {
  const variants: Record<string, string> = {
    active: "bg-accent/15 text-accent border-accent/30",
    inactive: "bg-muted text-muted-foreground border-border",
    graduated: "bg-primary/15 text-primary border-primary/30",
    suspended: "bg-destructive/15 text-destructive border-destructive/30",
  };
  const cls = variants[status] ?? variants.inactive;
  return (
    <Badge variant="outline" className={`text-xs capitalize ${cls}`}>
      {status}
    </Badge>
  );
}

function StudentSidePanel({
  student,
  onClose,
}: {
  student: StudentProfile;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-y-0 right-0 z-50 w-80 bg-card border-l border-border shadow-xl flex flex-col"
      data-ocid="roster.student_panel.panel"
    >
      <div className="flex items-center justify-between px-5 py-4 border-b border-border">
        <h2 className="font-semibold text-foreground">Student Profile</h2>
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          data-ocid="roster.student_panel.close_button"
        >
          <X size={16} />
        </Button>
      </div>
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <User size={28} className="text-primary" />
          </div>
          <div>
            <p className="font-bold text-foreground text-lg">{student.name}</p>
            <p className="text-xs text-muted-foreground">
              {student.enrollmentId}
            </p>
            <div className="mt-1.5">
              <EnrollmentBadge status={student.enrollmentStatus} />
            </div>
          </div>
        </div>

        <div className="space-y-3 text-sm">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Contact
            </p>
            <div className="flex items-center gap-2 text-foreground">
              <Mail size={13} className="text-muted-foreground shrink-0" />
              <span className="break-all">{student.email}</span>
            </div>
            <div className="flex items-center gap-2 text-foreground">
              <Phone size={13} className="text-muted-foreground shrink-0" />
              <span>{student.contactDetails.phone}</span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Academic
            </p>
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-muted/40 rounded-md p-2 text-center">
                <p className="text-xs text-muted-foreground">Semester</p>
                <p className="font-bold text-foreground">
                  {Number(student.currentSemester)}
                </p>
              </div>
              <div className="bg-muted/40 rounded-md p-2 text-center">
                <p className="text-xs text-muted-foreground">Branch</p>
                <p className="font-bold text-foreground text-xs truncate">
                  {String(student.branchId)}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Address
            </p>
            <p className="text-foreground leading-relaxed">
              {student.contactDetails.address}, {student.contactDetails.city}
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Emergency Contact
            </p>
            <p className="text-foreground">
              {student.emergencyContact.name}{" "}
              <span className="text-muted-foreground">
                ({student.emergencyContact.relation})
              </span>
            </p>
            <div className="flex items-center gap-1.5 text-foreground">
              <Phone size={12} className="text-muted-foreground" />
              {student.emergencyContact.phone}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function FacultyRoster() {
  const { actor, isFetching } = useBackend();

  const [selectedCourseId, setSelectedCourseId] = useState<string>("");
  const [search, setSearch] = useState<string>("");
  const [selectedStudent, setSelectedStudent] = useState<StudentProfile | null>(
    null,
  );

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

  const filtered = roster.filter((s: StudentProfile) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      s.name.toLowerCase().includes(q) ||
      s.enrollmentId.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 relative" data-ocid="faculty_roster.page">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">
          Student Roster
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          View and search enrolled students per course
        </p>
      </div>

      {/* Controls */}
      <Card className="border-border">
        <CardContent className="pt-5 pb-4">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="space-y-1.5 min-w-[220px]">
              <Label className="text-xs text-muted-foreground">Course</Label>
              {coursesLoading ? (
                <Skeleton className="h-9 w-full" />
              ) : (
                <Select
                  value={selectedCourseId}
                  onValueChange={(v) => {
                    setSelectedCourseId(v);
                    setSelectedStudent(null);
                    setSearch("");
                  }}
                  data-ocid="roster.course.select"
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
            {courseId && (
              <div className="space-y-1.5 flex-1 min-w-[200px]">
                <Label className="text-xs text-muted-foreground">Search</Label>
                <Input
                  placeholder="Name, enrollment ID, or email…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-9"
                  data-ocid="roster.search.search_input"
                />
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      {courseId && (
        <Card className="border-border" data-ocid="faculty.roster.table.card">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">
              Enrolled Students
              {roster.length > 0 && (
                <span className="ml-2 text-muted-foreground font-normal text-sm">
                  ({filtered.length}/{roster.length})
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {rosterLoading ? (
              <div className="space-y-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="h-14 w-full" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div
                className="py-12 text-center text-muted-foreground text-sm"
                data-ocid="roster.students.empty_state"
              >
                {search
                  ? "No students match your search."
                  : "No students enrolled in this course."}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Enrollment ID</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((s: StudentProfile, idx: number) => (
                    <TableRow
                      key={String(s.id)}
                      className="cursor-pointer hover:bg-muted/40"
                      onClick={() => setSelectedStudent(s)}
                      data-ocid={`roster.student.item.${idx + 1}`}
                    >
                      <TableCell className="font-medium">{s.name}</TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {s.enrollmentId}
                      </TableCell>
                      <TableCell className="text-sm truncate max-w-[160px]">
                        {s.email}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {s.contactDetails.phone}
                      </TableCell>
                      <TableCell>
                        <EnrollmentBadge status={s.enrollmentStatus} />
                      </TableCell>
                      <TableCell>
                        <ChevronRight
                          size={16}
                          className="text-muted-foreground"
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      )}

      {/* Side Panel */}
      {selectedStudent && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/30"
            onClick={() => setSelectedStudent(null)}
            onKeyDown={(e) => e.key === "Escape" && setSelectedStudent(null)}
            role="button"
            tabIndex={-1}
            aria-label="Close student panel"
          />
          <StudentSidePanel
            student={selectedStudent}
            onClose={() => setSelectedStudent(null)}
          />
        </>
      )}
    </div>
  );
}
