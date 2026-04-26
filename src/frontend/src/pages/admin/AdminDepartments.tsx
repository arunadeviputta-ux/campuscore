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
import { Skeleton } from "@/components/ui/skeleton";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useBackend } from "../../hooks/useBackend";
import type { Branch, Department } from "../../types";

type DeptForm = { name: string; code: string; head: string };
type BranchForm = { name: string; code: string; totalSemesters: string };

const emptyDept: DeptForm = { name: "", code: "", head: "" };
const emptyBranch: BranchForm = { name: "", code: "", totalSemesters: "8" };

export function AdminDepartments() {
  const { actor, isFetching } = useBackend();
  const qc = useQueryClient();

  const [selectedDept, setSelectedDept] = useState<Department | null>(null);
  const [deptDialog, setDeptDialog] = useState<
    "add" | "edit" | "delete" | null
  >(null);
  const [branchDialog, setBranchDialog] = useState<
    "add" | "edit" | "delete" | null
  >(null);
  const [editingDept, setEditingDept] = useState<Department | null>(null);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const [deptForm, setDeptForm] = useState<DeptForm>(emptyDept);
  const [branchForm, setBranchForm] = useState<BranchForm>(emptyBranch);

  const { data: departments, isLoading: loadingDepts } = useQuery({
    queryKey: ["adminDepartments"],
    queryFn: () => actor!.adminGetDepartments(),
    enabled: !!actor && !isFetching,
  });

  const { data: branches, isLoading: loadingBranches } = useQuery({
    queryKey: ["adminBranches"],
    queryFn: () => actor!.adminGetBranches(),
    enabled: !!actor && !isFetching,
  });

  const filteredBranches = selectedDept
    ? (branches ?? []).filter((b) => b.departmentId === selectedDept.id)
    : [];

  const createDept = useMutation({
    mutationFn: () =>
      actor!.adminCreateDepartment(deptForm.name, deptForm.code, deptForm.head),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["adminDepartments"] });
      setDeptDialog(null);
      toast.success("Department created");
    },
    onError: () => toast.error("Failed to create department"),
  });

  const updateDept = useMutation({
    mutationFn: () =>
      actor!.adminUpdateDepartment(editingDept!.id, {
        ...editingDept!,
        name: deptForm.name,
        code: deptForm.code,
        headOfDepartment: deptForm.head,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["adminDepartments"] });
      setDeptDialog(null);
      toast.success("Department updated");
    },
    onError: () => toast.error("Failed to update department"),
  });

  const deleteDept = useMutation({
    mutationFn: () => actor!.adminDeleteDepartment(editingDept!.id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["adminDepartments"] });
      setDeptDialog(null);
      if (selectedDept?.id === editingDept?.id) setSelectedDept(null);
      toast.success("Department deleted");
    },
    onError: () => toast.error("Failed to delete department"),
  });

  const createBranch = useMutation({
    mutationFn: () =>
      actor!.adminCreateBranch(
        branchForm.name,
        branchForm.code,
        selectedDept!.id,
        BigInt(branchForm.totalSemesters),
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["adminBranches"] });
      setBranchDialog(null);
      toast.success("Branch created");
    },
    onError: () => toast.error("Failed to create branch"),
  });

  const updateBranch = useMutation({
    mutationFn: () =>
      actor!.adminUpdateBranch(editingBranch!.id, {
        ...editingBranch!,
        name: branchForm.name,
        code: branchForm.code,
        totalSemesters: BigInt(branchForm.totalSemesters),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["adminBranches"] });
      setBranchDialog(null);
      toast.success("Branch updated");
    },
    onError: () => toast.error("Failed to update branch"),
  });

  const deleteBranch = useMutation({
    mutationFn: () => actor!.adminDeleteBranch(editingBranch!.id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["adminBranches"] });
      setBranchDialog(null);
      toast.success("Branch deleted");
    },
    onError: () => toast.error("Failed to delete branch"),
  });

  function openAddDept() {
    setDeptForm(emptyDept);
    setEditingDept(null);
    setDeptDialog("add");
  }
  function openEditDept(d: Department) {
    setEditingDept(d);
    setDeptForm({ name: d.name, code: d.code, head: d.headOfDepartment });
    setDeptDialog("edit");
  }
  function openDeleteDept(d: Department) {
    setEditingDept(d);
    setDeptDialog("delete");
  }
  function openAddBranch() {
    setBranchForm(emptyBranch);
    setEditingBranch(null);
    setBranchDialog("add");
  }
  function openEditBranch(b: Branch) {
    setEditingBranch(b);
    setBranchForm({
      name: b.name,
      code: b.code,
      totalSemesters: String(b.totalSemesters),
    });
    setBranchDialog("edit");
  }
  function openDeleteBranch(b: Branch) {
    setEditingBranch(b);
    setBranchDialog("delete");
  }

  return (
    <div className="space-y-6" data-ocid="admin.departments.page">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">
            Departments & Branches
          </h1>
          <p className="mt-1 text-muted-foreground">
            Manage academic departments and their branches.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Departments */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">Departments</CardTitle>
            <Button
              size="sm"
              onClick={openAddDept}
              data-ocid="admin.departments.add_button"
            >
              <Plus className="h-4 w-4 mr-1" /> Add
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            {loadingDepts ? (
              <div className="p-4 space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-14 w-full" />
                ))}
              </div>
            ) : !departments?.length ? (
              <div
                className="p-8 text-center text-muted-foreground text-sm"
                data-ocid="admin.departments.empty_state"
              >
                No departments yet. Add one to get started.
              </div>
            ) : (
              <div className="divide-y divide-border">
                {departments.map((d, idx) => (
                  <div
                    key={String(d.id)}
                    className={`flex items-center gap-3 px-4 py-1 transition-colors hover:bg-muted/40 ${selectedDept?.id === d.id ? "bg-primary/5 border-l-2 border-primary" : ""}`}
                  >
                    <button
                      type="button"
                      className="min-w-0 flex-1 text-left py-2"
                      onClick={() => setSelectedDept(d)}
                      data-ocid={`admin.departments.item.${idx + 1}`}
                    >
                      <p className="font-medium text-sm truncate">{d.name}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        Code: {d.code} · Head: {d.headOfDepartment}
                      </p>
                    </button>
                    <div className="flex gap-1 shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => openEditDept(d)}
                        data-ocid={`admin.departments.edit_button.${idx + 1}`}
                      >
                        <Edit className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:text-destructive"
                        onClick={() => openDeleteDept(d)}
                        data-ocid={`admin.departments.delete_button.${idx + 1}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Branches */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base">Branches</CardTitle>
              {selectedDept && (
                <p className="text-xs text-muted-foreground mt-0.5">
                  {selectedDept.name}
                </p>
              )}
            </div>
            <Button
              size="sm"
              disabled={!selectedDept}
              onClick={openAddBranch}
              data-ocid="admin.branches.add_button"
            >
              <Plus className="h-4 w-4 mr-1" /> Add
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            {!selectedDept ? (
              <div
                className="p-8 text-center text-muted-foreground text-sm"
                data-ocid="admin.branches.empty_state"
              >
                Select a department to view its branches.
              </div>
            ) : loadingBranches ? (
              <div className="p-4 space-y-3">
                {[1, 2].map((i) => (
                  <Skeleton key={i} className="h-14 w-full" />
                ))}
              </div>
            ) : !filteredBranches.length ? (
              <div className="p-8 text-center text-muted-foreground text-sm">
                No branches for this department.
              </div>
            ) : (
              <div className="divide-y divide-border">
                {filteredBranches.map((b, idx) => (
                  <div
                    key={String(b.id)}
                    className="flex items-center gap-3 px-4 py-3 data-table-row"
                    data-ocid={`admin.branches.item.${idx + 1}`}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-sm truncate">{b.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Code: {b.code} · {String(b.totalSemesters)} semesters
                      </p>
                    </div>
                    <Badge variant="outline" className="shrink-0 text-xs">
                      {String(b.totalSemesters)} sem
                    </Badge>
                    <div className="flex gap-1 shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => openEditBranch(b)}
                        data-ocid={`admin.branches.edit_button.${idx + 1}`}
                      >
                        <Edit className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:text-destructive"
                        onClick={() => openDeleteBranch(b)}
                        data-ocid={`admin.branches.delete_button.${idx + 1}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Dept Add/Edit Dialog */}
      <Dialog
        open={deptDialog === "add" || deptDialog === "edit"}
        onOpenChange={(o) => !o && setDeptDialog(null)}
      >
        <DialogContent data-ocid="admin.dept_form.dialog">
          <DialogHeader>
            <DialogTitle>
              {deptDialog === "edit" ? "Edit Department" : "Add Department"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Name</Label>
              <Input
                value={deptForm.name}
                onChange={(e) =>
                  setDeptForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="Computer Science"
                data-ocid="admin.dept_form.name.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Code</Label>
              <Input
                value={deptForm.code}
                onChange={(e) =>
                  setDeptForm((f) => ({ ...f, code: e.target.value }))
                }
                placeholder="CS"
                data-ocid="admin.dept_form.code.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Head of Department</Label>
              <Input
                value={deptForm.head}
                onChange={(e) =>
                  setDeptForm((f) => ({ ...f, head: e.target.value }))
                }
                placeholder="Dr. Name"
                data-ocid="admin.dept_form.head.input"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeptDialog(null)}
              data-ocid="admin.dept_form.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={() =>
                deptDialog === "edit"
                  ? updateDept.mutate()
                  : createDept.mutate()
              }
              disabled={
                !deptForm.name ||
                !deptForm.code ||
                createDept.isPending ||
                updateDept.isPending
              }
              data-ocid="admin.dept_form.submit_button"
            >
              {createDept.isPending || updateDept.isPending
                ? "Saving..."
                : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dept Delete Dialog */}
      <Dialog
        open={deptDialog === "delete"}
        onOpenChange={(o) => !o && setDeptDialog(null)}
      >
        <DialogContent data-ocid="admin.dept_delete.dialog">
          <DialogHeader>
            <DialogTitle>Delete Department</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete <strong>{editingDept?.name}</strong>
            ? This cannot be undone.
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeptDialog(null)}
              data-ocid="admin.dept_delete.cancel_button"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteDept.mutate()}
              disabled={deleteDept.isPending}
              data-ocid="admin.dept_delete.confirm_button"
            >
              {deleteDept.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Branch Add/Edit Dialog */}
      <Dialog
        open={branchDialog === "add" || branchDialog === "edit"}
        onOpenChange={(o) => !o && setBranchDialog(null)}
      >
        <DialogContent data-ocid="admin.branch_form.dialog">
          <DialogHeader>
            <DialogTitle>
              {branchDialog === "edit" ? "Edit Branch" : "Add Branch"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Name</Label>
              <Input
                value={branchForm.name}
                onChange={(e) =>
                  setBranchForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="CSE"
                data-ocid="admin.branch_form.name.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Code</Label>
              <Input
                value={branchForm.code}
                onChange={(e) =>
                  setBranchForm((f) => ({ ...f, code: e.target.value }))
                }
                placeholder="CSE-A"
                data-ocid="admin.branch_form.code.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Total Semesters</Label>
              <Input
                type="number"
                min={1}
                max={12}
                value={branchForm.totalSemesters}
                onChange={(e) =>
                  setBranchForm((f) => ({
                    ...f,
                    totalSemesters: e.target.value,
                  }))
                }
                data-ocid="admin.branch_form.semesters.input"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setBranchDialog(null)}
              data-ocid="admin.branch_form.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={() =>
                branchDialog === "edit"
                  ? updateBranch.mutate()
                  : createBranch.mutate()
              }
              disabled={
                !branchForm.name ||
                !selectedDept ||
                createBranch.isPending ||
                updateBranch.isPending
              }
              data-ocid="admin.branch_form.submit_button"
            >
              {createBranch.isPending || updateBranch.isPending
                ? "Saving..."
                : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Branch Delete Dialog */}
      <Dialog
        open={branchDialog === "delete"}
        onOpenChange={(o) => !o && setBranchDialog(null)}
      >
        <DialogContent data-ocid="admin.branch_delete.dialog">
          <DialogHeader>
            <DialogTitle>Delete Branch</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete{" "}
            <strong>{editingBranch?.name}</strong>? This cannot be undone.
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setBranchDialog(null)}
              data-ocid="admin.branch_delete.cancel_button"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteBranch.mutate()}
              disabled={deleteBranch.isPending}
              data-ocid="admin.branch_delete.confirm_button"
            >
              {deleteBranch.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
