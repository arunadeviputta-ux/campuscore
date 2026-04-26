module {
  public type Timestamp = Int;
  public type UserId = Principal;
  public type CourseId = Nat;
  public type StudentId = Nat;
  public type FacultyId = Nat;
  public type DepartmentId = Nat;
  public type BranchId = Nat;
  public type ExamScheduleId = Nat;
  public type FeeRecordId = Nat;
  public type PaymentId = Nat;
  public type AttendanceId = Nat;
  public type GradeId = Nat;
  public type SyllabusProgressId = Nat;
  public type ClassroomScheduleId = Nat;
  // Mutable counter cell — passed by reference to mixins
  public type Counter = { var value : Nat };
};
