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
import { Plus, Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DayOfWeek } from "../../backend";
import { useBackend } from "../../hooks/useBackend";
import type { ClassroomSchedule } from "../../types";

const DAYS: DayOfWeek[] = [
  DayOfWeek.monday,
  DayOfWeek.tuesday,
  DayOfWeek.wednesday,
  DayOfWeek.thursday,
  DayOfWeek.friday,
  DayOfWeek.saturday,
];

const TIME_SLOTS = [
  { start: "08:00", end: "09:00" },
  { start: "09:00", end: "10:00" },
  { start: "10:00", end: "11:00" },
  { start: "11:00", end: "12:00" },
  { start: "13:00", end: "14:00" },
  { start: "14:00", end: "15:00" },
  { start: "15:00", end: "16:00" },
  { start: "16:00", end: "17:00" },
];

interface SlotForm {
  courseId: string;
  facultyId: string;
  classroomId: string;
  day: DayOfWeek;
  startTime: string;
  endTime: string;
}

export function AdminTimetable() {
  const { actor, isFetching } = useBackend();
  const qc = useQueryClient();

  const [dialog, setDialog] = useState(false);
  const [conflictMsg, setConflictMsg] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ClassroomSchedule | null>(
    null,
  );
  const [form, setForm] = useState<SlotForm>({
    courseId: "",
    facultyId: "",
    classroomId: "",
    day: DayOfWeek.monday,
    startTime: TIME_SLOTS[0].start,
    endTime: TIME_SLOTS[0].end,
  });

  const { data: timetable, isLoading } = useQuery({
    queryKey: ["adminTimetable"],
    queryFn: () => actor!.adminGetTimetable(),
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

  const addSlot = useMutation({
    mutationFn: () =>
      actor!.adminCreateClassroomSchedule(
        BigInt(form.courseId),
        BigInt(form.facultyId),
        form.classroomId,
        form.day,
        { startTime: form.startTime, endTime: form.endTime },
      ),
    onSuccess: (res) => {
      if (res.__kind__ === "conflict") {
        setConflictMsg(res.conflict);
        return;
      }
      qc.invalidateQueries({ queryKey: ["adminTimetable"] });
      setDialog(false);
      setConflictMsg(null);
      toast.success("Slot added");
    },
    onError: () => toast.error("Failed to add slot"),
  });

  const removeSlot = useMutation({
    mutationFn: (id: bigint) => actor!.adminDeleteClassroomSchedule(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["adminTimetable"] });
      setDeleteTarget(null);
      toast.success("Slot removed");
    },
    onError: () => toast.error("Failed to remove slot"),
  });

  const getCourseName = (id: bigint) =>
    courses?.find((c) => c.id === id)?.name ?? "—";
  const getFacultyName = (id: bigint) =>
    faculty?.find((f) => f.id === id)?.name ?? "—";

  const getCellSlots = (day: DayOfWeek, slot: { start: string; end: string }) =>
    (timetable ?? []).filter(
      (s) => s.dayOfWeek === day && s.timeSlot.startTime === slot.start,
    );

  return (
    <div className="space-y-6" data-ocid="admin.timetable.page">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">
            Timetable
          </h1>
          <p className="mt-1 text-muted-foreground">
            Weekly classroom schedule grid.
          </p>
        </div>
        <Button
          onClick={() => {
            setConflictMsg(null);
            setDialog(true);
          }}
          data-ocid="admin.timetable.add_button"
        >
          <Plus className="h-4 w-4 mr-2" /> Add Slot
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Weekly Grid (Mon – Sat)</CardTitle>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          {isLoading ? (
            <div className="p-4 space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : (
            <table className="w-full text-xs border-collapse min-w-[640px]">
              <thead>
                <tr className="bg-muted/40 border-b border-border">
                  <th className="px-3 py-2 text-left font-medium text-muted-foreground w-28">
                    Time
                  </th>
                  {DAYS.map((d) => (
                    <th
                      key={d}
                      className="px-2 py-2 text-center font-medium text-muted-foreground capitalize"
                    >
                      {d}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TIME_SLOTS.map((slot) => (
                  <tr
                    key={slot.start}
                    className="border-b border-border hover:bg-muted/10"
                  >
                    <td className="px-3 py-2 font-medium text-muted-foreground whitespace-nowrap">
                      {slot.start}–{slot.end}
                    </td>
                    {DAYS.map((day) => {
                      const cells = getCellSlots(day, slot);
                      return (
                        <td
                          key={day}
                          className="px-1 py-1 align-top min-h-[3rem]"
                        >
                          {cells.map((s) => (
                            <div
                              key={String(s.id)}
                              className="mb-1 rounded bg-primary/10 border border-primary/20 px-2 py-1 flex items-start justify-between gap-1"
                              data-ocid={`admin.timetable.slot.${day}.${slot.start.replace(":", "")}`}
                            >
                              <div className="min-w-0">
                                <p className="font-semibold truncate">
                                  {getCourseName(s.courseId)}
                                </p>
                                <p className="text-muted-foreground truncate">
                                  {getFacultyName(s.facultyId)}
                                </p>
                                <p className="text-muted-foreground">
                                  {s.classroomId}
                                </p>
                              </div>
                              <button
                                type="button"
                                className="shrink-0 text-destructive hover:opacity-80 mt-0.5"
                                onClick={() => setDeleteTarget(s)}
                                aria-label="Remove slot"
                                data-ocid={`admin.timetable.delete_button.${String(s.id)}`}
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ))}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      {/* Add Slot Dialog */}
      <Dialog
        open={dialog}
        onOpenChange={(o) => {
          if (!o) {
            setDialog(false);
            setConflictMsg(null);
          }
        }}
      >
        <DialogContent data-ocid="admin.timetable_form.dialog">
          <DialogHeader>
            <DialogTitle>Add Timetable Slot</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Course</Label>
              <Select
                value={form.courseId}
                onValueChange={(v) => setForm((f) => ({ ...f, courseId: v }))}
              >
                <SelectTrigger data-ocid="admin.timetable_form.course.select">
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
              <Label>Faculty</Label>
              <Select
                value={form.facultyId}
                onValueChange={(v) => setForm((f) => ({ ...f, facultyId: v }))}
              >
                <SelectTrigger data-ocid="admin.timetable_form.faculty.select">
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
                value={form.classroomId}
                onChange={(e) =>
                  setForm((f) => ({ ...f, classroomId: e.target.value }))
                }
                placeholder="Room 201"
                data-ocid="admin.timetable_form.classroom.input"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Day</Label>
                <Select
                  value={form.day}
                  onValueChange={(v) =>
                    setForm((f) => ({ ...f, day: v as DayOfWeek }))
                  }
                >
                  <SelectTrigger data-ocid="admin.timetable_form.day.select">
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
                <Label>Time Slot</Label>
                <Select
                  value={`${form.startTime}|${form.endTime}`}
                  onValueChange={(v) => {
                    const [s, e] = v.split("|");
                    setForm((f) => ({ ...f, startTime: s, endTime: e }));
                  }}
                >
                  <SelectTrigger data-ocid="admin.timetable_form.timeslot.select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TIME_SLOTS.map((t) => (
                      <SelectItem key={t.start} value={`${t.start}|${t.end}`}>
                        {t.start}–{t.end}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            {conflictMsg && (
              <div
                className="rounded bg-destructive/10 border border-destructive/30 px-3 py-2 text-sm text-destructive"
                data-ocid="admin.timetable_form.error_state"
              >
                Conflict: {conflictMsg}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setDialog(false);
                setConflictMsg(null);
              }}
              data-ocid="admin.timetable_form.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={() => addSlot.mutate()}
              disabled={
                !form.courseId ||
                !form.facultyId ||
                !form.classroomId ||
                addSlot.isPending
              }
              data-ocid="admin.timetable_form.submit_button"
            >
              {addSlot.isPending ? "Adding..." : "Add Slot"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <DialogContent data-ocid="admin.timetable_delete.dialog">
          <DialogHeader>
            <DialogTitle>Remove Slot</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Remove{" "}
            <strong>{getCourseName(deleteTarget?.courseId ?? 0n)}</strong> on{" "}
            <span className="capitalize">{deleteTarget?.dayOfWeek}</span> at{" "}
            {deleteTarget?.timeSlot.startTime}?
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              data-ocid="admin.timetable_delete.cancel_button"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => removeSlot.mutate(deleteTarget!.id)}
              disabled={removeSlot.isPending}
              data-ocid="admin.timetable_delete.confirm_button"
            >
              {removeSlot.isPending ? "Removing..." : "Remove"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
