import Common "common";

module {
  public type AssessmentType = {
    #test;
    #quiz;
    #assignment;
    #final;
  };

  public type Grade = {
    id : Common.GradeId;
    studentId : Common.StudentId;
    courseId : Common.CourseId;
    assessmentType : AssessmentType;
    marks : Nat;
    maxMarks : Nat;
    enteredByFacultyId : Common.FacultyId;
    timestamp : Common.Timestamp;
  };
};
