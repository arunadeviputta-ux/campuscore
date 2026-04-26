import Common "common";

module {
  public type FeeType = {
    #tuition;
    #library;
    #hostel;
  };

  public type FeeStatus = {
    #paid;
    #pending;
    #overdue;
  };

  public type FeeRecord = {
    id : Common.FeeRecordId;
    studentId : Common.StudentId;
    feeType : FeeType;
    amount : Nat;
    paidAmount : Nat;
    dueDate : Common.Timestamp;
    status : FeeStatus;
  };

  public type PaymentMethod = {
    #card;
    #upi;
    #netBanking;
    #cash;
  };

  public type PaymentStatus = {
    #success;
    #pending;
    #failed;
  };

  public type PaymentTransaction = {
    id : Common.PaymentId;
    studentId : Common.StudentId;
    feeRecordId : Common.FeeRecordId;
    amount : Nat;
    date : Common.Timestamp;
    method : PaymentMethod;
    referenceId : Text;
    receiptUrl : Text;
    status : PaymentStatus;
  };
};
