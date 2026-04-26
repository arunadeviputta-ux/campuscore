import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import Common "../types/common";
import ProfileTypes "../types/profiles";
import ProfileLib "../lib/profiles";

mixin (
  accessControlState : AccessControl.AccessControlState,
  students : ProfileLib.StudentProfileMap,
  faculty : ProfileLib.FacultyProfileMap,
  admins : ProfileLib.AdminMap,
  principalRoles : ProfileLib.PrincipalRoleMap,
  studentCounter : Common.Counter,
  facultyCounter : Common.Counter,
  adminCounter : Common.Counter,
) {
  // --- Role resolution ---
  public query ({ caller }) func getMyRole() : async ProfileTypes.UserRole {
    ProfileLib.getUserRole(principalRoles, caller);
  };

  // --- Student profile endpoints ---
  public query ({ caller }) func getStudentProfile(studentId : Common.StudentId) : async ?ProfileTypes.StudentProfile {
    switch (ProfileLib.getUserRole(principalRoles, caller)) {
      case (#admin(_)) { ProfileLib.getStudent(students, studentId) };
      case (#faculty(_)) { ProfileLib.getStudent(students, studentId) };
      case (#student(myId)) {
        if (myId == studentId) { ProfileLib.getStudent(students, studentId) }
        else { Runtime.trap("Access denied: students can only view their own profile") };
      };
      case (#unassigned) { Runtime.trap("Access denied: unassigned role") };
    };
  };

  public query ({ caller }) func getMyStudentProfile() : async ?ProfileTypes.StudentProfile {
    ProfileLib.getStudentByPrincipal(students, caller);
  };

  public shared ({ caller }) func createStudentProfile(
    principal : Common.UserId,
    name : Text,
    email : Text,
    enrollmentId : Text,
    admissionDate : Common.Timestamp,
    contactDetails : ProfileTypes.ContactDetails,
    emergencyContact : ProfileTypes.EmergencyContact,
    photoUrl : Text,
    enrollmentStatus : ProfileTypes.EnrollmentStatus,
    currentSemester : Nat,
    branchId : Common.BranchId,
  ) : async ProfileTypes.StudentProfile {
    switch (ProfileLib.getUserRole(principalRoles, caller)) {
      case (#admin(_)) {};
      case (_) { Runtime.trap("Access denied: only admins can create student profiles") };
    };
    let student = ProfileLib.createStudent(
      students,
      studentCounter.value,
      principalRoles,
      {
        principal;
        name;
        email;
        enrollmentId;
        admissionDate;
        contactDetails;
        emergencyContact;
        photoUrl;
        enrollmentStatus;
        currentSemester;
        branchId;
      },
    );
    studentCounter.value += 1;
    student;
  };

  public shared ({ caller }) func updateStudentProfile(studentId : Common.StudentId, profile : ProfileTypes.StudentProfile) : async Bool {
    switch (ProfileLib.getUserRole(principalRoles, caller)) {
      case (#admin(_)) {};
      case (#student(myId)) {
        if (myId != studentId) {
          Runtime.trap("Access denied: students can only update their own profile");
        };
      };
      case (_) { Runtime.trap("Access denied: only admins and students can update student profiles") };
    };
    ProfileLib.updateStudent(students, studentId, profile);
  };

  public shared ({ caller }) func deleteStudentProfile(studentId : Common.StudentId) : async Bool {
    switch (ProfileLib.getUserRole(principalRoles, caller)) {
      case (#admin(_)) {};
      case (_) { Runtime.trap("Access denied: only admins can delete student profiles") };
    };
    ProfileLib.deleteStudent(students, principalRoles, studentId);
  };

  public query ({ caller }) func adminGetAllStudents() : async [ProfileTypes.StudentProfile] {
    switch (ProfileLib.getUserRole(principalRoles, caller)) {
      case (#admin(_)) {};
      case (#faculty(_)) {};
      case (_) { Runtime.trap("Access denied: only admins and faculty can list all students") };
    };
    ProfileLib.listAllStudents(students);
  };

  // --- Faculty profile endpoints ---
  public query ({ caller }) func getFacultyProfile(facultyId : Common.FacultyId) : async ?ProfileTypes.FacultyProfile {
    // Any authenticated (assigned) user can view faculty profiles
    switch (ProfileLib.getUserRole(principalRoles, caller)) {
      case (#unassigned) { Runtime.trap("Access denied: unassigned role") };
      case (_) { ProfileLib.getFaculty(faculty, facultyId) };
    };
  };

  public query ({ caller }) func getMyFacultyProfile() : async ?ProfileTypes.FacultyProfile {
    ProfileLib.getFacultyByPrincipal(faculty, caller);
  };

  public shared ({ caller }) func createFacultyProfile(
    principal : Common.UserId,
    name : Text,
    email : Text,
    departmentId : Common.DepartmentId,
    designation : Text,
    assignedCourses : [Common.CourseId],
  ) : async ProfileTypes.FacultyProfile {
    switch (ProfileLib.getUserRole(principalRoles, caller)) {
      case (#admin(_)) {};
      case (_) { Runtime.trap("Access denied: only admins can create faculty profiles") };
    };
    let f = ProfileLib.createFaculty(
      faculty,
      facultyCounter.value,
      principalRoles,
      { principal; name; email; departmentId; designation; assignedCourses },
    );
    facultyCounter.value += 1;
    f;
  };

  public shared ({ caller }) func updateFacultyProfile(facultyId : Common.FacultyId, profile : ProfileTypes.FacultyProfile) : async Bool {
    switch (ProfileLib.getUserRole(principalRoles, caller)) {
      case (#admin(_)) {};
      case (#faculty(myId)) {
        if (myId != facultyId) {
          Runtime.trap("Access denied: faculty can only update their own profile");
        };
      };
      case (_) { Runtime.trap("Access denied: only admins and the faculty member can update faculty profiles") };
    };
    ProfileLib.updateFaculty(faculty, facultyId, profile);
  };

  public shared ({ caller }) func deleteFacultyProfile(facultyId : Common.FacultyId) : async Bool {
    switch (ProfileLib.getUserRole(principalRoles, caller)) {
      case (#admin(_)) {};
      case (_) { Runtime.trap("Access denied: only admins can delete faculty profiles") };
    };
    ProfileLib.deleteFaculty(faculty, principalRoles, facultyId);
  };

  public query ({ caller }) func adminGetAllFaculty() : async [ProfileTypes.FacultyProfile] {
    switch (ProfileLib.getUserRole(principalRoles, caller)) {
      case (#admin(_)) {};
      case (#student(_)) {};
      case (_) { Runtime.trap("Access denied: only admins and students can list faculty") };
    };
    ProfileLib.listAllFaculty(faculty);
  };
};
