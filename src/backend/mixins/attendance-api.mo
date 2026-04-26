import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import AccessControl "mo:caffeineai-authorization/access-control";
import Common "../types/common";
import AttendanceTypes "../types/attendance";
import AttendanceLib "../lib/attendance";
import ProfileLib "../lib/profiles";

mixin (
  accessControlState : AccessControl.AccessControlState,
  principalRoles : ProfileLib.PrincipalRoleMap,
  attendanceRecords : AttendanceLib.AttendanceMap,
  attendanceCounter : Common.Counter,
) {
  // Student: view own attendance
  public query ({ caller }) func getMyAttendance() : async [AttendanceTypes.AttendanceRecord] {
    switch (principalRoles.get(caller)) {
      case (?(#student sid)) { AttendanceLib.getStudentAttendance(attendanceRecords, sid) };
      case _ { Runtime.trap("Caller is not a student") };
    };
  };

  // Faculty/Admin: view attendance for a specific student
  public query ({ caller }) func getStudentAttendance(studentId : Common.StudentId) : async [AttendanceTypes.AttendanceRecord] {
    switch (principalRoles.get(caller)) {
      case (?(#faculty _)) {};
      case (?(#admin _)) {};
      case _ { Runtime.trap("Access denied: faculty or admin only") };
    };
    AttendanceLib.getStudentAttendance(attendanceRecords, studentId);
  };

  // Faculty/Admin: view per-student per-course attendance
  public query ({ caller }) func getStudentCourseAttendance(studentId : Common.StudentId, courseId : Common.CourseId) : async [AttendanceTypes.AttendanceRecord] {
    switch (principalRoles.get(caller)) {
      case (?(#faculty _)) {};
      case (?(#admin _)) {};
      case _ { Runtime.trap("Access denied: faculty or admin only") };
    };
    AttendanceLib.getStudentCourseAttendance(attendanceRecords, studentId, courseId);
  };

  // Returns attendance percentage per course for a student
  public query ({ caller }) func getStudentAttendanceSummary(studentId : Common.StudentId) : async [(Common.CourseId, Nat)] {
    switch (principalRoles.get(caller)) {
      case (?(#student sid)) {
        if (sid != studentId) { Runtime.trap("Access denied: can only view own summary") };
      };
      case (?(#faculty _)) {};
      case (?(#admin _)) {};
      case _ { Runtime.trap("Access denied") };
    };
    let records = AttendanceLib.getStudentAttendance(attendanceRecords, studentId);
    // Group by courseId
    var courseMap : [(Common.CourseId, Nat, Nat)] = [];
    for (r in records.values()) {
      let existing = courseMap.find(func((cid, _, _)) { cid == r.courseId });
      switch (existing) {
        case null {
          let present : Nat = if (r.status == #present or r.status == #late) 1 else 0;
          courseMap := courseMap.concat([(r.courseId, present, 1)]);
        };
        case (?(cid, presentCount, total)) {
          let newPresent = presentCount + (if (r.status == #present or r.status == #late) 1 else 0);
          courseMap := courseMap.values().map(func((c, p, t)) {
            if (c == cid) (c, newPresent, total + 1) else (c, p, t)
          }).toArray();
        };
      };
    };
    courseMap.values().map(func((cid, present, total)) {
      let pct : Nat = if (total == 0) 0 else (present * 100) / total;
      (cid, pct)
    }).toArray();
  };

  // Faculty: view by course they teach
  public query ({ caller }) func getAttendanceByFacultyCourse(facultyId : Common.FacultyId, courseId : Common.CourseId) : async [AttendanceTypes.AttendanceRecord] {
    switch (principalRoles.get(caller)) {
      case (?(#faculty fid)) {
        if (fid != facultyId) { Runtime.trap("Access denied: can only view own course attendance") };
      };
      case (?(#admin _)) {};
      case _ { Runtime.trap("Access denied: faculty or admin only") };
    };
    AttendanceLib.getAttendanceByFacultyCourse(attendanceRecords, facultyId, courseId);
  };

  // Admin: full report
  public query ({ caller }) func adminGetAttendanceReport() : async [AttendanceTypes.AttendanceRecord] {
    switch (principalRoles.get(caller)) {
      case (?(#admin _)) {};
      case _ { Runtime.trap("Access denied: admin only") };
    };
    AttendanceLib.getAttendanceReport(attendanceRecords);
  };

  // Faculty or Admin: mark attendance
  public shared ({ caller }) func markAttendance(
    studentId : Common.StudentId,
    courseId : Common.CourseId,
    date : Common.Timestamp,
    status : AttendanceTypes.AttendanceStatus,
    markedByFacultyId : Common.FacultyId,
  ) : async AttendanceTypes.AttendanceRecord {
    switch (principalRoles.get(caller)) {
      case (?(#faculty _)) {};
      case (?(#admin _)) {};
      case _ { Runtime.trap("Access denied: faculty or admin only") };
    };
    let record = AttendanceLib.markAttendance(attendanceRecords, attendanceCounter.value, studentId, courseId, date, status, markedByFacultyId);
    attendanceCounter.value += 1;
    record;
  };

  public shared ({ caller }) func updateAttendanceRecord(id : Common.AttendanceId, record : AttendanceTypes.AttendanceRecord) : async Bool {
    switch (principalRoles.get(caller)) {
      case (?(#faculty _)) {};
      case (?(#admin _)) {};
      case _ { Runtime.trap("Access denied: faculty or admin only") };
    };
    AttendanceLib.updateAttendanceRecord(attendanceRecords, id, record);
  };

  public shared ({ caller }) func deleteAttendanceRecord(id : Common.AttendanceId) : async Bool {
    switch (principalRoles.get(caller)) {
      case (?(#admin _)) {};
      case _ { Runtime.trap("Access denied: admin only") };
    };
    AttendanceLib.deleteAttendanceRecord(attendanceRecords, id);
  };
};
