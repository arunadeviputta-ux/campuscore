import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Search } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import {
  useAllBranches,
  useAllCourses,
  useAllFaculty,
  useMyStudentProfile,
} from "../../hooks/useQueries";
import type { Course } from "../../types";

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

type SemesterGroup = {
  semester: number;
  courses: Course[];
};

export default function StudentCatalog() {
  const { data: profile } = useMyStudentProfile();
  const { data: allCourses, isLoading: coursesLoading } = useAllCourses();
  const { data: branches } = useAllBranches();
  const { data: allFaculty } = useAllFaculty();
  const [selectedSemester, setSelectedSemester] = useState<string>("all");
  const [search, setSearch] = useState("");

  const branchMap = useMemo(() => {
    const m = new Map<string, string>();
    for (const b of branches ?? []) m.set(b.id.toString(), b.name);
    return m;
  }, [branches]);

  const facultyMap = useMemo(() => {
    const m = new Map<string, string>();
    for (const f of allFaculty ?? []) m.set(f.id.toString(), f.name);
    return m;
  }, [allFaculty]);

  const relevantCourses = useMemo(() => {
    if (!allCourses) return [];
    let filtered = allCourses;
    // Show only courses for the student's branch if available
    if (profile?.branchId !== undefined) {
      filtered = filtered.filter((c) => c.branchId === profile.branchId);
    }
    if (selectedSemester !== "all") {
      filtered = filtered.filter(
        (c) => c.semester.toString() === selectedSemester,
      );
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q),
      );
    }
    return filtered;
  }, [allCourses, profile, selectedSemester, search]);

  const semesterGroups = useMemo<SemesterGroup[]>(() => {
    const bySem = new Map<number, Course[]>();
    for (const c of relevantCourses) {
      const s = Number(c.semester);
      if (!bySem.has(s)) bySem.set(s, []);
      bySem.get(s)!.push(c);
    }
    return [...bySem.entries()]
      .sort(([a], [b]) => a - b)
      .map(([semester, courses]) => ({ semester, courses }));
  }, [relevantCourses]);

  const semesters = useMemo(() => {
    if (!allCourses) return [];
    return [...new Set(allCourses.map((c) => Number(c.semester)))].sort(
      (a, b) => a - b,
    );
  }, [allCourses]);

  return (
    <div className="space-y-6" data-ocid="student_catalog.page">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">
          Course Catalog
        </h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          All courses in your branch across semesters
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by course name or code…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            data-ocid="catalog.search_input"
          />
        </div>
        <Select value={selectedSemester} onValueChange={setSelectedSemester}>
          <SelectTrigger className="w-44" data-ocid="catalog.semester_select">
            <SelectValue placeholder="All Semesters" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Semesters</SelectItem>
            {semesters.map((s) => (
              <SelectItem key={s} value={s.toString()}>
                Semester {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {coursesLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-36 rounded-lg" />
          ))}
        </div>
      ) : semesterGroups.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-20 text-center"
          data-ocid="catalog.empty_state"
        >
          <BookOpen className="h-12 w-12 text-muted-foreground mb-3" />
          <h3 className="font-semibold text-foreground">No courses found</h3>
          <p className="text-muted-foreground text-sm mt-1">
            Try adjusting filters or search terms.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {semesterGroups.map((group, gi) => (
            <motion.section
              key={group.semester}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: gi * 0.06 }}
              data-ocid={`catalog.semester.${gi + 1}`}
            >
              <div className="flex items-center gap-3 mb-4">
                <h2 className="font-display text-lg font-semibold text-foreground">
                  Semester {group.semester}
                </h2>
                <Badge variant="secondary">
                  {group.courses.length} courses
                </Badge>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {group.courses.map((course, ci) => (
                  <Card
                    key={course.id.toString()}
                    className="hover:shadow-md transition-smooth"
                    data-ocid={`catalog.course.${gi + 1}.${ci + 1}`}
                  >
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-semibold text-foreground truncate">
                            {course.name}
                          </p>
                          <p className="font-mono text-xs text-muted-foreground">
                            {course.code}
                          </p>
                        </div>
                        <Badge variant="outline" className="shrink-0">
                          {Number(course.credits)} cr
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <p className="text-muted-foreground">Branch</p>
                          <p className="text-foreground font-medium">
                            {branchMap.get(course.branchId.toString()) ??
                              `#${Number(course.branchId)}`}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Schedule</p>
                          <p className="text-foreground font-medium">
                            {capitalize(course.dayOfWeek)}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Faculty</p>
                          <p className="text-foreground font-medium">
                            {facultyMap.get(course.facultyId.toString()) ??
                              `Faculty #${Number(course.facultyId)}`}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Room</p>
                          <p className="text-foreground font-medium truncate">
                            {course.classroom}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </motion.section>
          ))}
        </div>
      )}
    </div>
  );
}
