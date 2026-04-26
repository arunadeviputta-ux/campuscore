import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  Building2,
  ClipboardList,
  DollarSign,
  GraduationCap,
  LayoutGrid,
  TrendingUp,
  Users,
} from "lucide-react";
import { useBackend } from "../../hooks/useBackend";

function KpiCard({
  title,
  value,
  icon: Icon,
  badge,
  isLoading,
}: {
  title: string;
  value: string | number;
  icon: React.ElementType;
  badge?: string;
  isLoading?: boolean;
}) {
  return (
    <div
      className="kpi-card flex items-center gap-4"
      data-ocid={`admin.kpi.${title.toLowerCase().replace(/\s+/g, "_")}`}
    >
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
        <Icon className="h-6 w-6" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm text-muted-foreground truncate">{title}</p>
        {isLoading ? (
          <Skeleton className="h-7 w-20 mt-1" />
        ) : (
          <p className="text-2xl font-bold font-display text-foreground">
            {value}
          </p>
        )}
      </div>
      {badge && (
        <Badge variant="secondary" className="shrink-0 text-xs">
          {badge}
        </Badge>
      )}
    </div>
  );
}

const navCards = [
  {
    label: "Departments",
    path: "/admin/departments",
    icon: Building2,
    desc: "Manage departments & branches",
  },
  {
    label: "Courses",
    path: "/admin/courses",
    icon: BookOpen,
    desc: "Courses, credits & scheduling",
  },
  {
    label: "Timetable",
    path: "/admin/timetable",
    icon: LayoutGrid,
    desc: "Weekly classroom grid",
  },
  {
    label: "Exams",
    path: "/admin/exams",
    icon: ClipboardList,
    desc: "Schedules, invigilators & seats",
  },
  {
    label: "Attendance Reports",
    path: "/admin/attendance-reports",
    icon: TrendingUp,
    desc: "Student-wise analytics",
  },
  {
    label: "Result Analysis",
    path: "/admin/results",
    icon: GraduationCap,
    desc: "Department & semester trends",
  },
];

export function AdminDashboard() {
  const { actor, isFetching } = useBackend();

  const { data: students, isLoading: loadingStudents } = useQuery({
    queryKey: ["adminAllStudents"],
    queryFn: () => actor!.adminGetAllStudents(),
    enabled: !!actor && !isFetching,
  });

  const { data: faculty, isLoading: loadingFaculty } = useQuery({
    queryKey: ["adminAllFaculty"],
    queryFn: () => actor!.adminGetAllFaculty(),
    enabled: !!actor && !isFetching,
  });

  const { data: courses, isLoading: loadingCourses } = useQuery({
    queryKey: ["adminCourses"],
    queryFn: () => actor!.adminGetCourses(),
    enabled: !!actor && !isFetching,
  });

  const { data: fees, isLoading: loadingFees } = useQuery({
    queryKey: ["adminFeeRecords"],
    queryFn: () => actor!.adminGetAllFeeRecords(),
    enabled: !!actor && !isFetching,
  });

  const totalFeesCollected = fees
    ? fees.reduce((sum, r) => sum + Number(r.paidAmount), 0)
    : 0;

  return (
    <div className="space-y-8" data-ocid="admin.dashboard.page">
      {/* Header */}
      <div>
        <h1 className="font-display text-3xl font-bold text-foreground">
          Admin Dashboard
        </h1>
        <p className="mt-1 text-muted-foreground">
          Manage your institution from one place.
        </p>
      </div>

      {/* KPI Cards */}
      <div
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        data-ocid="admin.kpi.section"
      >
        <KpiCard
          title="Total Students"
          value={students?.length ?? 0}
          icon={Users}
          badge="enrolled"
          isLoading={loadingStudents}
        />
        <KpiCard
          title="Total Faculty"
          value={faculty?.length ?? 0}
          icon={GraduationCap}
          badge="active"
          isLoading={loadingFaculty}
        />
        <KpiCard
          title="Active Courses"
          value={courses?.length ?? 0}
          icon={BookOpen}
          badge="running"
          isLoading={loadingCourses}
        />
        <KpiCard
          title="Total Fees Collected"
          value={`₹${totalFeesCollected.toLocaleString()}`}
          icon={DollarSign}
          badge="paid"
          isLoading={loadingFees}
        />
      </div>

      {/* Quick Navigation */}
      <section className="dashboard-section">
        <h2 className="font-display text-lg font-semibold text-foreground">
          Quick Navigation
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {navCards.map((card) => (
            <Link
              key={card.path}
              to={card.path}
              data-ocid={`admin.nav.${card.label.toLowerCase().replace(/\s+/g, "_")}.link`}
            >
              <Card className="group hover:border-primary/50 hover:shadow-md transition-smooth cursor-pointer h-full">
                <CardHeader className="flex flex-row items-center gap-3 pb-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-primary group-hover:bg-primary/20 transition-colors">
                    <card.icon className="h-5 w-5" />
                  </div>
                  <CardTitle className="text-base font-semibold">
                    {card.label}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{card.desc}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Activity */}
      <section className="dashboard-section">
        <h2 className="font-display text-lg font-semibold text-foreground">
          Recent Activity
        </h2>
        <Card>
          <CardContent
            className="py-8 text-center text-muted-foreground text-sm"
            data-ocid="admin.recent_activity.empty_state"
          >
            <ClipboardList className="mx-auto mb-3 h-10 w-10 opacity-30" />
            <p>Activity feed coming soon.</p>
            <p className="text-xs mt-1 opacity-70">
              Recent actions will appear here.
            </p>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
