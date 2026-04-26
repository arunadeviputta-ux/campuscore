import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { GraduationCap } from "lucide-react";
import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useBackend } from "../../hooks/useBackend";

interface DeptStat {
  dept: string;
  avgMarks: number;
  passRate: number;
  total: number;
}

interface SemTrend {
  semester: string;
  avgMarks: number;
}

export function AdminResults() {
  const { actor, isFetching } = useBackend();
  const [filterSem, setFilterSem] = useState<string>("all");

  const { data: grades, isLoading: loadingGrades } = useQuery({
    queryKey: ["adminResultAnalysis"],
    queryFn: () => actor!.adminGetResultAnalysis(),
    enabled: !!actor && !isFetching,
  });

  const { data: courses } = useQuery({
    queryKey: ["adminCourses"],
    queryFn: () => actor!.adminGetCourses(),
    enabled: !!actor && !isFetching,
  });

  const { data: departments } = useQuery({
    queryKey: ["adminDepartments"],
    queryFn: () => actor!.adminGetDepartments(),
    enabled: !!actor && !isFetching,
  });

  const { data: branches } = useQuery({
    queryKey: ["adminBranches"],
    queryFn: () => actor!.adminGetBranches(),
    enabled: !!actor && !isFetching,
  });

  const semesters = Array.from(
    new Set((courses ?? []).map((c) => String(c.semester))),
  ).sort((a, b) => Number(a) - Number(b));

  const filteredGrades = (grades ?? []).filter((g) => {
    if (filterSem === "all") return true;
    const course = (courses ?? []).find((c) => c.id === g.courseId);
    return course && String(course.semester) === filterSem;
  });

  // Compute dept stats
  const deptStats: DeptStat[] = (departments ?? [])
    .map((dept) => {
      const deptBranches = (branches ?? []).filter(
        (b) => b.departmentId === dept.id,
      );
      const deptCourses = (courses ?? []).filter((c) =>
        deptBranches.some((b) => b.id === c.branchId),
      );
      const courseIds = new Set(deptCourses.map((c) => c.id));
      const deptGrades = filteredGrades.filter((g) =>
        courseIds.has(g.courseId),
      );
      if (!deptGrades.length)
        return { dept: dept.name, avgMarks: 0, passRate: 0, total: 0 };
      const totalMarks = deptGrades.reduce((s, g) => s + Number(g.marks), 0);
      const passed = deptGrades.filter(
        (g) => Number(g.marks) >= Number(g.maxMarks) * 0.4,
      ).length;
      return {
        dept: dept.name,
        avgMarks: Math.round(totalMarks / deptGrades.length),
        passRate: Math.round((passed / deptGrades.length) * 100),
        total: deptGrades.length,
      };
    })
    .filter((d) => d.total > 0);

  // Semester trend
  const semTrend: SemTrend[] = semesters.map((sem) => {
    const semCourses = (courses ?? []).filter(
      (c) => String(c.semester) === sem,
    );
    const semCourseIds = new Set(semCourses.map((c) => c.id));
    const semGrades = (grades ?? []).filter((g) =>
      semCourseIds.has(g.courseId),
    );
    const avg = semGrades.length
      ? Math.round(
          semGrades.reduce((s, g) => s + Number(g.marks), 0) / semGrades.length,
        )
      : 0;
    return { semester: `Sem ${sem}`, avgMarks: avg };
  });

  const isLoading = loadingGrades;

  return (
    <div className="space-y-6" data-ocid="admin.results.page">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">
            Result Analysis
          </h1>
          <p className="mt-1 text-muted-foreground">
            Department-wise performance and semester trends.
          </p>
        </div>
        <Select value={filterSem} onValueChange={setFilterSem}>
          <SelectTrigger
            className="w-40"
            data-ocid="admin.results.sem_filter.select"
          >
            <SelectValue placeholder="All Semesters" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Semesters</SelectItem>
            {semesters.map((s) => (
              <SelectItem key={s} value={s}>
                Semester {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Summary Table */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Department-Wise Summary</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4 space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : !deptStats.length ? (
            <div
              className="p-10 text-center text-muted-foreground text-sm"
              data-ocid="admin.results.empty_state"
            >
              <GraduationCap className="mx-auto mb-3 h-10 w-10 opacity-30" />
              No result data available.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">
                      Department
                    </th>
                    <th className="px-4 py-2.5 text-right font-medium text-muted-foreground">
                      Total Records
                    </th>
                    <th className="px-4 py-2.5 text-right font-medium text-muted-foreground">
                      Avg Marks
                    </th>
                    <th className="px-4 py-2.5 text-right font-medium text-muted-foreground">
                      Pass Rate
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {deptStats.map((d, idx) => (
                    <tr
                      key={d.dept}
                      className="data-table-row"
                      data-ocid={`admin.results.item.${idx + 1}`}
                    >
                      <td className="px-4 py-2.5 font-medium">{d.dept}</td>
                      <td className="px-4 py-2.5 text-right">{d.total}</td>
                      <td className="px-4 py-2.5 text-right">{d.avgMarks}</td>
                      <td
                        className={`px-4 py-2.5 text-right font-bold ${d.passRate >= 80 ? "text-emerald-600 dark:text-emerald-400" : d.passRate >= 60 ? "text-yellow-600 dark:text-yellow-400" : "text-destructive"}`}
                      >
                        {d.passRate}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Bar Chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Department Performance</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-56 w-full" />
            ) : !deptStats.length ? (
              <div className="h-56 flex items-center justify-center text-muted-foreground text-sm">
                No data
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart
                  data={deptStats}
                  margin={{ top: 5, right: 10, left: -10, bottom: 40 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    className="stroke-border"
                  />
                  <XAxis
                    dataKey="dept"
                    tick={{ fontSize: 11 }}
                    angle={-30}
                    textAnchor="end"
                  />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ fontSize: 12, borderRadius: "6px" }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar
                    dataKey="avgMarks"
                    name="Avg Marks"
                    fill="oklch(var(--primary))"
                    radius={[3, 3, 0, 0]}
                  />
                  <Bar
                    dataKey="passRate"
                    name="Pass Rate %"
                    fill="oklch(var(--accent))"
                    radius={[3, 3, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Line Chart */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Semester Trend</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-56 w-full" />
            ) : !semTrend.length ? (
              <div className="h-56 flex items-center justify-center text-muted-foreground text-sm">
                No data
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <LineChart
                  data={semTrend}
                  margin={{ top: 5, right: 10, left: -10, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    className="stroke-border"
                  />
                  <XAxis dataKey="semester" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ fontSize: 12, borderRadius: "6px" }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line
                    type="monotone"
                    dataKey="avgMarks"
                    name="Avg Marks"
                    stroke="oklch(var(--primary))"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
