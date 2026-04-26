import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Timestamp = bigint;
export interface EmergencyContact {
    relation: string;
    name: string;
    phone: string;
}
export type DepartmentId = bigint;
export type ClassroomScheduleId = bigint;
export type AttendanceId = bigint;
export interface PaymentTransaction {
    id: PaymentId;
    status: PaymentStatus;
    method: PaymentMethod;
    studentId: StudentId;
    receiptUrl: string;
    date: Timestamp;
    referenceId: string;
    amount: bigint;
    feeRecordId: FeeRecordId;
}
export interface Course {
    id: CourseId;
    facultyId: FacultyId;
    credits: bigint;
    semester: bigint;
    code: string;
    dayOfWeek: DayOfWeek;
    name: string;
    branchId: BranchId;
    timeSlot: TimeSlot;
    classroom: string;
}
export interface Grade {
    id: GradeId;
    marks: bigint;
    studentId: StudentId;
    enteredByFacultyId: FacultyId;
    assessmentType: AssessmentType;
    timestamp: Timestamp;
    maxMarks: bigint;
    courseId: CourseId;
}
export interface FeeRecord {
    id: FeeRecordId;
    status: FeeStatus;
    studentId: StudentId;
    feeType: FeeType;
    dueDate: Timestamp;
    paidAmount: bigint;
    amount: bigint;
}
export type FacultyId = bigint;
export type GradeId = bigint;
export type CourseId = bigint;
export type FeeRecordId = bigint;
export interface ContactDetails {
    city: string;
    address: string;
    phone: string;
}
export interface AttendanceRecord {
    id: AttendanceId;
    status: AttendanceStatus;
    studentId: StudentId;
    date: Timestamp;
    courseId: CourseId;
    markedByFacultyId: FacultyId;
}
export interface TimeSlot {
    startTime: string;
    endTime: string;
}
export interface ClassroomSchedule {
    id: ClassroomScheduleId;
    classroomId: string;
    facultyId: FacultyId;
    dayOfWeek: DayOfWeek;
    courseId: CourseId;
    timeSlot: TimeSlot;
}
export type SyllabusProgressId = bigint;
export type UserRole = {
    __kind__: "admin";
    admin: bigint;
} | {
    __kind__: "unassigned";
    unassigned: null;
} | {
    __kind__: "faculty";
    faculty: FacultyId;
} | {
    __kind__: "student";
    student: StudentId;
};
export type StudentId = bigint;
export type ExamScheduleId = bigint;
export interface ExamSchedule {
    id: ExamScheduleId;
    startTime: string;
    seatingPlan: string;
    endTime: string;
    date: Timestamp;
    examName: string;
    invigilatorId: FacultyId;
    courseId: CourseId;
}
export type UserId = Principal;
export interface StudentProfile {
    id: StudentId;
    principal: UserId;
    enrollmentId: string;
    admissionDate: Timestamp;
    name: string;
    emergencyContact: EmergencyContact;
    photoUrl: string;
    enrollmentStatus: EnrollmentStatus;
    email: string;
    branchId: BranchId;
    currentSemester: bigint;
    contactDetails: ContactDetails;
}
export interface Department {
    id: DepartmentId;
    headOfDepartment: string;
    code: string;
    name: string;
}
export type BranchId = bigint;
export type PaymentId = bigint;
export interface SyllabusProgress {
    id: SyllabusProgressId;
    status: SyllabusStatus;
    facultyId: FacultyId;
    unitId: bigint;
    percentageCovered: bigint;
    courseId: CourseId;
    unitName: string;
}
export interface Branch {
    id: BranchId;
    code: string;
    name: string;
    totalSemesters: bigint;
    departmentId: DepartmentId;
}
export interface FacultyProfile {
    id: FacultyId;
    principal: UserId;
    assignedCourses: Array<CourseId>;
    name: string;
    designation: string;
    email: string;
    departmentId: DepartmentId;
}
export enum AssessmentType {
    final_ = "final",
    assignment = "assignment",
    quiz = "quiz",
    test = "test"
}
export enum AttendanceStatus {
    present = "present",
    late = "late",
    absent = "absent"
}
export enum DayOfWeek {
    tuesday = "tuesday",
    wednesday = "wednesday",
    saturday = "saturday",
    thursday = "thursday",
    friday = "friday",
    monday = "monday"
}
export enum EnrollmentStatus {
    active = "active",
    inactive = "inactive",
    graduated = "graduated",
    suspended = "suspended"
}
export enum FeeStatus {
    pending = "pending",
    paid = "paid",
    overdue = "overdue"
}
export enum FeeType {
    library = "library",
    tuition = "tuition",
    hostel = "hostel"
}
export enum PaymentMethod {
    upi = "upi",
    card = "card",
    cash = "cash",
    netBanking = "netBanking"
}
export enum PaymentStatus {
    pending = "pending",
    success = "success",
    failed = "failed"
}
export enum SyllabusStatus {
    pending = "pending",
    completed = "completed",
    inProgress = "inProgress"
}
export enum UserRole__1 {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    adminCreateBranch(name: string, code: string, departmentId: DepartmentId, totalSemesters: bigint): Promise<Branch>;
    adminCreateClassroomSchedule(courseId: CourseId, facultyId: FacultyId, classroomId: string, dayOfWeek: DayOfWeek, timeSlot: TimeSlot): Promise<{
        __kind__: "ok";
        ok: ClassroomSchedule;
    } | {
        __kind__: "conflict";
        conflict: string;
    }>;
    adminCreateCourse(name: string, code: string, credits: bigint, branchId: BranchId, semester: bigint, facultyId: FacultyId, classroom: string, timeSlot: TimeSlot, dayOfWeek: DayOfWeek): Promise<Course>;
    adminCreateDepartment(name: string, code: string, headOfDepartment: string): Promise<Department>;
    adminCreateExamSchedule(examName: string, courseId: CourseId, date: Timestamp, startTime: string, endTime: string, invigilatorId: FacultyId, seatingPlan: string): Promise<ExamSchedule>;
    adminDeleteBranch(id: BranchId): Promise<boolean>;
    adminDeleteClassroomSchedule(id: ClassroomScheduleId): Promise<boolean>;
    adminDeleteCourse(id: CourseId): Promise<boolean>;
    adminDeleteDepartment(id: DepartmentId): Promise<boolean>;
    adminDeleteExamSchedule(id: ExamScheduleId): Promise<boolean>;
    adminGetAllFaculty(): Promise<Array<FacultyProfile>>;
    adminGetAllFeeRecords(): Promise<Array<FeeRecord>>;
    adminGetAllStudents(): Promise<Array<StudentProfile>>;
    adminGetAttendanceReport(): Promise<Array<AttendanceRecord>>;
    adminGetBranches(): Promise<Array<Branch>>;
    adminGetCourses(): Promise<Array<Course>>;
    adminGetDepartments(): Promise<Array<Department>>;
    adminGetExamSchedules(): Promise<Array<ExamSchedule>>;
    adminGetResultAnalysis(): Promise<Array<Grade>>;
    adminGetTimetable(): Promise<Array<ClassroomSchedule>>;
    adminUpdateBranch(id: BranchId, branch: Branch): Promise<boolean>;
    adminUpdateCourse(id: CourseId, course: Course): Promise<boolean>;
    adminUpdateDepartment(id: DepartmentId, dept: Department): Promise<boolean>;
    adminUpdateExamSchedule(id: ExamScheduleId, schedule: ExamSchedule): Promise<boolean>;
    adminUpdateFeeRecord(id: FeeRecordId, paidAmount: bigint, status: FeeStatus): Promise<boolean>;
    assignCallerUserRole(user: Principal, role: UserRole__1): Promise<void>;
    calculateCGPA(studentId: StudentId): Promise<number>;
    createFacultyProfile(principal: UserId, name: string, email: string, departmentId: DepartmentId, designation: string, assignedCourses: Array<CourseId>): Promise<FacultyProfile>;
    createFeeRecord(studentId: StudentId, feeType: FeeType, amount: bigint, paidAmount: bigint, dueDate: Timestamp, status: FeeStatus): Promise<FeeRecord>;
    createStudentProfile(principal: UserId, name: string, email: string, enrollmentId: string, admissionDate: Timestamp, contactDetails: ContactDetails, emergencyContact: EmergencyContact, photoUrl: string, enrollmentStatus: EnrollmentStatus, currentSemester: bigint, branchId: BranchId): Promise<StudentProfile>;
    deleteAttendanceRecord(id: AttendanceId): Promise<boolean>;
    deleteFacultyProfile(facultyId: FacultyId): Promise<boolean>;
    deleteFeeRecord(id: FeeRecordId): Promise<boolean>;
    deleteGrade(id: GradeId): Promise<boolean>;
    deleteStudentProfile(studentId: StudentId): Promise<boolean>;
    enterGrade(studentId: StudentId, courseId: CourseId, assessmentType: AssessmentType, marks: bigint, maxMarks: bigint, enteredByFacultyId: FacultyId, timestamp: Timestamp): Promise<Grade>;
    getAttendanceByFacultyCourse(facultyId: FacultyId, courseId: CourseId): Promise<Array<AttendanceRecord>>;
    getCallerUserRole(): Promise<UserRole__1>;
    getFacultyProfile(facultyId: FacultyId): Promise<FacultyProfile | null>;
    getFacultySchedule(facultyId: FacultyId): Promise<Array<Course>>;
    getFacultyStudentRoster(courseId: CourseId): Promise<Array<StudentProfile>>;
    getMarksByFacultyCourse(courseId: CourseId): Promise<Array<Grade>>;
    getMyAttendance(): Promise<Array<AttendanceRecord>>;
    getMyFacultyProfile(): Promise<FacultyProfile | null>;
    getMyFees(): Promise<Array<FeeRecord>>;
    getMyGrades(): Promise<Array<Grade>>;
    getMyPaymentHistory(): Promise<Array<PaymentTransaction>>;
    getMyRole(): Promise<UserRole>;
    getMyStudentProfile(): Promise<StudentProfile | null>;
    getPaymentHistory(studentId: StudentId): Promise<Array<PaymentTransaction>>;
    getStudentAttendance(studentId: StudentId): Promise<Array<AttendanceRecord>>;
    getStudentAttendanceSummary(studentId: StudentId): Promise<Array<[CourseId, bigint]>>;
    getStudentCourseAttendance(studentId: StudentId, courseId: CourseId): Promise<Array<AttendanceRecord>>;
    getStudentCourseGrades(studentId: StudentId, courseId: CourseId): Promise<Array<Grade>>;
    getStudentCourses(studentId: StudentId): Promise<Array<Course>>;
    getStudentFees(studentId: StudentId): Promise<Array<FeeRecord>>;
    getStudentGrades(studentId: StudentId): Promise<Array<Grade>>;
    getStudentProfile(studentId: StudentId): Promise<StudentProfile | null>;
    getSyllabusProgress(facultyId: FacultyId, courseId: CourseId): Promise<Array<SyllabusProgress>>;
    isCallerAdmin(): Promise<boolean>;
    markAttendance(studentId: StudentId, courseId: CourseId, date: Timestamp, status: AttendanceStatus, markedByFacultyId: FacultyId): Promise<AttendanceRecord>;
    recordPayment(studentId: StudentId, feeRecordId: FeeRecordId, amount: bigint, date: Timestamp, method: PaymentMethod, referenceId: string, receiptUrl: string): Promise<PaymentTransaction>;
    submitFinalGrades(courseId: CourseId, gradeInputs: Array<{
        marks: bigint;
        studentId: StudentId;
        maxMarks: bigint;
    }>): Promise<Array<Grade>>;
    updateAttendanceRecord(id: AttendanceId, record: AttendanceRecord): Promise<boolean>;
    updateFacultyProfile(facultyId: FacultyId, profile: FacultyProfile): Promise<boolean>;
    updateFeeRecord(id: FeeRecordId, record: FeeRecord): Promise<boolean>;
    updateGrade(id: GradeId, grade: Grade): Promise<boolean>;
    updateStudentProfile(studentId: StudentId, profile: StudentProfile): Promise<boolean>;
    upsertSyllabusProgress(facultyId: FacultyId, courseId: CourseId, unitId: bigint, unitName: string, status: SyllabusStatus, percentageCovered: bigint): Promise<SyllabusProgress>;
}
