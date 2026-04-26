import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import Common "../types/common";
import CourseTypes "../types/courses";
import CourseLib "../lib/courses";
import ProfileLib "../lib/profiles";

mixin (
  accessControlState : AccessControl.AccessControlState,
  principalRoles : ProfileLib.PrincipalRoleMap,
  departments : CourseLib.DepartmentMap,
  branches : CourseLib.BranchMap,
  courses : CourseLib.CourseMap,
  classroomSchedules : CourseLib.ClassroomScheduleMap,
  examSchedules : CourseLib.ExamScheduleMap,
  syllabusProgress : CourseLib.SyllabusProgressMap,
  deptCounter : Common.Counter,
  branchCounter : Common.Counter,
  courseCounter : Common.Counter,
  classroomScheduleCounter : Common.Counter,
  examScheduleCounter : Common.Counter,
  syllabusProgressCounter : Common.Counter,
) {
  func requireAdmin(caller : Principal) {
    switch (ProfileLib.getUserRole(principalRoles, caller)) {
      case (#admin(_)) {};
      case (_) { Runtime.trap("Access denied: admin only") };
    };
  };

  func requireFacultyOrAdmin(caller : Principal) {
    switch (ProfileLib.getUserRole(principalRoles, caller)) {
      case (#admin(_)) {};
      case (#faculty(_)) {};
      case (_) { Runtime.trap("Access denied: faculty or admin only") };
    };
  };

  // --- Department CRUD ---
  public query ({ caller }) func adminGetDepartments() : async [CourseTypes.Department] {
    CourseLib.listAllDepartments(departments);
  };

  public shared ({ caller }) func adminCreateDepartment(name : Text, code : Text, headOfDepartment : Text) : async CourseTypes.Department {
    requireAdmin(caller);
    let dept = CourseLib.createDepartment(departments, deptCounter.value, name, code, headOfDepartment);
    deptCounter.value += 1;
    dept;
  };

  public shared ({ caller }) func adminUpdateDepartment(id : Common.DepartmentId, dept : CourseTypes.Department) : async Bool {
    requireAdmin(caller);
    CourseLib.updateDepartment(departments, id, dept);
  };

  public shared ({ caller }) func adminDeleteDepartment(id : Common.DepartmentId) : async Bool {
    requireAdmin(caller);
    CourseLib.deleteDepartment(departments, id);
  };

  // --- Branch CRUD ---
  public query ({ caller }) func adminGetBranches() : async [CourseTypes.Branch] {
    CourseLib.listAllBranches(branches);
  };

  public shared ({ caller }) func adminCreateBranch(name : Text, code : Text, departmentId : Common.DepartmentId, totalSemesters : Nat) : async CourseTypes.Branch {
    requireAdmin(caller);
    let branch = CourseLib.createBranch(branches, branchCounter.value, name, code, departmentId, totalSemesters);
    branchCounter.value += 1;
    branch;
  };

  public shared ({ caller }) func adminUpdateBranch(id : Common.BranchId, branch : CourseTypes.Branch) : async Bool {
    requireAdmin(caller);
    CourseLib.updateBranch(branches, id, branch);
  };

  public shared ({ caller }) func adminDeleteBranch(id : Common.BranchId) : async Bool {
    requireAdmin(caller);
    CourseLib.deleteBranch(branches, id);
  };

  // --- Course CRUD ---
  public query ({ caller }) func adminGetCourses() : async [CourseTypes.Course] {
    CourseLib.listAllCourses(courses);
  };

  public query ({ caller }) func getStudentCourses(studentId : Common.StudentId) : async [CourseTypes.Course] {
    // Resolve student's branch + semester from their profile
    // For now return all courses; the frontend filters by branch/semester
    CourseLib.listAllCourses(courses);
  };

  public query ({ caller }) func getFacultySchedule(facultyId : Common.FacultyId) : async [CourseTypes.Course] {
    CourseLib.getCoursesByFaculty(courses, facultyId);
  };

  public shared ({ caller }) func adminCreateCourse(
    name : Text,
    code : Text,
    credits : Nat,
    branchId : Common.BranchId,
    semester : Nat,
    facultyId : Common.FacultyId,
    classroom : Text,
    timeSlot : CourseTypes.TimeSlot,
    dayOfWeek : CourseTypes.DayOfWeek,
  ) : async CourseTypes.Course {
    requireAdmin(caller);
    let course = CourseLib.createCourse(courses, courseCounter.value, name, code, credits, branchId, semester, facultyId, classroom, timeSlot, dayOfWeek);
    courseCounter.value += 1;
    course;
  };

  public shared ({ caller }) func adminUpdateCourse(id : Common.CourseId, course : CourseTypes.Course) : async Bool {
    requireAdmin(caller);
    CourseLib.updateCourse(courses, id, course);
  };

  public shared ({ caller }) func adminDeleteCourse(id : Common.CourseId) : async Bool {
    requireAdmin(caller);
    CourseLib.deleteCourse(courses, id);
  };

  // --- Classroom Schedule (timetable with conflict detection) ---
  public query ({ caller }) func adminGetTimetable() : async [CourseTypes.ClassroomSchedule] {
    CourseLib.listAllClassroomSchedules(classroomSchedules);
  };

  public shared ({ caller }) func adminCreateClassroomSchedule(
    courseId : Common.CourseId,
    facultyId : Common.FacultyId,
    classroomId : Text,
    dayOfWeek : CourseTypes.DayOfWeek,
    timeSlot : CourseTypes.TimeSlot,
  ) : async { #ok : CourseTypes.ClassroomSchedule; #conflict : Text } {
    requireAdmin(caller);
    let result = CourseLib.createClassroomSchedule(classroomSchedules, classroomScheduleCounter.value, courseId, facultyId, classroomId, dayOfWeek, timeSlot);
    switch (result) {
      case (#ok(_)) { classroomScheduleCounter.value += 1 };
      case (#conflict(_)) {};
    };
    result;
  };

  public shared ({ caller }) func adminDeleteClassroomSchedule(id : Common.ClassroomScheduleId) : async Bool {
    requireAdmin(caller);
    CourseLib.deleteClassroomSchedule(classroomSchedules, id);
  };

  // --- Exam Schedules ---
  public query ({ caller }) func adminGetExamSchedules() : async [CourseTypes.ExamSchedule] {
    CourseLib.listAllExamSchedules(examSchedules);
  };

  public shared ({ caller }) func adminCreateExamSchedule(
    examName : Text,
    courseId : Common.CourseId,
    date : Common.Timestamp,
    startTime : Text,
    endTime : Text,
    invigilatorId : Common.FacultyId,
    seatingPlan : Text,
  ) : async CourseTypes.ExamSchedule {
    requireAdmin(caller);
    let exam = CourseLib.createExamSchedule(examSchedules, examScheduleCounter.value, examName, courseId, date, startTime, endTime, invigilatorId, seatingPlan);
    examScheduleCounter.value += 1;
    exam;
  };

  public shared ({ caller }) func adminUpdateExamSchedule(id : Common.ExamScheduleId, schedule : CourseTypes.ExamSchedule) : async Bool {
    requireAdmin(caller);
    CourseLib.updateExamSchedule(examSchedules, id, schedule);
  };

  public shared ({ caller }) func adminDeleteExamSchedule(id : Common.ExamScheduleId) : async Bool {
    requireAdmin(caller);
    CourseLib.deleteExamSchedule(examSchedules, id);
  };

  // --- Syllabus Progress ---
  public query ({ caller }) func getSyllabusProgress(facultyId : Common.FacultyId, courseId : Common.CourseId) : async [CourseTypes.SyllabusProgress] {
    CourseLib.getSyllabusProgressByFacultyCourse(syllabusProgress, facultyId, courseId);
  };

  public shared ({ caller }) func upsertSyllabusProgress(
    facultyId : Common.FacultyId,
    courseId : Common.CourseId,
    unitId : Nat,
    unitName : Text,
    status : CourseTypes.SyllabusStatus,
    percentageCovered : Nat,
  ) : async CourseTypes.SyllabusProgress {
    // Only the faculty member for this course or an admin can update
    switch (ProfileLib.getUserRole(principalRoles, caller)) {
      case (#admin(_)) {};
      case (#faculty(myId)) {
        if (myId != facultyId) {
          Runtime.trap("Access denied: faculty can only update their own syllabus progress");
        };
      };
      case (_) { Runtime.trap("Access denied: only faculty or admins can update syllabus progress") };
    };
    let entry = CourseLib.upsertSyllabusProgress(syllabusProgress, syllabusProgressCounter.value, facultyId, courseId, unitId, unitName, status, percentageCovered);
    // Only increment counter if this was an insert (new id == counter)
    if (entry.id == syllabusProgressCounter.value) {
      syllabusProgressCounter.value += 1;
    };
    entry;
  };
};
