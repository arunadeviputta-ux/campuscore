import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { BookOpen, CalendarCheck, ClipboardList, Users } from "lucide-react";
import { DayOfWeek } from "../../backend.d";
import { useBackend } from "../../hooks/useBackend";
import type { Course } from "../../types";

function todayDayOfWeek(): DayOfWeek {
  const days = [
    DayOfWeek.monday,
    DayOfWeek.tuesday,
    DayOfWeek.wednesday,
    DayOfWeek.thursday,
    DayOfWeek.friday,
    DayOfWeek.saturday,
    // Sunday maps to monday as fallback
    DayOfWeek.monday,
  ];
  // getDay() returns 0=Sun,1=Mon,...6=Sat
  const d = new Date().getDay();
  return days[d === 0 ? 6 : d - 1];
}

function KpiSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[1, 2, 3, 4].map((i) => (
        <Skeleton key={i} className="h-28 w-full rounded-lg" />
      ))}
    </div>
  );
}

interface KpiCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
  href: string;
  ocid: string;
}

function KpiCard({ title, value, icon, color, href, ocid }: KpiCardProps) {
  return (
    <Link to={href}>
      <Card
        className="hover:shadow-md transition-smooth cursor-pointer border-border hover:border-primary/30"
        data-ocid={ocid}
      >
        <CardContent className="pt-5 pb-4 px-5 flex items-start gap-4">
          <div className={`rounded-lg p-2.5 ${color}`}>{icon}</div>
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold font-display text-foreground mt-0.5">
              {value}
            </p>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function CourseRow({ course }: { course: Course }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-border last:border-0">
      <div>
        <p className="font-medium text-sm text-foreground">{course.name}</p>
        <p className="text-xs text-muted-foreground">
          {course.classroom} &middot; {course.timeSlot.startTime}–
          {course.timeSlot.endTime}
        </p>
      </div>
      <Badge variant="outline" className="text-xs shrink-0">
        {String(course.dayOfWeek).charAt(0).toUpperCase() +
          String(course.dayOfWeek).slice(1)}
      </Badge>
    </div>
  );
}

const QUICK_LINKS = [
  {
    label: "Attendance Register",
    href: "/faculty/attendance",
    icon: "✅",
    ocid: "dashboard.attendance_link",
  },
  {
    label: "Marks Entry",
    href: "/faculty/marks",
    icon: "📝",
    ocid: "dashboard.marks_link",
  },
  {
    label: "Student Roster",
    href: "/faculty/roster",
    icon: "👥",
    ocid: "dashboard.roster_link",
  },
  {
    label: "Syllabus Tracker",
    href: "/faculty/syllabus",
    icon: "📚",
    ocid: "dashboard.syllabus_link",
  },
];

export default function FacultyDashboard() {
  const { actor, isFetching } = useBackend();

  const { data: profile, isLoading: profileLoading } = useQuery({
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

  const isLoading = profileLoading || coursesLoading;

  const today = todayDayOfWeek();
  const todayClasses = courses
    .filter((c) => c.dayOfWeek === today)
    .sort((a, b) => a.timeSlot.startTime.localeCompare(b.timeSlot.startTime));

  const kpis = [
    {
      title: "Assigned Courses",
      value: courses.length,
      icon: <BookOpen size={18} className="text-primary" />,
      color: "bg-primary/10",
      href: "/faculty/schedule",
      ocid: "faculty.kpi.courses",
    },
    {
      title: "Today's Classes",
      value: todayClasses.length,
      icon: <CalendarCheck size={18} className="text-accent" />,
      color: "bg-accent/10",
      href: "/faculty/schedule",
      ocid: "faculty.kpi.today_classes",
    },
    {
      title: "Pending Mark Submissions",
      value: courses.length > 0 ? Math.max(0, courses.length - 1) : 0,
      icon: <ClipboardList size={18} className="text-chart-3" />,
      color: "bg-chart-3/10",
      href: "/faculty/marks",
      ocid: "faculty.kpi.pending_marks",
    },
    {
      title: "Attendance Entries Today",
      value: todayClasses.length,
      icon: <Users size={18} className="text-chart-2" />,
      color: "bg-chart-2/10",
      href: "/faculty/attendance",
      ocid: "faculty.kpi.attendance_today",
    },
  ];

  return (
    <div className="space-y-6" data-ocid="faculty_dashboard.page">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">
          {profile ? `Welcome, ${profile.name}` : "Faculty Dashboard"}
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          {profile?.designation ?? "Faculty"} &middot; Academic Management
          Portal
        </p>
      </div>

      {/* KPI Cards */}
      {isLoading ? (
        <KpiSkeleton />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((k) => (
            <KpiCard key={k.title} {...k} />
          ))}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Today's Schedule */}
        <Card
          className="lg:col-span-2 border-border"
          data-ocid="faculty.today_schedule.card"
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">
              Today's Schedule
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : todayClasses.length === 0 ? (
              <div
                className="py-8 text-center text-muted-foreground text-sm"
                data-ocid="faculty.today_schedule.empty_state"
              >
                No classes scheduled for today.
              </div>
            ) : (
              <div>
                {todayClasses.map((c) => (
                  <CourseRow key={String(c.id)} course={c} />
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Links */}
        <Card className="border-border" data-ocid="faculty.quick_links.card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">
              Quick Links
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {QUICK_LINKS.map((ql) => (
              <Link
                key={ql.href}
                to={ql.href}
                className="flex items-center gap-3 rounded-md px-3 py-2.5 hover:bg-muted transition-smooth text-sm font-medium text-foreground"
                data-ocid={ql.ocid}
              >
                <span className="text-lg">{ql.icon}</span>
                {ql.label}
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* All Courses Overview */}
      {!isLoading && courses.length > 0 && (
        <Card className="border-border" data-ocid="faculty.all_courses.card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">
              All Assigned Courses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="divide-y divide-border">
              {courses.map((c) => (
                <div
                  key={String(c.id)}
                  className="flex items-center justify-between py-2.5"
                >
                  <div>
                    <p className="font-medium text-sm text-foreground">
                      {c.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {c.code} &middot; {Number(c.credits)} credits &middot; Sem{" "}
                      {Number(c.semester)}
                    </p>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {c.classroom}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
