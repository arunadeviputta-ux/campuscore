import Map "mo:core/Map";
import Common "../types/common";
import CourseTypes "../types/courses";

module {
  public type DepartmentMap = Map.Map<Common.DepartmentId, CourseTypes.Department>;
  public type BranchMap = Map.Map<Common.BranchId, CourseTypes.Branch>;
  public type CourseMap = Map.Map<Common.CourseId, CourseTypes.Course>;
  public type ClassroomScheduleMap = Map.Map<Common.ClassroomScheduleId, CourseTypes.ClassroomSchedule>;
  public type ExamScheduleMap = Map.Map<Common.ExamScheduleId, CourseTypes.ExamSchedule>;
  public type SyllabusProgressMap = Map.Map<Common.SyllabusProgressId, CourseTypes.SyllabusProgress>;

  // Department CRUD
  public func createDepartment(departments : DepartmentMap, counter : Nat, name : Text, code : Text, headOfDepartment : Text) : CourseTypes.Department {
    let dept : CourseTypes.Department = { id = counter; name; code; headOfDepartment };
    departments.add(counter, dept);
    dept;
  };

  public func getDepartment(departments : DepartmentMap, id : Common.DepartmentId) : ?CourseTypes.Department {
    departments.get(id);
  };

  public func updateDepartment(departments : DepartmentMap, id : Common.DepartmentId, dept : CourseTypes.Department) : Bool {
    switch (departments.get(id)) {
      case null { false };
      case (?_) {
        departments.add(id, dept);
        true;
      };
    };
  };

  public func deleteDepartment(departments : DepartmentMap, id : Common.DepartmentId) : Bool {
    switch (departments.get(id)) {
      case null { false };
      case (?_) {
        departments.remove(id);
        true;
      };
    };
  };

  public func listAllDepartments(departments : DepartmentMap) : [CourseTypes.Department] {
    departments.values().toArray();
  };

  // Branch CRUD
  public func createBranch(branches : BranchMap, counter : Nat, name : Text, code : Text, departmentId : Common.DepartmentId, totalSemesters : Nat) : CourseTypes.Branch {
    let branch : CourseTypes.Branch = { id = counter; name; code; departmentId; totalSemesters };
    branches.add(counter, branch);
    branch;
  };

  public func getBranch(branches : BranchMap, id : Common.BranchId) : ?CourseTypes.Branch {
    branches.get(id);
  };

  public func updateBranch(branches : BranchMap, id : Common.BranchId, branch : CourseTypes.Branch) : Bool {
    switch (branches.get(id)) {
      case null { false };
      case (?_) {
        branches.add(id, branch);
        true;
      };
    };
  };

  public func deleteBranch(branches : BranchMap, id : Common.BranchId) : Bool {
    switch (branches.get(id)) {
      case null { false };
      case (?_) {
        branches.remove(id);
        true;
      };
    };
  };

  public func listAllBranches(branches : BranchMap) : [CourseTypes.Branch] {
    branches.values().toArray();
  };

  // Course CRUD
  public func createCourse(
    courses : CourseMap,
    counter : Nat,
    name : Text,
    code : Text,
    credits : Nat,
    branchId : Common.BranchId,
    semester : Nat,
    facultyId : Common.FacultyId,
    classroom : Text,
    timeSlot : CourseTypes.TimeSlot,
    dayOfWeek : CourseTypes.DayOfWeek,
  ) : CourseTypes.Course {
    let course : CourseTypes.Course = {
      id = counter;
      name;
      code;
      credits;
      branchId;
      semester;
      facultyId;
      classroom;
      timeSlot;
      dayOfWeek;
    };
    courses.add(counter, course);
    course;
  };

  public func getCourse(courses : CourseMap, id : Common.CourseId) : ?CourseTypes.Course {
    courses.get(id);
  };

  public func updateCourse(courses : CourseMap, id : Common.CourseId, course : CourseTypes.Course) : Bool {
    switch (courses.get(id)) {
      case null { false };
      case (?_) {
        courses.add(id, course);
        true;
      };
    };
  };

  public func deleteCourse(courses : CourseMap, id : Common.CourseId) : Bool {
    switch (courses.get(id)) {
      case null { false };
      case (?_) {
        courses.remove(id);
        true;
      };
    };
  };

  public func listAllCourses(courses : CourseMap) : [CourseTypes.Course] {
    courses.values().toArray();
  };

  public func getCoursesByBranchAndSemester(courses : CourseMap, branchId : Common.BranchId, semester : Nat) : [CourseTypes.Course] {
    courses.values().filter(func(c) { c.branchId == branchId and c.semester == semester }).toArray();
  };

  public func getCoursesByFaculty(courses : CourseMap, facultyId : Common.FacultyId) : [CourseTypes.Course] {
    courses.values().filter(func(c) { c.facultyId == facultyId }).toArray();
  };

  // Classroom Schedule CRUD (with conflict detection)
  func dayEqual(a : CourseTypes.DayOfWeek, b : CourseTypes.DayOfWeek) : Bool {
    switch (a, b) {
      case (#monday, #monday) { true };
      case (#tuesday, #tuesday) { true };
      case (#wednesday, #wednesday) { true };
      case (#thursday, #thursday) { true };
      case (#friday, #friday) { true };
      case (#saturday, #saturday) { true };
      case (_) { false };
    };
  };

  public func createClassroomSchedule(
    schedules : ClassroomScheduleMap,
    counter : Nat,
    courseId : Common.CourseId,
    facultyId : Common.FacultyId,
    classroomId : Text,
    dayOfWeek : CourseTypes.DayOfWeek,
    timeSlot : CourseTypes.TimeSlot,
  ) : { #ok : CourseTypes.ClassroomSchedule; #conflict : Text } {
    // Check for conflict: same classroom, same day, overlapping time
    let conflict = schedules.values().find(func(s) {
      s.classroomId == classroomId and
      dayEqual(s.dayOfWeek, dayOfWeek) and
      s.timeSlot.startTime == timeSlot.startTime and
      s.timeSlot.endTime == timeSlot.endTime
    });
    switch (conflict) {
      case (?c) {
        #conflict("Classroom " # classroomId # " is already booked on this day and time slot");
      };
      case null {
        let sched : CourseTypes.ClassroomSchedule = {
          id = counter;
          courseId;
          facultyId;
          classroomId;
          dayOfWeek;
          timeSlot;
        };
        schedules.add(counter, sched);
        #ok(sched);
      };
    };
  };

  public func getClassroomSchedule(schedules : ClassroomScheduleMap, id : Common.ClassroomScheduleId) : ?CourseTypes.ClassroomSchedule {
    schedules.get(id);
  };

  public func listAllClassroomSchedules(schedules : ClassroomScheduleMap) : [CourseTypes.ClassroomSchedule] {
    schedules.values().toArray();
  };

  public func deleteClassroomSchedule(schedules : ClassroomScheduleMap, id : Common.ClassroomScheduleId) : Bool {
    switch (schedules.get(id)) {
      case null { false };
      case (?_) {
        schedules.remove(id);
        true;
      };
    };
  };

  // Exam Schedule CRUD
  public func createExamSchedule(
    examSchedules : ExamScheduleMap,
    counter : Nat,
    examName : Text,
    courseId : Common.CourseId,
    date : Common.Timestamp,
    startTime : Text,
    endTime : Text,
    invigilatorId : Common.FacultyId,
    seatingPlan : Text,
  ) : CourseTypes.ExamSchedule {
    let exam : CourseTypes.ExamSchedule = {
      id = counter;
      examName;
      courseId;
      date;
      startTime;
      endTime;
      invigilatorId;
      seatingPlan;
    };
    examSchedules.add(counter, exam);
    exam;
  };

  public func getExamSchedule(examSchedules : ExamScheduleMap, id : Common.ExamScheduleId) : ?CourseTypes.ExamSchedule {
    examSchedules.get(id);
  };

  public func updateExamSchedule(examSchedules : ExamScheduleMap, id : Common.ExamScheduleId, schedule : CourseTypes.ExamSchedule) : Bool {
    switch (examSchedules.get(id)) {
      case null { false };
      case (?_) {
        examSchedules.add(id, schedule);
        true;
      };
    };
  };

  public func deleteExamSchedule(examSchedules : ExamScheduleMap, id : Common.ExamScheduleId) : Bool {
    switch (examSchedules.get(id)) {
      case null { false };
      case (?_) {
        examSchedules.remove(id);
        true;
      };
    };
  };

  public func listAllExamSchedules(examSchedules : ExamScheduleMap) : [CourseTypes.ExamSchedule] {
    examSchedules.values().toArray();
  };

  // Syllabus Progress CRUD
  public func upsertSyllabusProgress(
    syllabusProgress : SyllabusProgressMap,
    counter : Nat,
    facultyId : Common.FacultyId,
    courseId : Common.CourseId,
    unitId : Nat,
    unitName : Text,
    status : CourseTypes.SyllabusStatus,
    percentageCovered : Nat,
  ) : CourseTypes.SyllabusProgress {
    // Try to find existing entry for same faculty+course+unit
    let existing = syllabusProgress.entries().find(func((k, v)) {
      v.facultyId == facultyId and v.courseId == courseId and v.unitId == unitId
    });
    switch (existing) {
      case (?(existingId, _)) {
        let updated : CourseTypes.SyllabusProgress = {
          id = existingId;
          facultyId;
          courseId;
          unitId;
          unitName;
          status;
          percentageCovered;
        };
        syllabusProgress.add(existingId, updated);
        updated;
      };
      case null {
        let entry : CourseTypes.SyllabusProgress = {
          id = counter;
          facultyId;
          courseId;
          unitId;
          unitName;
          status;
          percentageCovered;
        };
        syllabusProgress.add(counter, entry);
        entry;
      };
    };
  };

  public func getSyllabusProgressByFacultyCourse(syllabusProgress : SyllabusProgressMap, facultyId : Common.FacultyId, courseId : Common.CourseId) : [CourseTypes.SyllabusProgress] {
    syllabusProgress.values().filter(func(s) { s.facultyId == facultyId and s.courseId == courseId }).toArray();
  };

  public func seedSampleData(
    departments : DepartmentMap,
    branches : BranchMap,
    courses : CourseMap,
    deptCounter : Nat,
    branchCounter : Nat,
    courseCounter : Nat,
  ) : (Nat, Nat, Nat) {
    // 2 departments
    let _d1 = createDepartment(departments, deptCounter, "Computer Science", "CS", "Dr. Rajiv Kumar");
    let _d2 = createDepartment(departments, deptCounter + 1, "Mechanical Engineering", "ME", "Dr. Pradeep Singh");

    // 2 branches
    let _b1 = createBranch(branches, branchCounter, "Computer Science B.Tech", "CS-BTECH", deptCounter, 8);
    let _b2 = createBranch(branches, branchCounter + 1, "Mechanical Engineering B.Tech", "ME-BTECH", deptCounter + 1, 8);

    // 3 courses
    let _c1 = createCourse(
      courses,
      courseCounter,
      "Data Structures",
      "CS301",
      4,
      branchCounter,
      3,
      0,
      "Room A101",
      { startTime = "09:00"; endTime = "10:00" },
      #monday,
    );
    let _c2 = createCourse(
      courses,
      courseCounter + 1,
      "Algorithms",
      "CS302",
      4,
      branchCounter,
      3,
      0,
      "Room A102",
      { startTime = "10:00"; endTime = "11:00" },
      #tuesday,
    );
    let _c3 = createCourse(
      courses,
      courseCounter + 2,
      "Thermodynamics",
      "ME201",
      3,
      branchCounter + 1,
      3,
      1,
      "Room B201",
      { startTime = "11:00"; endTime = "12:00" },
      #wednesday,
    );

    (deptCounter + 2, branchCounter + 2, courseCounter + 3);
  };
};
