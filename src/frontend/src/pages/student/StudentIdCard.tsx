import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Download, GraduationCap, Printer } from "lucide-react";
import { motion } from "motion/react";
import { useMemo } from "react";
import { useAllBranches, useMyStudentProfile } from "../../hooks/useQueries";

export default function StudentIdCard() {
  const { data: profile, isLoading } = useMyStudentProfile();
  const { data: branches } = useAllBranches();

  const branchMap = useMemo(() => {
    const m = new Map<string, string>();
    for (const b of branches ?? []) m.set(b.id.toString(), b.name);
    return m;
  }, [branches]);

  function handlePrint() {
    window.print();
  }

  return (
    <div className="space-y-6" data-ocid="student_id_card.page">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">
          Digital ID Card
        </h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Your virtual college identification card
        </p>
      </div>

      <div className="flex flex-col items-center gap-6">
        {isLoading ? (
          <Skeleton className="w-80 h-52 rounded-2xl" />
        ) : !profile ? (
          <div
            className="flex flex-col items-center py-20 text-center"
            data-ocid="id_card.empty_state"
          >
            <p className="text-muted-foreground">
              Profile not found. Contact administration.
            </p>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-sm"
            data-ocid="id_card.card"
            id="print-id-card"
          >
            {/* Card front */}
            <div className="relative overflow-hidden rounded-2xl border border-border shadow-lg bg-card">
              {/* Header stripe */}
              <div className="bg-primary px-5 py-4 flex items-center gap-3">
                <GraduationCap className="h-7 w-7 text-primary-foreground shrink-0" />
                <div>
                  <p className="font-display font-bold text-primary-foreground text-base leading-tight">
                    CampusCore University
                  </p>
                  <p className="text-primary-foreground/70 text-xs">
                    Official Student Identification
                  </p>
                </div>
              </div>

              {/* Body */}
              <div className="px-5 py-5 flex gap-4">
                {/* Photo placeholder */}
                <div className="shrink-0 w-20 h-24 rounded-lg bg-muted border border-border flex items-center justify-center overflow-hidden">
                  {profile.photoUrl ? (
                    <img
                      src={profile.photoUrl}
                      alt={profile.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-4xl select-none">🎓</span>
                  )}
                </div>

                {/* Details */}
                <div className="flex flex-col gap-1.5 min-w-0">
                  <p className="font-display font-bold text-foreground text-lg leading-tight truncate">
                    {profile.name}
                  </p>
                  <div className="font-mono text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded w-fit">
                    {profile.enrollmentId}
                  </div>
                  <Separator className="my-1" />
                  <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
                    <span className="text-muted-foreground">Branch</span>
                    <span className="text-foreground font-medium">
                      {branchMap.get(profile.branchId.toString()) ??
                        `#${Number(profile.branchId)}`}
                    </span>
                    <span className="text-muted-foreground">Semester</span>
                    <span className="text-foreground font-medium">
                      {Number(profile.currentSemester)}
                    </span>
                    <span className="text-muted-foreground">Status</span>
                    <Badge
                      variant="default"
                      className="text-xs w-fit px-1.5 py-0"
                    >
                      {profile.enrollmentStatus}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="border-t border-border px-5 py-3 bg-muted/30 flex items-center justify-between">
                <div className="text-xs text-muted-foreground">
                  Valid: AY {new Date().getFullYear()}–
                  {new Date().getFullYear() + 1}
                </div>
                <div className="text-xs font-mono text-muted-foreground">
                  {profile.email}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Actions */}
        {!isLoading && profile && (
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={handlePrint}
              data-ocid="id_card.print_button"
            >
              <Printer className="h-4 w-4 mr-2" /> Print
            </Button>
            <Button
              variant="outline"
              disabled
              title="Online payments coming soon"
              data-ocid="id_card.download_button"
            >
              <Download className="h-4 w-4 mr-2" /> Download PDF — coming soon
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
