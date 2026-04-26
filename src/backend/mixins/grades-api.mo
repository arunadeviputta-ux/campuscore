import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Array "mo:core/Array";
import Nat "mo:core/Nat";
import AccessControl "mo:caffeineai-authorization/access-control";
import Common "../types/common";
import GradeTypes "../types/grades";
import GradeLib "../lib/grades";
import ProfileLib "../lib/profiles";

mixin (
  accessControlState : AccessControl.AccessControlState,
  principalRoles : ProfileLib.PrincipalRoleMap,
  grades : GradeLib.GradeMap,
  gradeCounter : Common.Counter,
) {
  // Student: view own grades
  public query ({ caller }) func getMyGrades() : async [GradeTypes.Grade] {
    switch (principalRoles.get(caller)) {
      case (?(#student sid)) { GradeLib.getStudentGrades(grades, sid) };
      case _ { Runtime.trap("Caller is not a student") };
    };
  };

  // Faculty/Admin: view grades for a student
  public query ({ caller }) func getStudentGrades(studentId : Common.StudentId) : async [GradeTypes.Grade] {
    switch (principalRoles.get(caller)) {
      case (?(#faculty _)) {};
      case (?(#admin _)) {};
      case _ { Runtime.trap("Access denied: faculty or admin only") };
    };
    GradeLib.getStudentGrades(grades, studentId);
  };

  // Faculty/Admin: view grades for student in a specific course
  public query ({ caller }) func getStudentCourseGrades(studentId : Common.StudentId, courseId : Common.CourseId) : async [GradeTypes.Grade] {
    switch (principalRoles.get(caller)) {
      case (?(#faculty _)) {};
      case (?(#admin _)) {};
      case _ { Runtime.trap("Access denied: faculty or admin only") };
    };
    GradeLib.getStudentCourseGrades(grades, studentId, courseId);
  };

  // Faculty: view marks they entered for a course
  public query ({ caller }) func getMarksByFacultyCourse(courseId : Common.CourseId) : async [GradeTypes.Grade] {
    switch (principalRoles.get(caller)) {
      case (?(#faculty fid)) { GradeLib.getMarksByFacultyCourse(grades, fid, courseId) };
      case (?(#admin _)) { GradeLib.getResultAnalysis(grades) };
      case _ { Runtime.trap("Access denied: faculty or admin only") };
    };
  };

  // Admin: full result analysis
  public query ({ caller }) func adminGetResultAnalysis() : async [GradeTypes.Grade] {
    switch (principalRoles.get(caller)) {
      case (?(#admin _)) {};
      case _ { Runtime.trap("Access denied: admin only") };
    };
    GradeLib.getResultAnalysis(grades);
  };

  // Student: calculate CGPA based on all final grades
  public query ({ caller }) func calculateCGPA(studentId : Common.StudentId) : async Float {
    switch (principalRoles.get(caller)) {
      case (?(#student sid)) {
        if (sid != studentId) { Runtime.trap("Access denied: can only view own CGPA") };
      };
      case (?(#faculty _)) {};
      case (?(#admin _)) {};
      case _ { Runtime.trap("Access denied") };
    };
    let studentGrades = GradeLib.getStudentGrades(grades, studentId);
    let finals = studentGrades.filter(func(g) { g.assessmentType == #final });
    if (finals.size() == 0) { return 0.0 };
    let totalPercent = finals.foldLeft(
      0.0,
      func(acc : Float, g : GradeTypes.Grade) : Float {
        acc + (g.marks.toFloat() / g.maxMarks.toFloat()) * 10.0
      }
    );
    totalPercent / finals.size().toFloat();
  };

  // Faculty: enter a grade
  public shared ({ caller }) func enterGrade(
    studentId : Common.StudentId,
    courseId : Common.CourseId,
    assessmentType : GradeTypes.AssessmentType,
    marks : Nat,
    maxMarks : Nat,
    enteredByFacultyId : Common.FacultyId,
    timestamp : Common.Timestamp,
  ) : async GradeTypes.Grade {
    switch (principalRoles.get(caller)) {
      case (?(#faculty _)) {};
      case (?(#admin _)) {};
      case _ { Runtime.trap("Access denied: faculty or admin only") };
    };
    let grade = GradeLib.enterGrade(grades, gradeCounter.value, studentId, courseId, assessmentType, marks, maxMarks, enteredByFacultyId, timestamp);
    gradeCounter.value += 1;
    grade;
  };

  // Faculty: submit final grades for a course (batch)
  public shared ({ caller }) func submitFinalGrades(
    courseId : Common.CourseId,
    gradeInputs : [{ studentId : Common.StudentId; marks : Nat; maxMarks : Nat }],
  ) : async [GradeTypes.Grade] {
    let facultyId = switch (principalRoles.get(caller)) {
      case (?(#faculty fid)) { fid };
      case _ { Runtime.trap("Access denied: faculty only") };
    };
    let now = Time.now();
    var submitted : [GradeTypes.Grade] = [];
    for (input in gradeInputs.values()) {
      let grade = GradeLib.enterGrade(grades, gradeCounter.value, input.studentId, courseId, #final, input.marks, input.maxMarks, facultyId, now);
      gradeCounter.value += 1;
      submitted := submitted.concat([grade]);
    };
    submitted;
  };

  public shared ({ caller }) func updateGrade(id : Common.GradeId, grade : GradeTypes.Grade) : async Bool {
    switch (principalRoles.get(caller)) {
      case (?(#faculty _)) {};
      case (?(#admin _)) {};
      case _ { Runtime.trap("Access denied: faculty or admin only") };
    };
    GradeLib.updateGrade(grades, id, grade);
  };

  public shared ({ caller }) func deleteGrade(id : Common.GradeId) : async Bool {
    switch (principalRoles.get(caller)) {
      case (?(#admin _)) {};
      case _ { Runtime.trap("Access denied: admin only") };
    };
    GradeLib.deleteGrade(grades, id);
  };
};
