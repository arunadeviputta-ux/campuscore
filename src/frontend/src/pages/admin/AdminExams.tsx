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
import { CalendarDays, Edit, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useBackend } from "../../hooks/useBackend";
import type { ExamSchedule } from "../../types";

interface ExamForm {
  examName: string;
  courseId: string;
  date: string;
  startTime: string;
  endTime: string;
  invigilatorId: string;
  seatingPlan: string;
}

const emptyForm: ExamForm = {
  examName: "",
  courseId: "",
  date: "",
  startTime: "09:00",
  endTime: "12:00",
  invigilatorId: "",
  seatingPlan: "",
};

function dateToTimestamp(dateStr: string): bigint {
  return dateStr ? BigInt(new Date(dateStr).getTime() * 1_000_000) : 0n;
}

function timestampToDate(ts: bigint): string {
  if (!ts) return "";
  return new Date(Number(ts) / 1_000_000).toISOString().split("T")[0];
}

export function AdminExams() {
  const { actor, isFetching } = useBackend();
  const qc = useQueryClient();

  const [dialog, setDialog] = useState<"add" | "edit" | "delete" | null>(null);
  const [editing, setEditing] = useState<ExamSchedule | null>(null);
  const [form, setForm] = useState<ExamForm>(emptyForm);

  const { data: exams, isLoading } = useQuery({
    queryKey: ["adminExams"],
    queryFn: () => actor!.adminGetExamSchedules(),
    enabled: !!actor && !isFetching,
  });

  const { data: courses } = useQuery({
    queryKey: ["adminCourses"],
    queryFn: () => actor!.adminGetCourses(),
    enabled: !!actor && !isFetching,
  });

  const { data: faculty } = useQuery({
    queryKey: ["adminAllFaculty"],
    queryFn: () => actor!.adminGetAllFaculty(),
    enabled: !!actor && !isFetching,
  });

  const getCourseName = (id: bigint) =>
    courses?.find((c) => c.id === id)?.name ?? String(id);
  const getFacultyName = (id: bigint) =>
    faculty?.find((f) => f.id === id)?.name ?? String(id);

  const isMarkEntryOpen = (exam: ExamSchedule): boolean => {
    const examDate = Number(exam.date) / 1_000_000;
    const now = Date.now();
    const dayAfter = examDate + 7 * 24 * 60 * 60 * 1000;
    return now >= examDate && now <= dayAfter;
  };

  const createExam = useMutation({
    mutationFn: () =>
      actor!.adminCreateExamSchedule(
        form.examName,
        BigInt(form.courseId),
        dateToTimestamp(form.date),
        form.startTime,
        form.endTime,
        BigInt(form.invigilatorId),
        form.seatingPlan,
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["adminExams"] });
      setDialog(null);
      toast.success("Exam scheduled");
    },
    onError: () => toast.error("Failed to schedule exam"),
  });

  const updateExam = useMutation({
    mutationFn: () =>
      actor!.adminUpdateExamSchedule(editing!.id, {
        ...editing!,
        examName: form.examName,
        courseId: BigInt(form.courseId),
        date: dateToTimestamp(form.date),
        startTime: form.startTime,
        endTime: form.endTime,
        invigilatorId: BigInt(form.invigilatorId),
        seatingPlan: form.seatingPlan,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["adminExams"] });
      setDialog(null);
      toast.success("Exam updated");
    },
    onError: () => toast.error("Failed to update exam"),
  });

  const deleteExam = useMutation({
    mutationFn: () => actor!.adminDeleteExamSchedule(editing!.id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["adminExams"] });
      setDialog(null);
      toast.success("Exam deleted");
    },
    onError: () => toast.error("Failed to delete exam"),
  });

  function openAdd() {
    setForm(emptyForm);
    setEditing(null);
    setDialog("add");
  }
  function openEdit(e: ExamSchedule) {
    setEditing(e);
    setForm({
      examName: e.examName,
      courseId: String(e.courseId),
      date: timestampToDate(e.date),
      startTime: e.startTime,
      endTime: e.endTime,
      invigilatorId: String(e.invigilatorId),
      seatingPlan: e.seatingPlan,
    });
    setDialog("edit");
  }
  function openDelete(e: ExamSchedule) {
    setEditing(e);
    setDialog("delete");
  }

  return (
    <div className="space-y-6" data-ocid="admin.exams.page">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">
            Exam Schedules
          </h1>
          <p className="mt-1 text-muted-foreground">
            Manage examinations, invigilators, and seating plans.
          </p>
        </div>
        <Button onClick={openAdd} data-ocid="admin.exams.add_button">
          <Plus className="h-4 w-4 mr-2" /> Schedule Exam
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">
            All Exams ({exams?.length ?? 0})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4 space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : !exams?.length ? (
            <div
              className="p-10 text-center text-muted-foreground text-sm"
              data-ocid="admin.exams.empty_state"
            >
              <CalendarDays className="mx-auto mb-3 h-10 w-10 opacity-30" />
              No exams scheduled yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">
                      Exam Name
                    </th>
                    <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">
                      Course
                    </th>
                    <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">
                      Date
                    </th>
                    <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">
                      Time
                    </th>
                    <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">
                      Invigilator
                    </th>
                    <th className="px-4 py-2.5 text-left font-medium text-muted-foreground">
                      Seating
                    </th>
                    <th className="px-4 py-2.5 text-center font-medium text-muted-foreground">
                      Mark Entry
                    </th>
                    <th className="px-4 py-2.5 text-center font-medium text-muted-foreground">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {exams.map((e, idx) => (
                    <tr
                      key={String(e.id)}
                      className="data-table-row"
                      data-ocid={`admin.exams.item.${idx + 1}`}
                    >
                      <td className="px-4 py-2.5 font-medium">{e.examName}</td>
                      <td className="px-4 py-2.5 text-muted-foreground max-w-[140px] truncate">
                        {getCourseName(e.courseId)}
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        {timestampToDate(e.date)}
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        {e.startTime} – {e.endTime}
                      </td>
                      <td className="px-4 py-2.5 max-w-[120px] truncate">
                        {getFacultyName(e.invigilatorId)}
                      </td>
                      <td className="px-4 py-2.5 max-w-[120px] truncate text-muted-foreground">
                        {e.seatingPlan || "—"}
                      </td>
                      <td className="px-4 py-2.5 text-center">
                        <Badge
                          variant={isMarkEntryOpen(e) ? "default" : "secondary"}
                          className="text-xs"
                        >
                          {isMarkEntryOpen(e) ? "Open" : "Closed"}
                        </Badge>
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex justify-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => openEdit(e)}
                            data-ocid={`admin.exams.edit_button.${idx + 1}`}
                          >
                            <Edit className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-destructive hover:text-destructive"
                            onClick={() => openDelete(e)}
                            data-ocid={`admin.exams.delete_button.${idx + 1}`}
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
        <DialogContent className="max-w-lg" data-ocid="admin.exam_form.dialog">
          <DialogHeader>
            <DialogTitle>
              {dialog === "edit" ? "Edit Exam" : "Schedule Exam"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Exam Name</Label>
              <Input
                value={form.examName}
                onChange={(e) =>
                  setForm((f) => ({ ...f, examName: e.target.value }))
                }
                placeholder="Midterm Exam"
                data-ocid="admin.exam_form.name.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Course</Label>
              <Select
                value={form.courseId}
                onValueChange={(v) => setForm((f) => ({ ...f, courseId: v }))}
              >
                <SelectTrigger data-ocid="admin.exam_form.course.select">
                  <SelectValue placeholder="Select course" />
                </SelectTrigger>
                <SelectContent>
                  {(courses ?? []).map((c) => (
                    <SelectItem key={String(c.id)} value={String(c.id)}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Date</Label>
              <Input
                type="date"
                value={form.date}
                onChange={(e) =>
                  setForm((f) => ({ ...f, date: e.target.value }))
                }
                data-ocid="admin.exam_form.date.input"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Start Time</Label>
                <Input
                  type="time"
                  value={form.startTime}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, startTime: e.target.value }))
                  }
                  data-ocid="admin.exam_form.start_time.input"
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
                  data-ocid="admin.exam_form.end_time.input"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Invigilator</Label>
              <Select
                value={form.invigilatorId}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, invigilatorId: v }))
                }
              >
                <SelectTrigger data-ocid="admin.exam_form.invigilator.select">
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
              <Label>Seating Plan</Label>
              <Input
                value={form.seatingPlan}
                onChange={(e) =>
                  setForm((f) => ({ ...f, seatingPlan: e.target.value }))
                }
                placeholder="Hall A, Rows 1–10"
                data-ocid="admin.exam_form.seating.input"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialog(null)}
              data-ocid="admin.exam_form.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={() =>
                dialog === "edit" ? updateExam.mutate() : createExam.mutate()
              }
              disabled={
                !form.examName ||
                !form.courseId ||
                !form.date ||
                createExam.isPending ||
                updateExam.isPending
              }
              data-ocid="admin.exam_form.submit_button"
            >
              {createExam.isPending || updateExam.isPending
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
        <DialogContent data-ocid="admin.exam_delete.dialog">
          <DialogHeader>
            <DialogTitle>Delete Exam</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Delete <strong>{editing?.examName}</strong>? This cannot be undone.
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialog(null)}
              data-ocid="admin.exam_delete.cancel_button"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteExam.mutate()}
              disabled={deleteExam.isPending}
              data-ocid="admin.exam_delete.confirm_button"
            >
              {deleteExam.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
