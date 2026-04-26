import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  ContactDetails,
  EmergencyContact,
  StudentProfile,
} from "../types";
import { useAuth } from "./useAuth";
import { useBackend } from "./useBackend";

function useReady() {
  const { actor, isFetching } = useBackend();
  const { isAuthenticated } = useAuth();
  return { actor, ready: !!actor && !isFetching && isAuthenticated };
}

export function useMyStudentProfile() {
  const { actor, ready } = useReady();
  return useQuery({
    queryKey: ["myStudentProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getMyStudentProfile();
    },
    enabled: ready,
  });
}

export function useUpdateStudentProfile() {
  const { actor } = useBackend();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      studentId,
      profile,
    }: {
      studentId: bigint;
      profile: StudentProfile;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateStudentProfile(studentId, profile);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["myStudentProfile"] });
    },
  });
}

export function useMyGrades() {
  const { actor, ready } = useReady();
  return useQuery({
    queryKey: ["myGrades"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyGrades();
    },
    enabled: ready,
  });
}

export function useMyCGPA(studentId: bigint | undefined) {
  const { actor, ready } = useReady();
  return useQuery({
    queryKey: ["myCGPA", studentId?.toString()],
    queryFn: async () => {
      if (!actor || studentId === undefined) return 0;
      return actor.calculateCGPA(studentId);
    },
    enabled: ready && studentId !== undefined,
  });
}

export function useMyAttendance() {
  const { actor, ready } = useReady();
  return useQuery({
    queryKey: ["myAttendance"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyAttendance();
    },
    enabled: ready,
  });
}

export function useMyFees() {
  const { actor, ready } = useReady();
  return useQuery({
    queryKey: ["myFees"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyFees();
    },
    enabled: ready,
  });
}

export function useMyPaymentHistory() {
  const { actor, ready } = useReady();
  return useQuery({
    queryKey: ["myPayments"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyPaymentHistory();
    },
    enabled: ready,
  });
}

export function useStudentCourses(studentId: bigint | undefined) {
  const { actor, ready } = useReady();
  return useQuery({
    queryKey: ["studentCourses", studentId?.toString()],
    queryFn: async () => {
      if (!actor || studentId === undefined) return [];
      return actor.getStudentCourses(studentId);
    },
    enabled: ready && studentId !== undefined,
  });
}

export function useAllCourses() {
  const { actor, ready } = useReady();
  return useQuery({
    queryKey: ["allCourses"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.adminGetCourses();
    },
    enabled: ready,
  });
}

export function useAllBranches() {
  const { actor, ready } = useReady();
  return useQuery({
    queryKey: ["allBranches"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.adminGetBranches();
    },
    enabled: ready,
  });
}

export function useAllFaculty() {
  const { actor, ready } = useReady();
  return useQuery({
    queryKey: ["allFaculty"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.adminGetAllFaculty();
    },
    enabled: ready,
  });
}

export function useStudentAttendanceSummary(studentId: bigint | undefined) {
  const { actor, ready } = useReady();
  return useQuery({
    queryKey: ["studentAttendanceSummary", studentId?.toString()],
    queryFn: async () => {
      if (!actor || studentId === undefined) return [];
      return actor.getStudentAttendanceSummary(studentId);
    },
    enabled: ready && studentId !== undefined,
  });
}

export type { ContactDetails, EmergencyContact };
