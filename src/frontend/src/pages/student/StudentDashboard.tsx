import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import {
  AlertCircle,
  Award,
  BookOpen,
  Calendar,
  CreditCard,
  GraduationCap,
  IdCard,
  LayoutDashboard,
  Receipt,
  TrendingUp,
  UserCheck,
} from "lucide-react";
import { motion } from "motion/react";
import {
  useAllCourses,
  useMyCGPA,
  useMyFees,
  useMyGrades,
  useMyStudentProfile,
  useStudentAttendanceSummary,
  useStudentCourses,
} from "../../hooks/useQueries";
import type { FeeStatus, Grade } from "../../types";

const quickLinks = [
  {
    label: "My Profile",
    path: "/student/profile",
    icon: UserCheck,
    color: "bg-primary/10 text-primary",
  },
  {
    label: "Digital ID Card",
    path: "/student/id-card",
    icon: IdCard,
    color: "bg-accent/10 text-accent-foreground",
  },
  {
    label: "Courses",
    path: "/student/courses",
    icon: BookOpen,
    color: "bg-primary/10 text-primary",
  },
  {
    label: "Gradebook",
    path: "/student/gradebook",
    icon: GraduationCap,
    color: "bg-accent/10 text-accent-foreground",
  },
  {
    label: "Attendance",
    path: "/student/attendance",
    icon: Calendar,
    color: "bg-primary/10 text-primary",
  },
  {
    label: "Course Catalog",
    path: "/student/catalog",
    icon: LayoutDashboard,
    color: "bg-accent/10 text-accent-foreground",
  },
  {
    label: "Fee Summary",
    path: "/student/fees",
    icon: CreditCard,
    color: "bg-primary/10 text-primary",
  },
  {
    label: "Payment History",
    path: "/student/payments",
    icon: Receipt,
    color: "bg-accent/10 text-accent-foreground",
  },
];

function calcOverallAttendance(summary: Array<[bigint, bigint]>): number {
  if (!summary.length) return 0;
  const total = summary.reduce((acc, [, pct]) => acc + Number(pct), 0);
  return Math.round(total / summary.length);
}

function calcFeeDue(
  fees: { status: FeeStatus; amount: bigint; paidAmount: bigint }[],
): number {
  return fees
    .filter((f) => f.status !== "paid")
    .reduce((acc, f) => acc + Number(f.amount) - Number(f.paidAmount), 0);
}

function getRecentGrades(grades: Grade[], limit = 5): Grade[] {
  return [...grades]
    .sort((a, b) => Number(b.timestamp) - Number(a.timestamp))
    .slice(0, limit);
}

function assessmentLabel(t: string) {
  const map: Record<string, string> = {
    final_: "Final",
    assignment: "Assignment",
    quiz: "Quiz",
    test: "Test",
  };
  return map[t] ?? t;
}

