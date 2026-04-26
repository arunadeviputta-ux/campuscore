import Map "mo:core/Map";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Common "../types/common";
import GradeTypes "../types/grades";

module {
  public type GradeMap = Map.Map<Common.GradeId, GradeTypes.Grade>;

  public func enterGrade(
    grades : GradeMap,
    counter : Nat,
    studentId : Common.StudentId,
    courseId : Common.CourseId,
    assessmentType : GradeTypes.AssessmentType,
    marks : Nat,
    maxMarks : Nat,
    enteredByFacultyId : Common.FacultyId,
    timestamp : Common.Timestamp,
  ) : GradeTypes.Grade {
    let grade : GradeTypes.Grade = {
      id = counter;
      studentId;
      courseId;
      assessmentType;
      marks;
      maxMarks;
      enteredByFacultyId;
      timestamp;
    };
    grades.add(counter, grade);
    grade;
  };

  public func getGrade(grades : GradeMap, id : Common.GradeId) : ?GradeTypes.Grade {
    grades.get(id);
  };

  public func updateGrade(grades : GradeMap, id : Common.GradeId, grade : GradeTypes.Grade) : Bool {
    switch (grades.get(id)) {
      case null { false };
      case (?_) {
        grades.add(id, grade);
        true;
      };
    };
  };

  public func deleteGrade(grades : GradeMap, id : Common.GradeId) : Bool {
    switch (grades.get(id)) {
      case null { false };
      case (?_) {
        grades.remove(id);
        true;
      };
    };
  };

  public func getStudentGrades(grades : GradeMap, studentId : Common.StudentId) : [GradeTypes.Grade] {
    grades.entries()
      .filter(func((_, g)) { g.studentId == studentId })
      .map(func((_, g)) { g })
      .toArray();
  };

  public func getStudentCourseGrades(grades : GradeMap, studentId : Common.StudentId, courseId : Common.CourseId) : [GradeTypes.Grade] {
    grades.entries()
      .filter(func((_, g)) { g.studentId == studentId and g.courseId == courseId })
      .map(func((_, g)) { g })
      .toArray();
  };

  public func getMarksByFacultyCourse(grades : GradeMap, facultyId : Common.FacultyId, courseId : Common.CourseId) : [GradeTypes.Grade] {
    grades.entries()
      .filter(func((_, g)) { g.enteredByFacultyId == facultyId and g.courseId == courseId })
      .map(func((_, g)) { g })
      .toArray();
  };

  public func getResultAnalysis(grades : GradeMap) : [GradeTypes.Grade] {
    grades.entries().map(func((_, g)) { g }).toArray();
  };

  // Seeds grades for 3 students × 3 courses: test (max 25), quiz (max 10), assignment (max 15)
  public func seedSampleData(grades : GradeMap, counter : Nat) : Nat {
    let now = Time.now();

    // (studentId, courseId, assessmentType, marks, maxMarks)
    let seed : [(Nat, Nat, GradeTypes.AssessmentType, Nat, Nat)] = [
      (1, 1, #test,       20, 25),
      (1, 1, #quiz,        8, 10),
      (1, 1, #assignment, 13, 15),
      (1, 2, #test,       18, 25),
      (1, 2, #quiz,        7, 10),
      (1, 2, #assignment, 14, 15),
      (1, 3, #test,       22, 25),
      (1, 3, #quiz,        9, 10),
      (1, 3, #assignment, 12, 15),
      (2, 1, #test,       15, 25),
      (2, 1, #quiz,        6, 10),
      (2, 1, #assignment, 11, 15),
      (2, 2, #test,       19, 25),
      (2, 2, #quiz,        8, 10),
      (2, 2, #assignment, 13, 15),
      (2, 3, #test,       21, 25),
      (2, 3, #quiz,        9, 10),
      (2, 3, #assignment, 14, 15),
      (3, 1, #test,       23, 25),
      (3, 1, #quiz,       10, 10),
      (3, 1, #assignment, 15, 15),
      (3, 2, #test,       17, 25),
      (3, 2, #quiz,        7, 10),
      (3, 2, #assignment, 12, 15),
      (3, 3, #test,       16, 25),
      (3, 3, #quiz,        6, 10),
      (3, 3, #assignment, 11, 15),
    ];

    var c = counter;
    for ((studentId, courseId, assessmentType, marks, maxMarks) in seed.values()) {
      let grade : GradeTypes.Grade = {
        id = c;
        studentId;
        courseId;
        assessmentType;
        marks;
        maxMarks;
        enteredByFacultyId = 1;
        timestamp = now;
      };
      grades.add(c, grade);
      c += 1;
    };
    c;
  };
};
