import { useParams, Link } from "wouter";
import { useGetContract, getGetContractQueryKey, useGetContractPayments } from "@workspace/api-client-react";
import { FileText, Building, Users, Calendar, DollarSign, Clock, ArrowUpRight, CheckCircle2, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

export default function ContractDetail() {
  const { id } = useParams<{ id: string }>();
  const contractId = Number(id);

  const { data: contract, isLoading } = useGetContract(contractId, {
    query: {
      enabled: !!contractId,
      queryKey: getGetContractQueryKey(contractId)
    }
  });

  const { data: payments, isLoading: isPaymentsLoading } = useGetContractPayments(contractId, {
    query: {
      enabled: !!contractId
    }
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active': return <Badge className="bg-green-500/10 text-green-700">نشط</Badge>;
      case 'expired': return <Badge className="bg-muted text-muted-foreground">منتهي</Badge>;
      case 'terminated': return <Badge className="bg-destructive/10 text-destructive">ملغى</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  const getPaymentStatusBadge = (status: string) => {
    switch (status) {
      case 'paid': return <Badge className="bg-green-500/10 text-green-700">مدفوع</Badge>;
      case 'pending': return <Badge className="bg-yellow-500/10 text-yellow-700 border-yellow-500/20">معلق</Badge>;
      case 'overdue': return <Badge className="bg-destructive/10 text-destructive">متأخر</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!contract) {
    return <div>العقد غير موجود</div>;
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            <FileText className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
              عقد إيجار
              {getStatusBadge(contract.status)}
            </h1>
            <p className="text-muted-foreground mt-1">رقم المرجع: {contract.id.toString().padStart(5, '0')}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">تعديل العقد</Button>
          <Button className="gap-2">طباعة</Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-3 border-b mb-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <Building className="h-5 w-5 text-primary" /> تفاصيل الوحدة
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {contract.apartment ? (
              <>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">الوحدة السكنية</span>
                  <Link href={`/apartments/${contract.apartment.id}`} className="font-bold text-primary hover:underline flex items-center gap-1">
                    شقة {contract.apartment.unitNumber} <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">الطابق</span>
                  <span className="font-medium">{contract.apartment.floor}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">الإيجار المتفق عليه</span>
                  <span className="font-bold">{contract.monthlyRent.toLocaleString()} د.ك شهرياً</span>
                </div>
              </>
            ) : (
              <span className="text-muted-foreground">بيانات الشقة غير متوفرة</span>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3 border-b mb-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" /> تفاصيل المستأجر
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {contract.tenant ? (
              <>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">الاسم</span>
                  <Link href={`/tenants/${contract.tenant.id}`} className="font-bold text-primary hover:underline flex items-center gap-1">
                    {contract.tenant.name} <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">الرقم المدني</span>
                  <span className="font-medium">{contract.tenant.nationalId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">رقم الهاتف</span>
                  <span className="font-medium" dir="ltr">{contract.tenant.phone}</span>
                </div>
              </>
            ) : (
              <span className="text-muted-foreground">بيانات المستأجر غير متوفرة</span>
            )}
          </CardContent>
        </Card>

        <Card className="md:col-span-2 border-primary/20">
          <CardHeader className="pb-3 border-b mb-4 bg-muted/30">
            <CardTitle className="text-lg flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" /> الشروط والتواريخ
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <p className="text-sm text-muted-foreground mb-1">تاريخ البداية</p>
                <p className="font-semibold">{format(new Date(contract.startDate), 'dd MMMM yyyy', { locale: ar })}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">تاريخ النهاية</p>
                <p className="font-semibold">{format(new Date(contract.endDate), 'dd MMMM yyyy', { locale: ar })}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">مبلغ التأمين</p>
                <p className="font-semibold">{contract.depositAmount.toLocaleString()} د.ك</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">يوم السداد</p>
                <p className="font-semibold">يوم {contract.paymentDayOfMonth} من كل شهر</p>
              </div>
            </div>
            
            {contract.notes && (
              <div className="mt-6 pt-4 border-t">
                <p className="text-sm font-medium mb-2">الشروط الخاصة والملاحظات:</p>
                <p className="text-muted-foreground text-sm bg-muted p-4 rounded-md leading-relaxed">{contract.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold tracking-tight">سجل الدفعات</h2>
          <Button variant="secondary" size="sm" className="gap-2">
            <DollarSign className="h-4 w-4" />
            تسجيل دفعة جديدة
          </Button>
        </div>
        
        <Card>
          <CardContent className="p-0">
            {isPaymentsLoading ? (
              <div className="p-6 space-y-4">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : payments && payments.length > 0 ? (
              <div className="divide-y">
                {payments.map(payment => (
                  <div key={payment.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 sm:p-6 gap-4 hover:bg-muted/30 transition-colors">
                    <div className="flex items-center gap-4">
                      {payment.status === 'paid' ? (
                        <CheckCircle2 className="h-8 w-8 text-green-500 shrink-0" />
                      ) : payment.status === 'overdue' ? (
                        <AlertCircle className="h-8 w-8 text-destructive shrink-0" />
                      ) : (
                        <Clock className="h-8 w-8 text-yellow-500 shrink-0" />
                      )}
                      <div>
                        <p className="font-bold text-lg">{payment.amount.toLocaleString()} د.ك</p>
                        <p className="text-sm text-muted-foreground">
                          استحقاق: {format(new Date(payment.dueDate), 'dd MMMM yyyy', { locale: ar })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                      {getPaymentStatusBadge(payment.status)}
                      {payment.paidDate && (
                        <span className="text-xs text-muted-foreground">
                          دُفعت في: {format(new Date(payment.paidDate), 'dd/MM/yyyy')}
                        </span>
                      )}
                      <Button variant="ghost" size="sm">تعديل</Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-muted-foreground">
                لا يوجد سجل دفعات لهذا العقد
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}