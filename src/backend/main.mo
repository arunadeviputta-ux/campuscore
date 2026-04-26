import Map "mo:core/Map";
import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import Common "types/common";
import ProfileLib "lib/profiles";
import CourseLib "lib/courses";
import AttendanceLib "lib/attendance";
import GradeLib "lib/grades";
import FeeLib "lib/fees";
import ProfilesMixin "mixins/profiles-api";
import CoursesMixin "mixins/courses-api";
import AttendanceMixin "mixins/attendance-api";
import GradesMixin "mixins/grades-api";
import FeesMixin "mixins/fees-api";
import FacultyMixin "mixins/faculty-api";

actor {
  // Authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Role mapping
  let principalRoles : ProfileLib.PrincipalRoleMap = Map.empty();

  // Profile state
  let students : ProfileLib.StudentProfileMap = Map.empty();
  let faculty : ProfileLib.FacultyProfileMap = Map.empty();
  let admins : ProfileLib.AdminMap = Map.empty();
  let studentCounter : Common.Counter = { var value = 0 };
  let facultyCounter : Common.Counter = { var value = 0 };
  let adminCounter : Common.Counter = { var value = 0 };

  // Course / curriculum state
  let departments : CourseLib.DepartmentMap = Map.empty();
  let branches : CourseLib.BranchMap = Map.empty();
  let courses : CourseLib.CourseMap = Map.empty();
  let classroomSchedules : CourseLib.ClassroomScheduleMap = Map.empty();
  let examSchedules : CourseLib.ExamScheduleMap = Map.empty();
  let syllabusProgress : CourseLib.SyllabusProgressMap = Map.empty();
  let deptCounter : Common.Counter = { var value = 0 };
  let branchCounter : Common.Counter = { var value = 0 };
  let courseCounter : Common.Counter = { var value = 0 };
  let classroomScheduleCounter : Common.Counter = { var value = 0 };
  let examScheduleCounter : Common.Counter = { var value = 0 };
  let syllabusProgressCounter : Common.Counter = { var value = 0 };

  // Attendance state
  let attendanceRecords : AttendanceLib.AttendanceMap = Map.empty();
  let attendanceCounter : Common.Counter = { var value = 0 };

  // Grades state
  let grades : GradeLib.GradeMap = Map.empty();
  let gradeCounter : Common.Counter = { var value = 0 };

  // Fees state
  let feeRecords : FeeLib.FeeRecordMap = Map.empty();
  let payments : FeeLib.PaymentMap = Map.empty();
  let feeCounter : Common.Counter = { var value = 0 };
  let paymentCounter : Common.Counter = { var value = 0 };

  // Mixin includes
  include ProfilesMixin(
    accessControlState,
    students,
    faculty,
    admins,
    principalRoles,
    studentCounter,
    facultyCounter,
    adminCounter,
  );

  include CoursesMixin(
    accessControlState,
    principalRoles,
    departments,
    branches,
    courses,
    classroomSchedules,
    examSchedules,
    syllabusProgress,
    deptCounter,
    branchCounter,
    courseCounter,
    classroomScheduleCounter,
    examScheduleCounter,
    syllabusProgressCounter,
  );

  include AttendanceMixin(
    accessControlState,
    principalRoles,
    attendanceRecords,
    attendanceCounter,
  );

  include GradesMixin(
    accessControlState,
    principalRoles,
    grades,
    gradeCounter,
  );

  include FeesMixin(
    accessControlState,
    principalRoles,
    feeRecords,
    payments,
    feeCounter,
    paymentCounter,
  );

  include FacultyMixin(
    accessControlState,
    principalRoles,
    students,
    attendanceRecords,
  );
};
