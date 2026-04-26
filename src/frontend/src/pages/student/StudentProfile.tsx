import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Check, Pencil, X } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  useMyStudentProfile,
  useUpdateStudentProfile,
} from "../../hooks/useQueries";
import type { StudentProfile as StudentProfileType } from "../../types";

function enrollmentColor(status: string) {
  const map: Record<string, string> = {
    active: "default",
    inactive: "secondary",
    graduated: "outline",
    suspended: "destructive",
  };
  return (map[status] ?? "secondary") as
    | "default"
    | "secondary"
    | "outline"
    | "destructive";
}

export default function StudentProfile() {
  const { data: profile, isLoading } = useMyStudentProfile();
  const { mutateAsync: updateProfile, isPending } = useUpdateStudentProfile();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Partial<StudentProfileType>>({});

  useEffect(() => {
    if (profile) {
      setForm({
        name: profile.name,
        email: profile.email,
        contactDetails: { ...profile.contactDetails },
        emergencyContact: { ...profile.emergencyContact },
      });
    }
  }, [profile]);

  function set<K extends keyof typeof form>(key: K, val: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: val }));
  }

  async function handleSave() {
    if (!profile) return;
    const updated: StudentProfileType = {
      ...profile,
      name: form.name ?? profile.name,
      email: form.email ?? profile.email,
      contactDetails: form.contactDetails ?? profile.contactDetails,
      emergencyContact: form.emergencyContact ?? profile.emergencyContact,
    };
    try {
      await updateProfile({ studentId: profile.id, profile: updated });
      toast.success("Profile updated successfully");
      setEditing(false);
    } catch {
      toast.error("Failed to update profile");
    }
  }

  function handleCancel() {
    if (profile) {
      setForm({
        name: profile.name,
        email: profile.email,
        contactDetails: { ...profile.contactDetails },
        emergencyContact: { ...profile.emergencyContact },
      });
    }
    setEditing(false);
  }

  return (
    <div className="space-y-6 max-w-3xl" data-ocid="student_profile.page">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            My Profile
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Manage your personal information
          </p>
        </div>
        {!isLoading && !editing && (
          <Button
            variant="outline"
            onClick={() => setEditing(true)}
            data-ocid="profile.edit_button"
          >
            <Pencil className="h-4 w-4 mr-2" /> Edit Profile
          </Button>
        )}
        {editing && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleCancel}
              data-ocid="profile.cancel_button"
            >
              <X className="h-4 w-4 mr-2" /> Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={isPending}
              data-ocid="profile.save_button"
            >
              <Check className="h-4 w-4 mr-2" />{" "}
              {isPending ? "Saving…" : "Save Changes"}
            </Button>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 w-full rounded-lg" />
          ))}
        </div>
      ) : !profile ? (
        <div
          className="flex flex-col items-center justify-center py-20 text-center"
          data-ocid="profile.empty_state"
        >
          <p className="text-muted-foreground">
            No profile found. Contact administration.
          </p>
        </div>
      ) : (
        <motion.div
          className="space-y-6"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Enrollment Info */}
          <Card data-ocid="profile.enrollment_card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-muted-foreground uppercase tracking-wide">
                Enrollment
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div>
                <p className="text-xs text-muted-foreground">Enrollment ID</p>
                <p className="font-mono text-sm font-semibold text-foreground">
                  {profile.enrollmentId}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Status</p>
                <Badge variant={enrollmentColor(profile.enrollmentStatus)}>
                  {profile.enrollmentStatus}
                </Badge>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">
                  Current Semester
                </p>
                <p className="text-sm font-semibold text-foreground">
                  Semester {Number(profile.currentSemester)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Admission Date</p>
                <p className="text-sm text-foreground">
                  {new Date(
                    Number(profile.admissionDate) / 1_000_000,
                  ).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Personal Info */}
          <Card data-ocid="profile.personal_card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-muted-foreground uppercase tracking-wide">
                Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="name">Full Name</Label>
                  {editing ? (
                    <Input
                      id="name"
                      value={form.name ?? ""}
                      onChange={(e) => set("name", e.target.value)}
                      data-ocid="profile.name_input"
                    />
                  ) : (
                    <p className="text-sm text-foreground">{profile.name}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  {editing ? (
                    <Input
                      id="email"
                      type="email"
                      value={form.email ?? ""}
                      onChange={(e) => set("email", e.target.value)}
                      data-ocid="profile.email_input"
                    />
                  ) : (
                    <p className="text-sm text-foreground">{profile.email}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="phone">Phone</Label>
                  {editing ? (
                    <Input
                      id="phone"
                      value={form.contactDetails?.phone ?? ""}
                      onChange={(e) =>
                        set("contactDetails", {
                          ...(form.contactDetails ?? profile.contactDetails),
                          phone: e.target.value,
                        })
                      }
                      data-ocid="profile.phone_input"
                    />
                  ) : (
                    <p className="text-sm text-foreground">
                      {profile.contactDetails.phone}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="city">City</Label>
                  {editing ? (
                    <Input
                      id="city"
                      value={form.contactDetails?.city ?? ""}
                      onChange={(e) =>
                        set("contactDetails", {
                          ...(form.contactDetails ?? profile.contactDetails),
                          city: e.target.value,
                        })
                      }
                      data-ocid="profile.city_input"
                    />
                  ) : (
                    <p className="text-sm text-foreground">
                      {profile.contactDetails.city}
                    </p>
                  )}
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="address">Address</Label>
                {editing ? (
                  <Textarea
                    id="address"
                    value={form.contactDetails?.address ?? ""}
                    onChange={(e) =>
                      set("contactDetails", {
                        ...(form.contactDetails ?? profile.contactDetails),
                        address: e.target.value,
                      })
                    }
                    rows={2}
                    data-ocid="profile.address_textarea"
                  />
                ) : (
                  <p className="text-sm text-foreground">
                    {profile.contactDetails.address}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Emergency Contact */}
          <Card data-ocid="profile.emergency_card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-muted-foreground uppercase tracking-wide">
                Emergency Contact
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="ec-name">Name</Label>
                {editing ? (
                  <Input
                    id="ec-name"
                    value={form.emergencyContact?.name ?? ""}
                    onChange={(e) =>
                      set("emergencyContact", {
                        ...(form.emergencyContact ?? profile.emergencyContact),
                        name: e.target.value,
                      })
                    }
                    data-ocid="profile.emergency_name_input"
                  />
                ) : (
                  <p className="text-sm text-foreground">
                    {profile.emergencyContact.name}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ec-relation">Relation</Label>
                {editing ? (
                  <Input
                    id="ec-relation"
                    value={form.emergencyContact?.relation ?? ""}
                    onChange={(e) =>
                      set("emergencyContact", {
                        ...(form.emergencyContact ?? profile.emergencyContact),
                        relation: e.target.value,
                      })
                    }
                    data-ocid="profile.emergency_relation_input"
                  />
                ) : (
                  <p className="text-sm text-foreground">
                    {profile.emergencyContact.relation}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ec-phone">Phone</Label>
                {editing ? (
                  <Input
                    id="ec-phone"
                    value={form.emergencyContact?.phone ?? ""}
                    onChange={(e) =>
                      set("emergencyContact", {
                        ...(form.emergencyContact ?? profile.emergencyContact),
                        phone: e.target.value,
                      })
                    }
                    data-ocid="profile.emergency_phone_input"
                  />
                ) : (
                  <p className="text-sm text-foreground">
                    {profile.emergencyContact.phone}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
