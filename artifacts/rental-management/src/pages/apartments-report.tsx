import { useState } from "react";
import { useListApartments, useListContracts, useListPayments } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
  Building2,
  CheckCircle2,
  Clock,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  FileBarChart,
  TrendingUp,
  TrendingDown,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";

function formatDate(dateStr: string) {
  const date = new Date(dateStr);
  return date.toLocaleDateString("ar-SA", { year: "numeric", month: "long", day: "numeric" });
}

function formatCurrency(amount: number) {
  return amount.toLocaleString("ar-SA") + " د.ك";
}

export default function ApartmentsReport() {
  const { data: apartments, isLoading: loadingApts } = useListApartments();
  const { data: contracts, isLoading: loadingContracts } = useListContracts();
  const { data: payments, isLoading: loadingPayments } = useListPayments();

  const isLoading = loadingApts || loadingContracts || loadingPayments;

  const reportData = (() => {
    if (!apartments || !contracts || !payments) return [];

    return apartments.map((apt) => {
      const aptContracts = contracts.filter((c) => c.apartmentId === apt.id);
      const contractIds = aptContracts.map((c) => c.id);
      const aptPayments = payments.filter((p) => contractIds.includes(p.contractId));

      const receivedPayments = aptPayments
        .filter((p) => p.status === "paid")
        .sort((a, b) => new Date(b.paidDate ?? b.dueDate).getTime() - new Date(a.paidDate ?? a.dueDate).getTime());

      const upcomingPayments = aptPayments
        .filter((p) => p.status === "pending")
        .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

      const overduePayments = aptPayments
        .filter((p) => p.status === "overdue")
        .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

      const totalReceived = receivedPayments.reduce((s, p) => s + p.amount, 0);
      const totalUpcoming = upcomingPayments.reduce((s, p) => s + p.amount, 0);
      const totalOverdue = overduePayments.reduce((s, p) => s + p.amount, 0);

      const activeContract = aptContracts.find((c) => c.status === "active");
      const tenantName = activeContract?.tenant?.name ?? null;

      return {
        apartment: apt,
        activeContract,
        tenantName,
        receivedPayments,
        upcomingPayments,
        overduePayments,
        totalReceived,
        totalUpcoming,
        totalOverdue,
      };
    });
  })();

  const totalAllReceived = reportData.reduce((s, r) => s + r.totalReceived, 0);
  const totalAllUpcoming = reportData.reduce((s, r) => s + r.totalUpcoming, 0);
  const totalAllOverdue = reportData.reduce((s, r) => s + r.totalOverdue, 0);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
          <FileBarChart className="h-8 w-8 text-primary" />
          تقرير دفعات الشقق
        </h1>
        <p className="text-muted-foreground mt-1">
          عرض تفصيلي للدفعات المستلمة والمستحقة والقادمة لكل شقة في العمارة
        </p>
      </div>

      {/* Summary totals */}
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="border-green-500/20 bg-green-500/5">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-green-500/15 flex items-center justify-center shrink-0">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">إجمالي المستلم</p>
                <p className="text-2xl font-bold text-green-700">{formatCurrency(totalAllReceived)}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-amber-500/15 flex items-center justify-center shrink-0">
                <Clock className="h-6 w-6 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">إجمالي القادمة</p>
                <p className="text-2xl font-bold text-amber-700">{formatCurrency(totalAllUpcoming)}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-red-500/20 bg-red-500/5">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-red-500/15 flex items-center justify-center shrink-0">
                <AlertCircle className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">إجمالي المتأخرة</p>
                <p className="text-2xl font-bold text-red-700">{formatCurrency(totalAllOverdue)}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Per-apartment report */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-40 rounded-xl" />)}
        </div>
      ) : reportData.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center border rounded-xl bg-card border-dashed">
          <Building2 className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-1">لا توجد شقق</h3>
          <p className="text-muted-foreground">لم يتم إضافة أي شقق للنظام بعد.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reportData.map((row) => (
            <ApartmentReportCard key={row.apartment.id} row={row} />
          ))}
        </div>
      )}
    </div>
  );
}

