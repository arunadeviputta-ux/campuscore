import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Clock, MapPin, User } from "lucide-react";
import { motion } from "motion/react";
import { useMemo } from "react";
import {
  useAllFaculty,
  useMyStudentProfile,
  useStudentCourses,
} from "../../hooks/useQueries";

const dayOrder = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

function sortByDay<T extends { dayOfWeek: string }>(items: T[]): T[] {
  return [...items].sort(
    (a, b) => dayOrder.indexOf(a.dayOfWeek) - dayOrder.indexOf(b.dayOfWeek),
  );
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export default function StudentCourses() {
  const { data: profile, isLoading: profileLoading } = useMyStudentProfile();
  const studentId = profile?.id;
  const { data: courses, isLoading: coursesLoading } =
    useStudentCourses(studentId);
  const { data: allFaculty } = useAllFaculty();

  const facultyMap = useMemo(() => {
    const m = new Map<string, string>();
    for (const f of allFaculty ?? []) m.set(f.id.toString(), f.name);
    return m;
  }, [allFaculty]);

  const isLoading = profileLoading || coursesLoading;
  const sorted = courses ? sortByDay(courses) : [];

  return (
    <div className="space-y-6" data-ocid="student_courses.page">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">
          My Courses
        </h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Active courses for Semester{" "}
          {profile ? Number(profile.currentSemester) : "—"}
        </p>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-44 w-full rounded-lg" />
          ))}
        </div>
      ) : sorted.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-20 text-center"
          data-ocid="courses.empty_state"
        >
          <BookOpen className="h-12 w-12 text-muted-foreground mb-3" />
          <h3 className="font-semibold text-foreground">No courses enrolled</h3>
          <p className="text-muted-foreground text-sm mt-1">
            Check with your administrator for course enrollment.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {sorted.map((course, i) => (
            <motion.div
              key={course.id.toString()}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              data-ocid={`courses.item.${i + 1}`}
            >
              <Card className="h-full hover:shadow-md transition-smooth border-border">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <CardTitle className="text-base font-semibold text-foreground leading-tight truncate">
                        {course.name}
                      </CardTitle>
                      <p className="font-mono text-xs text-muted-foreground mt-0.5">
                        {course.code}
                      </p>
                    </div>
                    <Badge variant="secondary" className="shrink-0">
                      {Number(course.credits)} cr
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2.5">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <User className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">
                      {facultyMap.get(course.facultyId.toString()) ??
                        `Faculty #${Number(course.facultyId)}`}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{course.classroom}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {capitalize(course.dayOfWeek)} ·{" "}
                      {course.timeSlot.startTime}–{course.timeSlot.endTime}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
