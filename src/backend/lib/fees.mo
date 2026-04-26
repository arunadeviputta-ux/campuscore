import Map "mo:core/Map";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Common "../types/common";
import FeeTypes "../types/fees";

module {
  public type FeeRecordMap = Map.Map<Common.FeeRecordId, FeeTypes.FeeRecord>;
  public type PaymentMap = Map.Map<Common.PaymentId, FeeTypes.PaymentTransaction>;

  // Fee Record CRUD
  public func createFeeRecord(
    feeRecords : FeeRecordMap,
    counter : Nat,
    studentId : Common.StudentId,
    feeType : FeeTypes.FeeType,
    amount : Nat,
    paidAmount : Nat,
    dueDate : Common.Timestamp,
    status : FeeTypes.FeeStatus,
  ) : FeeTypes.FeeRecord {
    let record : FeeTypes.FeeRecord = {
      id = counter;
      studentId;
      feeType;
      amount;
      paidAmount;
      dueDate;
      status;
    };
    feeRecords.add(counter, record);
    record;
  };

  public func getFeeRecord(feeRecords : FeeRecordMap, id : Common.FeeRecordId) : ?FeeTypes.FeeRecord {
    feeRecords.get(id);
  };

  public func updateFeeRecord(feeRecords : FeeRecordMap, id : Common.FeeRecordId, record : FeeTypes.FeeRecord) : Bool {
    switch (feeRecords.get(id)) {
      case null { false };
      case (?_) {
        feeRecords.add(id, record);
        true;
      };
    };
  };

  public func deleteFeeRecord(feeRecords : FeeRecordMap, id : Common.FeeRecordId) : Bool {
    switch (feeRecords.get(id)) {
      case null { false };
      case (?_) {
        feeRecords.remove(id);
        true;
      };
    };
  };

  public func getStudentFees(feeRecords : FeeRecordMap, studentId : Common.StudentId) : [FeeTypes.FeeRecord] {
    feeRecords.entries()
      .filter(func((_, r)) { r.studentId == studentId })
      .map(func((_, r)) { r })
      .toArray();
  };

  // Payment Transaction
  public func recordPayment(
    payments : PaymentMap,
    feeRecords : FeeRecordMap,
    counter : Nat,
    studentId : Common.StudentId,
    feeRecordId : Common.FeeRecordId,
    amount : Nat,
    date : Common.Timestamp,
    method : FeeTypes.PaymentMethod,
    referenceId : Text,
    receiptUrl : Text,
  ) : FeeTypes.PaymentTransaction {
    let tx : FeeTypes.PaymentTransaction = {
      id = counter;
      studentId;
      feeRecordId;
      amount;
      date;
      method;
      referenceId;
      receiptUrl;
      status = #success;
    };
    payments.add(counter, tx);
    // Update the fee record paid amount and status
    switch (feeRecords.get(feeRecordId)) {
      case null {};
      case (?existing) {
        let newPaid = existing.paidAmount + amount;
        let newStatus : FeeTypes.FeeStatus = if (newPaid >= existing.amount) #paid else #pending;
        feeRecords.add(feeRecordId, { existing with paidAmount = newPaid; status = newStatus });
      };
    };
    tx;
  };

  public func getPaymentTransaction(payments : PaymentMap, id : Common.PaymentId) : ?FeeTypes.PaymentTransaction {
    payments.get(id);
  };

  public func getStudentPaymentHistory(payments : PaymentMap, studentId : Common.StudentId) : [FeeTypes.PaymentTransaction] {
    payments.entries()
      .filter(func((_, p)) { p.studentId == studentId })
      .map(func((_, p)) { p })
      .toArray();
  };

  // Seeds fee records (tuition, library, hostel) for 3 students + 2 payment transactions each
  public func seedSampleData(feeRecords : FeeRecordMap, payments : PaymentMap, feeCounter : Nat, paymentCounter : Nat) : (Nat, Nat) {
    let now = Time.now();
    let month : Int = 30 * 86_400_000_000_000;

    // (studentId, feeType, amount, paidAmount, status)
    let feeSeeds : [(Nat, FeeTypes.FeeType, Nat, Nat, FeeTypes.FeeStatus)] = [
      (1, #tuition, 50000, 50000, #paid),
      (1, #library,  2000,  2000, #paid),
      (1, #hostel,  12000,     0, #pending),
      (2, #tuition, 50000, 25000, #pending),
      (2, #library,  2000,     0, #overdue),
      (2, #hostel,  12000, 12000, #paid),
      (3, #tuition, 50000, 50000, #paid),
      (3, #library,  2000,  2000, #paid),
      (3, #hostel,  12000,  6000, #pending),
    ];

    var fc = feeCounter;
    for ((studentId, feeType, amount, paidAmount, status) in feeSeeds.values()) {
      let record : FeeTypes.FeeRecord = {
        id = fc;
        studentId;
        feeType;
        amount;
        paidAmount;
        dueDate = now + month;
        status;
      };
      feeRecords.add(fc, record);
      fc += 1;
    };

    // 2 payments per student → feeRecordIds for tuition (0,3,6) and library (1,4,7)
    let paySeeds : [(Nat, Nat, Nat, Text)] = [
      (1, 0, 50000, "PAY-20260101-0001"),
      (1, 1,  2000, "PAY-20260101-0002"),
      (2, 3, 25000, "PAY-20260115-0003"),
      (2, 5, 12000, "PAY-20260115-0004"),
      (3, 6, 50000, "PAY-20260120-0005"),
      (3, 7,  2000, "PAY-20260120-0006"),
    ];

    var pc = paymentCounter;
    for ((studentId, feeRecordId, amount, refId) in paySeeds.values()) {
      let tx : FeeTypes.PaymentTransaction = {
        id = pc;
        studentId;
        feeRecordId;
        amount;
        date = now;
        method = #card;
        referenceId = refId;
        receiptUrl = "/receipts/" # refId # ".pdf";
        status = #success;
      };
      payments.add(pc, tx);
      pc += 1;
    };

    (fc, pc);
  };
};