function ApartmentReportCard({ row }: { row: ReturnType<typeof buildReportRow> }) {
  const [expanded, setExpanded] = useState(false);
  const { apartment, tenantName, receivedPayments, upcomingPayments, overduePayments, totalReceived, totalUpcoming, totalOverdue } = row;

  const statusColor = {
    available: "bg-green-500",
    rented: "bg-blue-500",
    maintenance: "bg-orange-500",
  }[apartment.status] ?? "bg-muted";

  const statusLabel = {
    available: "متاح",
    rented: "مؤجر",
    maintenance: "صيانة",
  }[apartment.status] ?? apartment.status;

  const statusBadgeClass = {
    available: "bg-green-500/10 text-green-700 border-green-500/20",
    rented: "bg-blue-500/10 text-blue-700 border-blue-500/20",
    maintenance: "bg-orange-500/10 text-orange-700 border-orange-500/20",
  }[apartment.status] ?? "";

  const totalPayments = receivedPayments.length + upcomingPayments.length + overduePayments.length;

  return (
    <Card className="overflow-hidden border">
      <div className={`h-1.5 w-full ${statusColor}`} />
      <CardHeader className="pb-0">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <Building2 className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">شقة {apartment.unitNumber}</CardTitle>
              <p className="text-sm text-muted-foreground">
                الطابق {apartment.floor} • {apartment.bedrooms} غرف •{" "}
                {tenantName ? (
                  <span className="text-foreground font-medium">{tenantName}</span>
                ) : (
                  <span className="italic">لا يوجد مستأجر</span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Badge className={cn("border", statusBadgeClass)}>{statusLabel}</Badge>
            <span className="text-sm text-muted-foreground">{apartment.monthlyRent.toLocaleString()} د.ك / شهر</span>
          </div>
        </div>

        {/* Mini summary row */}
        <div className="grid grid-cols-3 gap-3 mt-4 pb-1">
          <div className="rounded-lg bg-green-500/8 border border-green-500/15 p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <span className="text-xs text-muted-foreground">مستلمة ({receivedPayments.length})</span>
            </div>
            <p className="font-bold text-green-700 text-sm">{formatCurrency(totalReceived)}</p>
          </div>
          <div className="rounded-lg bg-amber-500/8 border border-amber-500/15 p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <Clock className="h-4 w-4 text-amber-600" />
              <span className="text-xs text-muted-foreground">قادمة ({upcomingPayments.length})</span>
            </div>
            <p className="font-bold text-amber-700 text-sm">{formatCurrency(totalUpcoming)}</p>
          </div>
          <div className="rounded-lg bg-red-500/8 border border-red-500/15 p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <span className="text-xs text-muted-foreground">متأخرة ({overduePayments.length})</span>
            </div>
            <p className="font-bold text-red-700 text-sm">{formatCurrency(totalOverdue)}</p>
          </div>
        </div>
      </CardHeader>

      {totalPayments > 0 && (
        <>
          <button
            className="w-full flex items-center justify-center gap-2 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-colors border-t mt-2"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? (
              <>
                <ChevronUp className="h-4 w-4" />
                إخفاء التفاصيل
              </>
            ) : (
              <>
                <ChevronDown className="h-4 w-4" />
                عرض تفاصيل الدفعات ({totalPayments})
              </>
            )}
          </button>

          {expanded && (
            <CardContent className="pt-0 pb-4">
              <div className="space-y-4 mt-2">
                {overduePayments.length > 0 && (
                  <PaymentSection
                    title="الدفعات المتأخرة"
                    icon={<AlertCircle className="h-4 w-4 text-red-600" />}
                    titleClass="text-red-700"
                    payments={overduePayments}
                    type="overdue"
                  />
                )}

                {upcomingPayments.length > 0 && (
                  <PaymentSection
                    title="الدفعات القادمة"
                    icon={<Clock className="h-4 w-4 text-amber-600" />}
                    titleClass="text-amber-700"
                    payments={upcomingPayments}
                    type="pending"
                  />
                )}

                {receivedPayments.length > 0 && (
                  <PaymentSection
                    title="الدفعات المستلمة"
                    icon={<CheckCircle2 className="h-4 w-4 text-green-600" />}
                    titleClass="text-green-700"
                    payments={receivedPayments}
                    type="paid"
                  />
                )}
              </div>
            </CardContent>
          )}
        </>
      )}
    </Card>
  );
}

function PaymentSection({
  title,
  icon,
  titleClass,
  payments,
  type,
}: {
  title: string;
  icon: React.ReactNode;
  titleClass: string;
  payments: any[];
  type: "paid" | "pending" | "overdue";
}) {
  const rowBg = {
    paid: "bg-green-500/5 border-green-500/10",
    pending: "bg-amber-500/5 border-amber-500/10",
    overdue: "bg-red-500/5 border-red-500/10",
  }[type];

  const amountClass = {
    paid: "text-green-700",
    pending: "text-amber-700",
    overdue: "text-red-700",
  }[type];

  return (
    <div>
      <div className={cn("flex items-center gap-2 mb-2 font-semibold text-sm", titleClass)}>
        {icon}
        {title}
      </div>
      <div className="rounded-lg border overflow-hidden divide-y divide-border/50">
        {/* Header */}
        <div className="grid grid-cols-3 gap-4 px-4 py-2 bg-muted/50 text-xs text-muted-foreground font-medium">
          <span>تاريخ الاستحقاق</span>
          <span>{type === "paid" ? "تاريخ الاستلام" : "الحالة"}</span>
          <span className="text-end">المبلغ</span>
        </div>
        {payments.map((p) => (
          <div key={p.id} className={cn("grid grid-cols-3 gap-4 px-4 py-3 text-sm items-center", rowBg)}>
            <span className="font-medium">{formatDate(p.dueDate)}</span>
            <span className="text-muted-foreground text-xs">
              {type === "paid"
                ? p.paidDate
                  ? formatDate(p.paidDate)
                  : "—"
                : type === "pending"
                ? "معلقة"
                : "متأخرة"}
            </span>
            <span className={cn("text-end font-bold tabular-nums", amountClass)}>
              {formatCurrency(p.amount)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// Type helper only used for inference
function buildReportRow() {
  return {
    apartment: {} as any,
    activeContract: undefined as any,
    tenantName: null as string | null,
    receivedPayments: [] as any[],
    upcomingPayments: [] as any[],
    overduePayments: [] as any[],
    totalReceived: 0,
    totalUpcoming: 0,
    totalOverdue: 0,
  };
}
