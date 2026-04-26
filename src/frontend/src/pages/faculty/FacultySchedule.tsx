import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { Clock, MapPin } from "lucide-react";
import { DayOfWeek } from "../../backend.d";
import { useBackend } from "../../hooks/useBackend";
import type { Course } from "../../types";

const DAY_LABELS: { key: DayOfWeek; label: string }[] = [
  { key: DayOfWeek.monday, label: "Monday" },
  { key: DayOfWeek.tuesday, label: "Tuesday" },
  { key: DayOfWeek.wednesday, label: "Wednesday" },
  { key: DayOfWeek.thursday, label: "Thursday" },
  { key: DayOfWeek.friday, label: "Friday" },
  { key: DayOfWeek.saturday, label: "Saturday" },
];

function DayColumn({
  label,
  courses,
}: {
  label: string;
  courses: Course[];
}) {
  const sorted = [...courses].sort((a, b) =>
    a.timeSlot.startTime.localeCompare(b.timeSlot.startTime),
  );

  return (
    <div className="flex-1 min-w-[130px]">
      <div className="bg-primary/10 rounded-t-md px-2 py-1.5 text-center">
        <p className="text-xs font-semibold text-primary">{label}</p>
      </div>
      <div className="border border-t-0 border-border rounded-b-md min-h-[80px] p-1.5 space-y-1.5 bg-card">
        {sorted.length === 0 ? (
          <div className="flex items-center justify-center h-16">
            <p className="text-xs text-muted-foreground">—</p>
          </div>
        ) : (
          sorted.map((c) => (
            <div
              key={String(c.id)}
              className="bg-primary/5 border border-primary/20 rounded px-2 py-1.5"
            >
              <p className="text-xs font-semibold text-foreground truncate">
                {c.name}
              </p>
              <p className="text-[10px] text-muted-foreground flex items-center gap-0.5 mt-0.5">
                <Clock size={9} />
                {c.timeSlot.startTime}–{c.timeSlot.endTime}
              </p>
              <p className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                <MapPin size={9} />
                {c.classroom}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function FacultySchedule() {
  const { actor, isFetching } = useBackend();

  const { data: profile } = useQuery({
    queryKey: ["myFacultyProfile"],
    queryFn: () => actor?.getMyFacultyProfile() ?? null,
    enabled: !!actor && !isFetching,
  });

  const facultyId = profile?.id ?? null;

  const { data: courses = [], isLoading } = useQuery({
    queryKey: ["facultySchedule", facultyId],
    queryFn: async () => {
      if (!actor || facultyId === null) return [];
      return actor.getFacultySchedule(facultyId);
    },
    enabled: !!actor && !isFetching && facultyId !== null,
  });

  const coursesByDay = (day: DayOfWeek) =>
    courses.filter((c) => c.dayOfWeek === day);

  return (
    <div className="space-y-6" data-ocid="faculty_schedule.page">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">
          My Schedule
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Weekly timetable and assigned courses
        </p>
      </div>

      {/* Weekly Grid */}
      <Card className="border-border" data-ocid="faculty.schedule.weekly_grid">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">
            Weekly Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Skeleton key={i} className="h-32 w-full rounded-md" />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <div className="flex gap-2 min-w-[700px]">
                {DAY_LABELS.map((d) => (
                  <DayColumn
                    key={d.key}
                    label={d.label}
                    courses={coursesByDay(d.key)}
                  />
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Course List */}
      <Card className="border-border" data-ocid="faculty.schedule.course_list">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">
            Assigned Courses
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full rounded-md" />
              ))}
            </div>
          ) : courses.length === 0 ? (
            <div
              className="py-12 text-center text-muted-foreground text-sm"
              data-ocid="faculty.schedule.empty_state"
            >
              No courses assigned yet. Contact admin to assign courses.
            </div>
          ) : (
            <div className="divide-y divide-border">
              {courses.map((c, idx) => (
                <div
                  key={String(c.id)}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                  data-ocid={`faculty.schedule.course.item.${idx + 1}`}
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-sm text-foreground">
                        {c.name}
                      </p>
                      <Badge variant="outline" className="text-xs">
                        {c.code}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Semester {Number(c.semester)} &middot; {Number(c.credits)}{" "}
                      credits
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin size={12} />
                      {c.classroom}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={12} />
                      {c.timeSlot.startTime}–{c.timeSlot.endTime}
                    </span>
                    <Badge variant="secondary" className="text-xs capitalize">
                      {String(c.dayOfWeek)}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
