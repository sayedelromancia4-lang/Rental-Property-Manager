import { useState } from "react";
import { Link } from "wouter";
import { useListPayments, useCreatePayment, getListPaymentsQueryKey, useListContracts } from "@workspace/api-client-react";
import { CreditCard, Plus, CheckCircle2, Clock, AlertCircle, MoreHorizontal } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

export default function Payments() {
  const { data: payments, isLoading } = useListPayments();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [filter, setFilter] = useState("all");

  const filteredPayments = payments?.filter(p => filter === "all" ? true : p.status === filter) || [];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">الدفعات والتحصيل</h1>
          <p className="text-muted-foreground mt-1">إدارة التحصيلات وسجل الإيجارات</p>
        </div>
        
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              تسجيل دفعة جديدة
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>تسجيل استلام إيجار</DialogTitle>
            </DialogHeader>
            <CreatePaymentForm onSuccess={() => setIsCreateOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex gap-2 mb-6">
        <Button variant={filter === "all" ? "default" : "outline"} size="sm" onClick={() => setFilter("all")}>
          الكل
        </Button>
        <Button variant={filter === "paid" ? "default" : "outline"} size="sm" onClick={() => setFilter("paid")}>
          مدفوعة
        </Button>
        <Button variant={filter === "pending" ? "default" : "outline"} size="sm" onClick={() => setFilter("pending")}>
          معلقة / قادمة
        </Button>
        <Button variant={filter === "overdue" ? "default" : "outline"} size="sm" onClick={() => setFilter("overdue")}>
          متأخرة
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4 space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : filteredPayments.length > 0 ? (
            <div className="divide-y">
              {filteredPayments.map((payment) => (
                <PaymentRow key={payment.id} payment={payment} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-4">
                <CreditCard className="h-6 w-6 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-1">لا توجد دفعات</h3>
              <p className="text-muted-foreground max-w-sm">لم يتم العثور على دفعات تطابق الفلتر الحالي.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function PaymentRow({ payment }: { payment: any }) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid': return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case 'pending': return <Clock className="h-5 w-5 text-yellow-500" />;
      case 'overdue': return <AlertCircle className="h-5 w-5 text-destructive" />;
      default: return <CreditCard className="h-5 w-5" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid': return <Badge className="bg-green-500/10 text-green-700 hover:bg-green-500/20">مدفوع</Badge>;
      case 'pending': return <Badge className="bg-yellow-500/10 text-yellow-700 hover:bg-yellow-500/20 border-yellow-500/20">معلق</Badge>;
      case 'overdue': return <Badge className="bg-destructive/10 text-destructive hover:bg-destructive/20">متأخر</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 gap-4 hover:bg-muted/30 transition-colors group">
      <div className="flex items-center gap-4 min-w-0">
        <div className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${
          payment.status === 'paid' ? 'bg-green-500/10' : 
          payment.status === 'overdue' ? 'bg-destructive/10' : 'bg-yellow-500/10'
        }`}>
          {getStatusIcon(payment.status)}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-bold text-lg">{payment.amount.toLocaleString()} د.ك</span>
            {getStatusBadge(payment.status)}
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground truncate">
            {payment.contract?.apartment && <span>شقة {payment.contract.apartment.unitNumber}</span>}
            {payment.contract?.tenant && (
              <>
                <span>•</span>
                <span className="truncate">{payment.contract.tenant.name}</span>
              </>
            )}
            <span>•</span>
            <span>استحقاق {format(new Date(payment.dueDate), 'dd/MM/yyyy')}</span>
          </div>
        </div>
      </div>
      
      <div className="flex items-center justify-between w-full sm:w-auto gap-4 pl-2">
        {payment.status === 'paid' && payment.paidDate ? (
          <div className="text-sm text-right">
            <span className="block text-muted-foreground text-xs">تاريخ الدفع</span>
            <span className="font-medium">{format(new Date(payment.paidDate), 'dd/MM/yyyy')}</span>
          </div>
        ) : payment.status === 'overdue' ? (
          <div className="text-sm text-right text-destructive font-medium">
            متأخر السداد
          </div>
        ) : null}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <Link href={`/contracts/${payment.contractId}`}>
              <DropdownMenuItem className="cursor-pointer gap-2">
                <CreditCard className="h-4 w-4" /> تفاصيل العقد
              </DropdownMenuItem>
            </Link>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

function CreatePaymentForm({ onSuccess }: { onSuccess: () => void }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const createMutation = useCreatePayment();
  const { data: contracts } = useListContracts();
  
  const activeContracts = contracts?.filter(c => c.status === 'active') || [];

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const status = formData.get("status") as 'paid' | 'pending' | 'overdue';
    
    const data = {
      contractId: Number(formData.get("contractId")),
      amount: Number(formData.get("amount")),
      dueDate: formData.get("dueDate") as string,
      status: status,
      paidDate: status === 'paid' ? new Date().toISOString() : undefined,
      paymentMethod: formData.get("paymentMethod") as string || undefined,
      notes: formData.get("notes") as string || undefined,
    };

    createMutation.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "تم التسجيل", description: "تم حفظ بيانات الدفعة بنجاح" });
        queryClient.invalidateQueries({ queryKey: getListPaymentsQueryKey() });
        onSuccess();
      },
      onError: () => {
        toast({ title: "خطأ", description: "حدث خطأ أثناء حفظ الدفعة", variant: "destructive" });
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-4">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="contractId">العقد</Label>
          <Select name="contractId" required>
            <SelectTrigger>
              <SelectValue placeholder="اختر العقد/المستأجر" />
            </SelectTrigger>
            <SelectContent>
              {activeContracts.length === 0 && <SelectItem value="0" disabled>لا توجد عقود نشطة</SelectItem>}
              {activeContracts.map(contract => (
                <SelectItem key={contract.id} value={contract.id.toString()}>
                  شقة {contract.apartment?.unitNumber} - {contract.tenant?.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="amount">المبلغ (د.ك)</Label>
            <Input id="amount" name="amount" type="number" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="status">الحالة</Label>
            <Select name="status" defaultValue="paid">
              <SelectTrigger>
                <SelectValue placeholder="اختر الحالة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="paid">مدفوع</SelectItem>
                <SelectItem value="pending">معلق/قادم</SelectItem>
                <SelectItem value="overdue">متأخر</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="dueDate">تاريخ الاستحقاق</Label>
            <Input id="dueDate" name="dueDate" type="date" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="paymentMethod">طريقة الدفع</Label>
            <Select name="paymentMethod" defaultValue="cash">
              <SelectTrigger>
                <SelectValue placeholder="طريقة الدفع" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cash">كاش (نقدي)</SelectItem>
                <SelectItem value="bank_transfer">تحويل بنكي</SelectItem>
                <SelectItem value="knet">كي-نت</SelectItem>
                <SelectItem value="cheque">شيك</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="notes">ملاحظات إضافية</Label>
          <Input id="notes" name="notes" placeholder="اختياري" />
        </div>
      </div>
      <DialogFooter className="pt-4">
        <DialogClose asChild>
          <Button type="button" variant="outline">إلغاء</Button>
        </DialogClose>
        <Button type="submit" disabled={createMutation.isPending}>
          {createMutation.isPending ? "جاري الحفظ..." : "حفظ الدفعة"}
        </Button>
      </DialogFooter>
    </form>
  );
}
