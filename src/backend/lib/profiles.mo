import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Common "../types/common";
import ProfileTypes "../types/profiles";

module {
  public type StudentProfileMap = Map.Map<Common.StudentId, ProfileTypes.StudentProfile>;
  public type FacultyProfileMap = Map.Map<Common.FacultyId, ProfileTypes.FacultyProfile>;
  public type AdminMap = Map.Map<Nat, ProfileTypes.AdminUser>;
  public type PrincipalRoleMap = Map.Map<Common.UserId, ProfileTypes.UserRole>;

  // Student CRUD
  public func createStudent(
    students : StudentProfileMap,
    counter : Nat,
    principalRoles : PrincipalRoleMap,
    profile : {
      principal : Common.UserId;
      name : Text;
      email : Text;
      enrollmentId : Text;
      admissionDate : Common.Timestamp;
      contactDetails : ProfileTypes.ContactDetails;
      emergencyContact : ProfileTypes.EmergencyContact;
      photoUrl : Text;
      enrollmentStatus : ProfileTypes.EnrollmentStatus;
      currentSemester : Nat;
      branchId : Common.BranchId;
    },
  ) : ProfileTypes.StudentProfile {
    let id = counter;
    let student : ProfileTypes.StudentProfile = {
      id;
      principal = profile.principal;
      name = profile.name;
      email = profile.email;
      enrollmentId = profile.enrollmentId;
      admissionDate = profile.admissionDate;
      contactDetails = profile.contactDetails;
      emergencyContact = profile.emergencyContact;
      photoUrl = profile.photoUrl;
      enrollmentStatus = profile.enrollmentStatus;
      currentSemester = profile.currentSemester;
      branchId = profile.branchId;
    };
    students.add(id, student);
    principalRoles.add(profile.principal, #student(id));
    student;
  };

  public func getStudent(students : StudentProfileMap, id : Common.StudentId) : ?ProfileTypes.StudentProfile {
    students.get(id);
  };

  public func getStudentByPrincipal(students : StudentProfileMap, p : Common.UserId) : ?ProfileTypes.StudentProfile {
    students.values().find(func(s) { Principal.equal(s.principal, p) });
  };

  public func updateStudent(students : StudentProfileMap, id : Common.StudentId, profile : ProfileTypes.StudentProfile) : Bool {
    switch (students.get(id)) {
      case null { false };
      case (?_) {
        students.add(id, profile);
        true;
      };
    };
  };

  public func deleteStudent(students : StudentProfileMap, principalRoles : PrincipalRoleMap, id : Common.StudentId) : Bool {
    switch (students.get(id)) {
      case null { false };
      case (?student) {
        students.remove(id);
        principalRoles.remove(student.principal);
        true;
      };
    };
  };

  public func listAllStudents(students : StudentProfileMap) : [ProfileTypes.StudentProfile] {
    students.values().toArray();
  };

  // Faculty CRUD
  public func createFaculty(
    faculty : FacultyProfileMap,
    counter : Nat,
    principalRoles : PrincipalRoleMap,
    profile : {
      principal : Common.UserId;
      name : Text;
      email : Text;
      departmentId : Common.DepartmentId;
      designation : Text;
      assignedCourses : [Common.CourseId];
    },
  ) : ProfileTypes.FacultyProfile {
    let id = counter;
    let f : ProfileTypes.FacultyProfile = {
      id;
      principal = profile.principal;
      name = profile.name;
      email = profile.email;
      departmentId = profile.departmentId;
      designation = profile.designation;
      assignedCourses = profile.assignedCourses;
    };
    faculty.add(id, f);
    principalRoles.add(profile.principal, #faculty(id));
    f;
  };

  public func getFaculty(faculty : FacultyProfileMap, id : Common.FacultyId) : ?ProfileTypes.FacultyProfile {
    faculty.get(id);
  };

  public func getFacultyByPrincipal(faculty : FacultyProfileMap, p : Common.UserId) : ?ProfileTypes.FacultyProfile {
    faculty.values().find(func(f) { Principal.equal(f.principal, p) });
  };

  public func updateFaculty(faculty : FacultyProfileMap, id : Common.FacultyId, profile : ProfileTypes.FacultyProfile) : Bool {
    switch (faculty.get(id)) {
      case null { false };
      case (?_) {
        faculty.add(id, profile);
        true;
      };
    };
  };

  public func deleteFaculty(faculty : FacultyProfileMap, principalRoles : PrincipalRoleMap, id : Common.FacultyId) : Bool {
    switch (faculty.get(id)) {
      case null { false };
      case (?f) {
        faculty.remove(id);
        principalRoles.remove(f.principal);
        true;
      };
    };
  };

  public func listAllFaculty(faculty : FacultyProfileMap) : [ProfileTypes.FacultyProfile] {
    faculty.values().toArray();
  };

  // Admin CRUD
  public func createAdmin(admins : AdminMap, counter : Nat, principalRoles : PrincipalRoleMap, principal : Common.UserId, name : Text, email : Text) : ProfileTypes.AdminUser {
    let id = counter;
    let admin : ProfileTypes.AdminUser = { id; principal; name; email };
    admins.add(id, admin);
    principalRoles.add(principal, #admin(id));
    admin;
  };

  public func getAdmin(admins : AdminMap, id : Nat) : ?ProfileTypes.AdminUser {
    admins.get(id);
  };

  // Role resolution
  public func getUserRole(principalRoles : PrincipalRoleMap, p : Common.UserId) : ProfileTypes.UserRole {
    switch (principalRoles.get(p)) {
      case (?role) { role };
      case null { #unassigned };
    };
  };

  public func seedSampleData(
    students : StudentProfileMap,
    faculty : FacultyProfileMap,
    admins : AdminMap,
    principalRoles : PrincipalRoleMap,
    studentCounter : Nat,
    facultyCounter : Nat,
    adminCounter : Nat,
  ) : (Nat, Nat, Nat) {
    // Seed 3 students
    let _s1 = createStudent(
      students,
      studentCounter,
      principalRoles,
      {
        principal = Principal.fromText("2vxsx-fae");
        name = "Aryan Sharma";
        email = "aryan.sharma@college.edu";
        enrollmentId = "CS2021001";
        admissionDate = 0;
        contactDetails = { phone = "+91-9876543210"; address = "12 MG Road"; city = "Bangalore" };
        emergencyContact = { name = "Ramesh Sharma"; relation = "Father"; phone = "+91-9876543211" };
        photoUrl = "";
        enrollmentStatus = #active;
        currentSemester = 5;
        branchId = 1;
      },
    );
    let _s2 = createStudent(
      students,
      studentCounter + 1,
      principalRoles,
      {
        principal = Principal.fromText("aaaaa-aa");
        name = "Priya Nair";
        email = "priya.nair@college.edu";
        enrollmentId = "CS2021002";
        admissionDate = 0;
        contactDetails = { phone = "+91-9876500001"; address = "45 Park Street"; city = "Chennai" };
        emergencyContact = { name = "Suresh Nair"; relation = "Father"; phone = "+91-9876500002" };
        photoUrl = "";
        enrollmentStatus = #active;
        currentSemester = 5;
        branchId = 1;
      },
    );
    let _s3 = createStudent(
      students,
      studentCounter + 2,
      principalRoles,
      {
        principal = Principal.fromText("rrkah-fqaaa-aaaaa-aaaaq-cai");
        name = "Rahul Verma";
        email = "rahul.verma@college.edu";
        enrollmentId = "ME2021001";
        admissionDate = 0;
        contactDetails = { phone = "+91-9123456789"; address = "7 Civil Lines"; city = "Delhi" };
        emergencyContact = { name = "Meena Verma"; relation = "Mother"; phone = "+91-9123456790" };
        photoUrl = "";
        enrollmentStatus = #active;
        currentSemester = 3;
        branchId = 2;
      },
    );

    // Seed 2 faculty
    let _f1 = createFaculty(
      faculty,
      facultyCounter,
      principalRoles,
      {
        principal = Principal.fromText("rrkah-fqaaa-aaaaa-aaabq-cai");
        name = "Dr. Sunil Mehta";
        email = "sunil.mehta@college.edu";
        departmentId = 1;
        designation = "Associate Professor";
        assignedCourses = [1, 2];
      },
    );
    let _f2 = createFaculty(
      faculty,
      facultyCounter + 1,
      principalRoles,
      {
        principal = Principal.fromText("rrkah-fqaaa-aaaaa-aaacq-cai");
        name = "Prof. Anita Desai";
        email = "anita.desai@college.edu";
        departmentId = 2;
        designation = "Professor";
        assignedCourses = [3];
      },
    );

    // Seed 1 admin
    let _a1 = createAdmin(
      admins,
      adminCounter,
      principalRoles,
      Principal.fromText("rrkah-fqaaa-aaaaa-aaadq-cai"),
      "Admin User",
      "admin@college.edu",
    );

    (studentCounter + 3, facultyCounter + 2, adminCounter + 1);
  };
};
