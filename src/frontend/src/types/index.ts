import type {
  AssessmentType,
  AttendanceRecord,
  AttendanceStatus,
  Branch,
  BranchId,
  ClassroomSchedule,
  ContactDetails,
  Course,
  CourseId,
  Department,
  DepartmentId,
  EmergencyContact,
  EnrollmentStatus,
  ExamSchedule,
  FacultyId,
  FacultyProfile,
  FeeRecord,
  FeeStatus,
  FeeType,
  Grade,
  GradeId,
  PaymentMethod,
  PaymentStatus,
  PaymentTransaction,
  StudentId,
  StudentProfile,
  SyllabusProgress,
  SyllabusStatus,
  Timestamp,
  UserRole,
} from "../backend";

export type {
  AttendanceRecord,
  AttendanceStatus,
  AssessmentType,
  Branch,
  BranchId,
  ClassroomSchedule,
  ContactDetails,
  Course,
  CourseId,
  Department,
  DepartmentId,
  EmergencyContact,
  EnrollmentStatus,
  ExamSchedule,
  FacultyId,
  FacultyProfile,
  FeeRecord,
  FeeStatus,
  FeeType,
  Grade,
  GradeId,
  PaymentMethod,
  PaymentStatus,
  PaymentTransaction,
  StudentId,
  StudentProfile,
  SyllabusProgress,
  SyllabusStatus,
  Timestamp,
  UserRole,
};

export type PortalRole = "student" | "faculty" | "admin" | "unassigned";

export interface NavItem {
  label: string;
  path: string;
  icon: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  principal: string | null;
  role: PortalRole;
  isLoading: boolean;
}
