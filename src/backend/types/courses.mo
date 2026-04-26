import Common "common";

module {
  public type Department = {
    id : Common.DepartmentId;
    name : Text;
    code : Text;
    headOfDepartment : Text;
  };

  public type Branch = {
    id : Common.BranchId;
    name : Text;
    code : Text;
    departmentId : Common.DepartmentId;
    totalSemesters : Nat;
  };

  public type DayOfWeek = {
    #monday;
    #tuesday;
    #wednesday;
    #thursday;
    #friday;
    #saturday;
  };

  public type TimeSlot = {
    startTime : Text;
    endTime : Text;
  };

  public type Course = {
    id : Common.CourseId;
    name : Text;
    code : Text;
    credits : Nat;
    branchId : Common.BranchId;
    semester : Nat;
    facultyId : Common.FacultyId;
    classroom : Text;
    timeSlot : TimeSlot;
    dayOfWeek : DayOfWeek;
  };

  public type ClassroomSchedule = {
    id : Common.ClassroomScheduleId;
    courseId : Common.CourseId;
    facultyId : Common.FacultyId;
    classroomId : Text;
    dayOfWeek : DayOfWeek;
    timeSlot : TimeSlot;
  };

  public type ExamSchedule = {
    id : Common.ExamScheduleId;
    examName : Text;
    courseId : Common.CourseId;
    date : Common.Timestamp;
    startTime : Text;
    endTime : Text;
    invigilatorId : Common.FacultyId;
    seatingPlan : Text;
  };

  public type SyllabusStatus = {
    #pending;
    #inProgress;
    #completed;
  };

  public type SyllabusProgress = {
    id : Common.SyllabusProgressId;
    facultyId : Common.FacultyId;
    courseId : Common.CourseId;
    unitId : Nat;
    unitName : Text;
    status : SyllabusStatus;
    percentageCovered : Nat;
  };
};
