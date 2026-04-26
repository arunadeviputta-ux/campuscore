import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ChevronLeft, ChevronRight, Download, Receipt } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { useMyPaymentHistory } from "../../hooks/useQueries";
import type { PaymentStatus } from "../../types";

const PAGE_SIZE = 10;

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  upi: "UPI",
  card: "Card",
  cash: "Cash",
  netBanking: "Net Banking",
};

function statusVariant(
  s: PaymentStatus,
): "default" | "secondary" | "destructive" {
  if (s === "success") return "default";
  if (s === "pending") return "secondary";
  return "destructive";
}

export default function StudentPayments() {
  const { data: payments, isLoading } = useMyPaymentHistory();
  const [page, setPage] = useState(1);

  const sorted = payments
    ? [...payments].sort((a, b) => Number(b.date) - Number(a.date))
    : [];
  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const paginated = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function handlePrintReceipt(refId: string) {
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(
      `<html><head><title>Receipt - ${refId}</title></head><body><h2>Payment Receipt</h2><p>Reference: ${refId}</p><p>Generated: ${new Date().toLocaleString("en-IN")}</p></body></html>`,
    );
    win.document.close();
    win.print();
  }

  return (
    <div className="space-y-6" data-ocid="student_payments.page">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">
          Payment History
        </h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          All your past payment transactions
        </p>
      </div>

      {isLoading ? (
        <Skeleton className="h-64 w-full rounded-lg" />
      ) : sorted.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-20 text-center"
          data-ocid="payments.empty_state"
        >
          <Receipt className="h-12 w-12 text-muted-foreground mb-3" />
          <h3 className="font-semibold text-foreground">No payment records</h3>
          <p className="text-muted-foreground text-sm mt-1">
            Completed payments will appear here.
          </p>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div
            className="rounded-lg border border-border overflow-hidden"
            data-ocid="payments.table"
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Reference ID</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Receipt</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginated.map((txn, i) => (
                  <TableRow
                    key={txn.id.toString()}
                    className="data-table-row"
                    data-ocid={`payments.row.${i + 1}`}
                  >
                    <TableCell>
                      {new Date(
                        Number(txn.date) / 1_000_000,
                      ).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </TableCell>
                    <TableCell className="text-right font-mono font-semibold">
                      ₹{Number(txn.amount).toLocaleString("en-IN")}
                    </TableCell>
                    <TableCell>
                      {PAYMENT_METHOD_LABELS[txn.method] ?? txn.method}
                    </TableCell>
                    <TableCell>
                      <span className="font-mono text-xs bg-muted px-2 py-0.5 rounded">
                        {txn.referenceId}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusVariant(txn.status)}>
                        {txn.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {txn.status === "success" ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handlePrintReceipt(txn.referenceId)}
                          data-ocid={`payments.receipt_button.${i + 1}`}
                        >
                          <Download className="h-3.5 w-3.5 mr-1.5" /> Receipt
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled
                          data-ocid={`payments.receipt_button.${i + 1}`}
                        >
                          <Download className="h-3.5 w-3.5 mr-1.5" /> PDF soon
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4">
              <p className="text-sm text-muted-foreground">
                Showing {(page - 1) * PAGE_SIZE + 1}–
                {Math.min(page * PAGE_SIZE, sorted.length)} of {sorted.length}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  data-ocid="payments.pagination_prev"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="flex items-center px-3 text-sm text-foreground">
                  {page} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  data-ocid="payments.pagination_next"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
