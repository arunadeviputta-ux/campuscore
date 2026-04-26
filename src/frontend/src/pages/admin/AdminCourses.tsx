import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DayOfWeek } from "../../backend";
import { useBackend } from "../../hooks/useBackend";
import type { Course } from "../../types";

interface CourseForm {
  name: string;
  code: string;
  credits: string;
  branchId: string;
  semester: string;
  facultyId: string;
  classroom: string;
  startTime: string;
  endTime: string;
  dayOfWeek: DayOfWeek;
}

const emptyCourseForm: CourseForm = {
  name: "",
  code: "",
  credits: "3",
  branchId: "",
  semester: "1",
  facultyId: "",
  classroom: "",
  startTime: "09:00",
  endTime: "10:00",
  dayOfWeek: DayOfWeek.monday,
};

const DAYS = Object.values(DayOfWeek);

export function AdminCourses() {
  const { actor, isFetching } = useBackend();
  const qc = useQueryClient();

  const [dialog, setDialog] = useState<"add" | "edit" | "delete" | null>(null);
  const [editing, setEditing] = useState<Course | null>(null);
  const [form, setForm] = useState<CourseForm>(emptyCourseForm);
  const [filterDept, setFilterDept] = useState<string>("all");
  const [filterSem, setFilterSem] = useState<string>("all");

  const { data: courses, isLoading: loadingCourses } = useQuery({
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

  const { data: faculty } = useQuery({
    queryKey: ["adminAllFaculty"],
    queryFn: () => actor!.adminGetAllFaculty(),
    enabled: !!actor && !isFetching,
  });

  const filtered = (courses ?? []).filter((c) => {
    if (filterSem !== "all" && String(c.semester) !== filterSem) return false;
    if (filterDept !== "all") {
      const branch = (branches ?? []).find((b) => b.id === c.branchId);
      if (!branch || String(branch.departmentId) !== filterDept) return false;
    }
    return true;
  });

  const getFacultyName = (id: bigint) =>
    faculty?.find((f) => f.id === id)?.name ?? String(id);
  const getBranchName = (id: bigint) =>
    branches?.find((b) => b.id === id)?.name ?? String(id);
  const getDeptName = (branchId: bigint) => {
    const b = branches?.find((x) => x.id === branchId);
    return b
      ? (departments?.find((d) => d.id === b.departmentId)?.name ?? "—")
      : "—";
  };

  const createCourse = useMutation({
    mutationFn: () =>
      actor!.adminCreateCourse(
        form.name,
        form.code,
        BigInt(form.credits),
        BigInt(form.branchId),
        BigInt(form.semester),
        BigInt(form.facultyId),
        form.classroom,
        { startTime: form.startTime, endTime: form.endTime },
        form.dayOfWeek,
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["adminCourses"] });
      setDialog(null);
      toast.success("Course created");
    },
    onError: () => toast.error("Failed to create course"),
  });

  const updateCourse = useMutation({
    mutationFn: () =>
      actor!.adminUpdateCourse(editing!.id, {
        ...editing!,
        name: form.name,
        code: form.code,
        credits: BigInt(form.credits),
        branchId: BigInt(form.branchId),
        semester: BigInt(form.semester),
        facultyId: BigInt(form.facultyId),
        classroom: form.classroom,
        timeSlot: { startTime: form.startTime, endTime: form.endTime },
        dayOfWeek: form.dayOfWeek,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["adminCourses"] });
      setDialog(null);
      toast.success("Course updated");
    },
    onError: () => toast.error("Failed to update course"),
  });

  const deleteCourse = useMutation({
    mutationFn: () => actor!.adminDeleteCourse(editing!.id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["adminCourses"] });
      setDialog(null);
      toast.success("Course deleted");
    },
    onError: () => toast.error("Failed to delete course"),
  });

  function openAdd() {
    setForm(emptyCourseForm);
    setEditing(null);
    setDialog("add");
  }
  function openEdit(c: Course) {
    setEditing(c);
    setForm({
      name: c.name,
      code: c.code,
      credits: String(c.credits),
      branchId: String(c.branchId),
      semester: String(c.semester),
      facultyId: String(c.facultyId),
      classroom: c.classroom,
      startTime: c.timeSlot.startTime,
      endTime: c.timeSlot.endTime,
      dayOfWeek: c.dayOfWeek,
    });
    setDialog("edit");
  }
  function openDelete(c: Course) {
    setEditing(c);
    setDialog("delete");
  }

  const semesters = Array.from(
    new Set((courses ?? []).map((c) => String(c.semester))),
  ).sort();

  return (
    <div className="space-y-6" data-ocid="admin.courses.page">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">
            Courses
          </h1>
          <p className="mt-1 text-muted-foreground">
            Manage all courses, credits, and schedules.
          </p>
        </div>
        <Button onClick={openAdd} data-ocid="admin.courses.add_button">
          <Plus className="h-4 w-4 mr-2" /> Add Course
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <Select value={filterDept} onValueChange={setFilterDept}>
          <SelectTrigger
            className="w-48"
            data-ocid="admin.courses.dept_filter.select"
          >
            <SelectValue placeholder="All Departments" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            {(departments ?? []).map((d) => (
              <SelectItem key={String(d.id)} value={String(d.id)}>
                {d.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterSem} onValueChange={setFilterSem}>
          <SelectTrigger
            className="w-36"
            data-ocid="admin.courses.sem_filter.select"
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

      {/* Table */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">
            All Courses ({filtered.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loadingCourses ? (
            <div className="p-4 space-y-2">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : !filtered.length ? (
            <div
              className="p-10 text-center text-muted-foreground text-sm"
              data-ocid="admin.courses.empty_state"
            >
              No courses found. Add one or adjust filters.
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
                      Code
                    </th>
                    <th className="px-4 py-2.5 text-right font-medium text-muted-foreground">
                      Credits
                    </th>
                    <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">
                      Dept / Branch
                    </th>
                    <th className="px-4 py-2.5 text-right font-medium text-muted-foreground">
                      Sem
                    </th>
                    <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">
                      Faculty
                    </th>
                    <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">
                      Room
                    </th>
                    <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">
                      Day / Time
                    </th>
                    <th className="px-4 py-2.5 text-center font-medium text-muted-foreground">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((c, idx) => (
                    <tr
                      key={String(c.id)}
                      className="data-table-row"
                      data-ocid={`admin.courses.item.${idx + 1}`}
                    >
                      <td className="px-4 py-2.5 font-medium max-w-[180px] truncate">
                        {c.name}
                      </td>
                      <td className="px-4 py-2.5">
                        <Badge variant="outline">{c.code}</Badge>
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        {String(c.credits)}
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground">
                        {getDeptName(c.branchId)} / {getBranchName(c.branchId)}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        {String(c.semester)}
                      </td>
                      <td className="px-4 py-2.5 max-w-[120px] truncate">
                        {getFacultyName(c.facultyId)}
                      </td>
                      <td className="px-4 py-2.5">{c.classroom}</td>
                      <td className="px-4 py-2.5 capitalize">
                        {c.dayOfWeek} {c.timeSlot.startTime}–
                        {c.timeSlot.endTime}
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex justify-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => openEdit(c)}
                            data-ocid={`admin.courses.edit_button.${idx + 1}`}
                          >
                            <Edit className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-destructive hover:text-destructive"
                            onClick={() => openDelete(c)}
                            data-ocid={`admin.courses.delete_button.${idx + 1}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog
        open={dialog === "add" || dialog === "edit"}
        onOpenChange={(o) => !o && setDialog(null)}
      >
        <DialogContent
          className="max-w-lg max-h-[90vh] overflow-y-auto"
          data-ocid="admin.course_form.dialog"
        >
          <DialogHeader>
            <DialogTitle>
              {dialog === "edit" ? "Edit Course" : "Add Course"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-2">
            <div className="col-span-2 space-y-1.5">
              <Label>Course Name</Label>
              <Input
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="Data Structures"
                data-ocid="admin.course_form.name.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Code</Label>
              <Input
                value={form.code}
                onChange={(e) =>
                  setForm((f) => ({ ...f, code: e.target.value }))
                }
                placeholder="CS301"
                data-ocid="admin.course_form.code.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Credits</Label>
              <Input
                type="number"
                min={1}
                max={10}
                value={form.credits}
                onChange={(e) =>
                  setForm((f) => ({ ...f, credits: e.target.value }))
                }
                data-ocid="admin.course_form.credits.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Branch</Label>
              <Select
                value={form.branchId}
                onValueChange={(v) => setForm((f) => ({ ...f, branchId: v }))}
              >
                <SelectTrigger data-ocid="admin.course_form.branch.select">
                  <SelectValue placeholder="Select branch" />
                </SelectTrigger>
                <SelectContent>
                  {(branches ?? []).map((b) => (
                    <SelectItem key={String(b.id)} value={String(b.id)}>
                      {b.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Semester</Label>
              <Input
                type="number"
                min={1}
                max={12}
                value={form.semester}
                onChange={(e) =>
                  setForm((f) => ({ ...f, semester: e.target.value }))
                }
                data-ocid="admin.course_form.semester.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Faculty</Label>
              <Select
                value={form.facultyId}
                onValueChange={(v) => setForm((f) => ({ ...f, facultyId: v }))}
              >
                <SelectTrigger data-ocid="admin.course_form.faculty.select">
                  <SelectValue placeholder="Select faculty" />
                </SelectTrigger>
                <SelectContent>
                  {(faculty ?? []).map((f) => (
                    <SelectItem key={String(f.id)} value={String(f.id)}>
                      {f.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Classroom</Label>
              <Input
                value={form.classroom}
                onChange={(e) =>
                  setForm((f) => ({ ...f, classroom: e.target.value }))
                }
                placeholder="Room 101"
                data-ocid="admin.course_form.classroom.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Day of Week</Label>
              <Select
                value={form.dayOfWeek}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, dayOfWeek: v as DayOfWeek }))
                }
              >
                <SelectTrigger data-ocid="admin.course_form.day.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DAYS.map((d) => (
                    <SelectItem key={d} value={d} className="capitalize">
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Start Time</Label>
              <Input
                type="time"
                value={form.startTime}
                onChange={(e) =>
                  setForm((f) => ({ ...f, startTime: e.target.value }))
                }
                data-ocid="admin.course_form.start_time.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label>End Time</Label>
              <Input
                type="time"
                value={form.endTime}
                onChange={(e) =>
                  setForm((f) => ({ ...f, endTime: e.target.value }))
                }
                data-ocid="admin.course_form.end_time.input"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialog(null)}
              data-ocid="admin.course_form.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={() =>
                dialog === "edit"
                  ? updateCourse.mutate()
                  : createCourse.mutate()
              }
              disabled={
                !form.name ||
                !form.branchId ||
                createCourse.isPending ||
                updateCourse.isPending
              }
              data-ocid="admin.course_form.submit_button"
            >
              {createCourse.isPending || updateCourse.isPending
                ? "Saving..."
                : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog
        open={dialog === "delete"}
        onOpenChange={(o) => !o && setDialog(null)}
      >
        <DialogContent data-ocid="admin.course_delete.dialog">
          <DialogHeader>
            <DialogTitle>Delete Course</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Delete <strong>{editing?.name}</strong>? This cannot be undone.
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialog(null)}
              data-ocid="admin.course_delete.cancel_button"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteCourse.mutate()}
              disabled={deleteCourse.isPending}
              data-ocid="admin.course_delete.confirm_button"
            >
              {deleteCourse.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