export default function StudentDashboard() {
  const { data: profile, isLoading: profileLoading } = useMyStudentProfile();
  const studentId = profile?.id;
  const { data: cgpa, isLoading: cgpaLoading } = useMyCGPA(studentId);
  const { data: summary, isLoading: summaryLoading } =
    useStudentAttendanceSummary(studentId);
  const { data: fees, isLoading: feesLoading } = useMyFees();
  const { data: courses, isLoading: coursesLoading } =
    useStudentCourses(studentId);
  const { data: allCourses } = useAllCourses();
  const { data: grades, isLoading: gradesLoading } = useMyGrades();

  const attendancePct = summary ? calcOverallAttendance(summary) : 0;
  const feeDue = fees ? calcFeeDue(fees) : 0;
  const activeCourses = courses?.length ?? 0;
  const recentGrades = grades ? getRecentGrades(grades) : [];

  // Build upcoming exams (mock from courses until exam API is available)
  const upcomingExams =
    allCourses?.slice(0, 3).map((c, i) => ({
      course: c.name,
      code: c.code,
      date: new Date(Date.now() + (i + 1) * 7 * 86400000).toLocaleDateString(
        "en-IN",
        { day: "numeric", month: "short", year: "numeric" },
      ),
    })) ?? [];

  const kpis = [
    {
      label: "Current CGPA",
      value: cgpaLoading ? null : (cgpa?.toFixed(2) ?? "—"),
      icon: Award,
      desc: "Cumulative Grade Point Average",
      ocid: "dashboard.cgpa_card",
    },
    {
      label: "Attendance",
      value: summaryLoading ? null : `${attendancePct}%`,
      icon: Calendar,
      desc: "Overall across all subjects",
      ocid: "dashboard.attendance_card",
    },
    {
      label: "Fees Due",
      value: feesLoading
        ? null
        : feeDue
          ? `₹${feeDue.toLocaleString("en-IN")}`
          : "Nil",
      icon: CreditCard,
      desc: "Pending fee amount",
      ocid: "dashboard.fees_card",
    },
    {
      label: "Active Courses",
      value: coursesLoading ? null : `${activeCourses}`,
      icon: BookOpen,
      desc: "Current semester courses",
      ocid: "dashboard.courses_card",
    },
  ];

  return (
    <div className="space-y-8" data-ocid="student_dashboard.page">
      {/* Header */}
      <div>
        {profileLoading ? (
          <Skeleton className="h-8 w-64 mb-2" />
        ) : (
          <h1 className="font-display text-2xl font-bold text-foreground">
            Welcome back, {profile?.name?.split(" ")[0] ?? "Student"} 👋
          </h1>
        )}
        <p className="text-muted-foreground text-sm mt-1">
          Semester {profile ? Number(profile.currentSemester) : "—"} ·
          Enrollment: {profile?.enrollmentId ?? "—"}
        </p>
      </div>

      {/* KPI Cards */}
      <div
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        data-ocid="dashboard.kpi_cards"
      >
        {kpis.map((kpi, i) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <Card className="kpi-card" data-ocid={kpi.ocid}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-muted-foreground font-medium">
                    {kpi.label}
                  </span>
                  <div className="p-2 rounded-md bg-primary/10">
                    <kpi.icon className="h-4 w-4 text-primary" />
                  </div>
                </div>
                {kpi.value === null ? (
                  <Skeleton className="h-8 w-20" />
                ) : (
                  <p className="text-3xl font-bold font-display text-foreground">
                    {kpi.value}
                  </p>
                )}
                <p className="text-xs text-muted-foreground mt-1">{kpi.desc}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Quick Links */}
      <section
        className="dashboard-section"
        data-ocid="dashboard.quicklinks_section"
      >
        <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-primary" /> Quick Access
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {quickLinks.map((link, i) => (
            <motion.div
              key={link.path}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 + i * 0.05 }}
            >
              <Link
                to={link.path}
                className="flex flex-col items-center gap-2 p-4 rounded-lg border border-border bg-card hover:bg-muted/50 transition-smooth group"
                data-ocid={`dashboard.quicklink.${i + 1}`}
              >
                <div
                  className={`p-2.5 rounded-lg ${link.color} group-hover:scale-110 transition-smooth`}
                >
                  <link.icon className="h-5 w-5" />
                </div>
                <span className="text-xs font-medium text-foreground text-center leading-tight">
                  {link.label}
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Bottom Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Grades */}
        <Card data-ocid="dashboard.recent_grades_card">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-primary" /> Recent Grades
            </CardTitle>
          </CardHeader>
          <CardContent>
            {gradesLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : recentGrades.length === 0 ? (
              <div
                className="flex flex-col items-center justify-center py-8 text-center"
                data-ocid="dashboard.grades_empty_state"
              >
                <AlertCircle className="h-8 w-8 text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">
                  No grades recorded yet
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {recentGrades.map((g, i) => {
                  const pct = Math.round(
                    (Number(g.marks) / Number(g.maxMarks)) * 100,
                  );
                  return (
                    <div
                      key={g.id.toString()}
                      className="flex items-center justify-between py-2 border-b border-border last:border-0"
                      data-ocid={`dashboard.grade.${i + 1}`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {assessmentLabel(g.assessmentType)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Course #{g.courseId.toString()}
                        </p>
                      </div>
                      <div className="text-right shrink-0 ml-4">
                        <p className="text-sm font-bold text-foreground">
                          {Number(g.marks)}/{Number(g.maxMarks)}
                        </p>
                        <Badge
                          variant={
                            pct >= 75
                              ? "default"
                              : pct >= 50
                                ? "secondary"
                                : "destructive"
                          }
                          className="text-xs"
                        >
                          {pct}%
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Upcoming Exams */}
        <Card data-ocid="dashboard.upcoming_exams_card">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Calendar className="h-4 w-4 text-primary" /> Upcoming Exams
            </CardTitle>
          </CardHeader>
          <CardContent>
            {upcomingExams.length === 0 ? (
              <div
                className="flex flex-col items-center justify-center py-8 text-center"
                data-ocid="dashboard.exams_empty_state"
              >
                <AlertCircle className="h-8 w-8 text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">
                  No upcoming exams
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingExams.map((exam, i) => (
                  <div
                    key={exam.code}
                    className="flex items-start gap-3 p-3 rounded-lg bg-muted/30 border border-border"
                    data-ocid={`dashboard.exam.${i + 1}`}
                  >
                    <div className="shrink-0 flex flex-col items-center justify-center w-10 h-10 rounded-md bg-primary/10 text-primary">
                      <Calendar className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {exam.course}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {exam.code}
                      </p>
                      <p className="text-xs text-primary font-medium mt-0.5">
                        {exam.date}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
