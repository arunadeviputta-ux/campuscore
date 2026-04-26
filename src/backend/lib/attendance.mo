import Map "mo:core/Map";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Common "../types/common";
import AttendanceTypes "../types/attendance";

module {
  public type AttendanceMap = Map.Map<Common.AttendanceId, AttendanceTypes.AttendanceRecord>;

  public func markAttendance(
    records : AttendanceMap,
    counter : Nat,
    studentId : Common.StudentId,
    courseId : Common.CourseId,
    date : Common.Timestamp,
    status : AttendanceTypes.AttendanceStatus,
    markedByFacultyId : Common.FacultyId,
  ) : AttendanceTypes.AttendanceRecord {
    let record : AttendanceTypes.AttendanceRecord = {
      id = counter;
      studentId;
      courseId;
      date;
      status;
      markedByFacultyId;
    };
    records.add(counter, record);
    record;
  };

  public func getAttendanceRecord(records : AttendanceMap, id : Common.AttendanceId) : ?AttendanceTypes.AttendanceRecord {
    records.get(id);
  };

  public func updateAttendanceRecord(records : AttendanceMap, id : Common.AttendanceId, record : AttendanceTypes.AttendanceRecord) : Bool {
    switch (records.get(id)) {
      case null { false };
      case (?_) {
        records.add(id, record);
        true;
      };
    };
  };

  public func deleteAttendanceRecord(records : AttendanceMap, id : Common.AttendanceId) : Bool {
    switch (records.get(id)) {
      case null { false };
      case (?_) {
        records.remove(id);
        true;
      };
    };
  };

  public func getStudentAttendance(records : AttendanceMap, studentId : Common.StudentId) : [AttendanceTypes.AttendanceRecord] {
    records.entries()
      .filter(func((_, r)) { r.studentId == studentId })
      .map(func((_, r)) { r })
      .toArray();
  };

  public func getStudentCourseAttendance(records : AttendanceMap, studentId : Common.StudentId, courseId : Common.CourseId) : [AttendanceTypes.AttendanceRecord] {
    records.entries()
      .filter(func((_, r)) { r.studentId == studentId and r.courseId == courseId })
      .map(func((_, r)) { r })
      .toArray();
  };

  public func getAttendanceByCourse(records : AttendanceMap, courseId : Common.CourseId) : [AttendanceTypes.AttendanceRecord] {
    records.entries()
      .filter(func((_, r)) { r.courseId == courseId })
      .map(func((_, r)) { r })
      .toArray();
  };

  public func getAttendanceByFacultyCourse(records : AttendanceMap, facultyId : Common.FacultyId, courseId : Common.CourseId) : [AttendanceTypes.AttendanceRecord] {
    records.entries()
      .filter(func((_, r)) { r.markedByFacultyId == facultyId and r.courseId == courseId })
      .map(func((_, r)) { r })
      .toArray();
  };

  public func getAttendanceReport(records : AttendanceMap) : [AttendanceTypes.AttendanceRecord] {
    records.entries().map(func((_, r)) { r }).toArray();
  };

  // Seeds ~15 records for 3 students (IDs 1,2,3) across 3 courses (IDs 1,2,3)
  // spanning the last 30 days with a mix of statuses.
  public func seedSampleData(records : AttendanceMap, counter : Nat) : Nat {
    let now = Time.now();
    let day : Int = 86_400_000_000_000; // 1 day in nanoseconds

    // (studentId, courseId, daysAgo, status)
    let seed : [(Nat, Nat, Int, AttendanceTypes.AttendanceStatus)] = [
      (1, 1, 1,  #present),
      (1, 1, 8,  #absent),
      (1, 2, 2,  #present),
      (1, 2, 15, #late),
      (1, 3, 3,  #present),
      (2, 1, 1,  #present),
      (2, 1, 10, #late),
      (2, 2, 2,  #absent),
      (2, 2, 20, #present),
      (2, 3, 5,  #present),
      (3, 1, 3,  #present),
      (3, 2, 7,  #present),
      (3, 2, 28, #absent),
      (3, 3, 4,  #late),
      (3, 3, 25, #present),
    ];

    var c = counter;
    for ((studentId, courseId, daysAgo, status) in seed.values()) {
      let record : AttendanceTypes.AttendanceRecord = {
        id = c;
        studentId;
        courseId;
        date = now - daysAgo * day;
        status;
        markedByFacultyId = 1;
      };
      records.add(c, record);
      c += 1;
    };
    c;
  };
};
