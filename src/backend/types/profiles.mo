import Common "common";

module {
  public type ContactDetails = {
    phone : Text;
    address : Text;
    city : Text;
  };

  public type EmergencyContact = {
    name : Text;
    relation : Text;
    phone : Text;
  };

  public type EnrollmentStatus = {
    #active;
    #inactive;
    #graduated;
    #suspended;
  };

  public type StudentProfile = {
    id : Common.StudentId;
    principal : Common.UserId;
    name : Text;
    email : Text;
    enrollmentId : Text;
    admissionDate : Common.Timestamp;
    contactDetails : ContactDetails;
    emergencyContact : EmergencyContact;
    photoUrl : Text;
    enrollmentStatus : EnrollmentStatus;
    currentSemester : Nat;
    branchId : Common.BranchId;
  };

  public type FacultyProfile = {
    id : Common.FacultyId;
    principal : Common.UserId;
    name : Text;
    email : Text;
    departmentId : Common.DepartmentId;
    designation : Text;
    assignedCourses : [Common.CourseId];
  };

  public type AdminUser = {
    id : Nat;
    principal : Common.UserId;
    name : Text;
    email : Text;
  };

  public type UserRole = {
    #student : Common.StudentId;
    #faculty : Common.FacultyId;
    #admin : Nat;
    #unassigned;
  };
};
