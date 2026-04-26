import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import Common "../types/common";
import ProfileTypes "../types/profiles";
import ProfileLib "../lib/profiles";
import AttendanceTypes "../types/attendance";
import AttendanceLib "../lib/attendance";

mixin (
  accessControlState : AccessControl.AccessControlState,
  principalRoles : ProfileLib.PrincipalRoleMap,
  students : ProfileLib.StudentProfileMap,
  attendanceRecords : AttendanceLib.AttendanceMap,
) {
  // Faculty only: get students who have attendance records in a specific course
  public query ({ caller }) func getFacultyStudentRoster(courseId : Common.CourseId) : async [ProfileTypes.StudentProfile] {
    switch (principalRoles.get(caller)) {
      case (?(#faculty _)) {};
      case (?(#admin _)) {};
      case _ { Runtime.trap("Access denied: faculty or admin only") };
    };
    // Collect unique student IDs that appear in attendance records for this course
    let courseAttendance = AttendanceLib.getAttendanceByCourse(attendanceRecords, courseId);
    var seen : [Common.StudentId] = [];
    var roster : [ProfileTypes.StudentProfile] = [];
    for (record in courseAttendance.values()) {
      let alreadySeen = seen.find(func(id) { id == record.studentId }) != null;
      if (not alreadySeen) {
        seen := seen.concat([record.studentId]);
        switch (students.get(record.studentId)) {
          case (?profile) {
            roster := roster.concat([profile]);
          };
          case null {};
        };
      };
    };
    roster;
  };
};
