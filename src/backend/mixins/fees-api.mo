import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import AccessControl "mo:caffeineai-authorization/access-control";
import Common "../types/common";
import FeeTypes "../types/fees";
import FeeLib "../lib/fees";
import ProfileLib "../lib/profiles";

mixin (
  accessControlState : AccessControl.AccessControlState,
  principalRoles : ProfileLib.PrincipalRoleMap,
  feeRecords : FeeLib.FeeRecordMap,
  payments : FeeLib.PaymentMap,
  feeCounter : Common.Counter,
  paymentCounter : Common.Counter,
) {
  // Student: view own fee records
  public query ({ caller }) func getMyFees() : async [FeeTypes.FeeRecord] {
    switch (principalRoles.get(caller)) {
      case (?(#student sid)) { FeeLib.getStudentFees(feeRecords, sid) };
      case _ { Runtime.trap("Caller is not a student") };
    };
  };

  // Student: view own payment history
  public query ({ caller }) func getMyPaymentHistory() : async [FeeTypes.PaymentTransaction] {
    switch (principalRoles.get(caller)) {
      case (?(#student sid)) { FeeLib.getStudentPaymentHistory(payments, sid) };
      case _ { Runtime.trap("Caller is not a student") };
    };
  };

  // Admin: view fees for any student
  public query ({ caller }) func getStudentFees(studentId : Common.StudentId) : async [FeeTypes.FeeRecord] {
    switch (principalRoles.get(caller)) {
      case (?(#admin _)) {};
      case _ { Runtime.trap("Access denied: admin only") };
    };
    FeeLib.getStudentFees(feeRecords, studentId);
  };

  // Admin: view payment history for any student
  public query ({ caller }) func getPaymentHistory(studentId : Common.StudentId) : async [FeeTypes.PaymentTransaction] {
    switch (principalRoles.get(caller)) {
      case (?(#admin _)) {};
      case _ { Runtime.trap("Access denied: admin only") };
    };
    FeeLib.getStudentPaymentHistory(payments, studentId);
  };

  // Admin: view all fee records
  public query ({ caller }) func adminGetAllFeeRecords() : async [FeeTypes.FeeRecord] {
    switch (principalRoles.get(caller)) {
      case (?(#admin _)) {};
      case _ { Runtime.trap("Access denied: admin only") };
    };
    feeRecords.values().toArray();
  };

  // Admin: create a fee record
  public shared ({ caller }) func createFeeRecord(
    studentId : Common.StudentId,
    feeType : FeeTypes.FeeType,
    amount : Nat,
    paidAmount : Nat,
    dueDate : Common.Timestamp,
    status : FeeTypes.FeeStatus,
  ) : async FeeTypes.FeeRecord {
    switch (principalRoles.get(caller)) {
      case (?(#admin _)) {};
      case _ { Runtime.trap("Access denied: admin only") };
    };
    let record = FeeLib.createFeeRecord(feeRecords, feeCounter.value, studentId, feeType, amount, paidAmount, dueDate, status);
    feeCounter.value += 1;
    record;
  };

  // Admin: update a fee record (patch paid amount and status)
  public shared ({ caller }) func adminUpdateFeeRecord(id : Common.FeeRecordId, paidAmount : Nat, status : FeeTypes.FeeStatus) : async Bool {
    switch (principalRoles.get(caller)) {
      case (?(#admin _)) {};
      case _ { Runtime.trap("Access denied: admin only") };
    };
    switch (feeRecords.get(id)) {
      case null { false };
      case (?existing) {
        FeeLib.updateFeeRecord(feeRecords, id, { existing with paidAmount; status });
      };
    };
  };

  public shared ({ caller }) func updateFeeRecord(id : Common.FeeRecordId, record : FeeTypes.FeeRecord) : async Bool {
    switch (principalRoles.get(caller)) {
      case (?(#admin _)) {};
      case _ { Runtime.trap("Access denied: admin only") };
    };
    FeeLib.updateFeeRecord(feeRecords, id, record);
  };

  public shared ({ caller }) func deleteFeeRecord(id : Common.FeeRecordId) : async Bool {
    switch (principalRoles.get(caller)) {
      case (?(#admin _)) {};
      case _ { Runtime.trap("Access denied: admin only") };
    };
    FeeLib.deleteFeeRecord(feeRecords, id);
  };

  // Admin: record a payment
  public shared ({ caller }) func recordPayment(
    studentId : Common.StudentId,
    feeRecordId : Common.FeeRecordId,
    amount : Nat,
    date : Common.Timestamp,
    method : FeeTypes.PaymentMethod,
    referenceId : Text,
    receiptUrl : Text,
  ) : async FeeTypes.PaymentTransaction {
    switch (principalRoles.get(caller)) {
      case (?(#admin _)) {};
      case _ { Runtime.trap("Access denied: admin only") };
    };
    let tx = FeeLib.recordPayment(payments, feeRecords, paymentCounter.value, studentId, feeRecordId, amount, date, method, referenceId, receiptUrl);
    paymentCounter.value += 1;
    tx;
  };
};
