import { Link } from "wouter";
import { 
  Building, 
  Users, 
  FileText, 
  CreditCard,
  AlertCircle,
  CalendarDays,
  ArrowUpRight,
  TrendingUp,
  Activity
} from "lucide-react";
import { useGetDashboardSummary, useGetUpcomingPayments } from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

export default function Dashboard() {
  const { data: summary, isLoading: isSummaryLoading } = useGetDashboardSummary();
  const { data: upcomingPayments, isLoading: isPaymentsLoading } = useGetUpcomingPayments();

  if (isSummaryLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">لوحة التحكم</h1>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-4" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16 mb-1" />
                <Skeleton className="h-3 w-32" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!summary) return null;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">لوحة التحكم</h1>
          <p className="text-muted-foreground mt-1">نظرة عامة على حالة العمارة والإيرادات</p>
        </div>
        <div className="flex gap-2">
          <Link href="/payments">
            <Button variant="outline" className="gap-2">
              <CreditCard className="h-4 w-4" />
              تسجيل دفعة
            </Button>
          </Link>
          <Link href="/contracts">
            <Button className="gap-2 bg-secondary text-secondary-foreground hover:bg-secondary/90">
              <FileText className="h-4 w-4" />
              عقد جديد
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover-elevate">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">إجمالي الإيرادات (الشهر)</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.totalMonthlyRevenue.toLocaleString()} د.ك</div>
            <p className="text-xs text-muted-foreground mt-1">
              تم تحصيل {summary.totalCollectedThisMonth.toLocaleString()} د.ك
            </p>
          </CardContent>
        </Card>
        <Card className="hover-elevate border-r-4 border-r-blue-500">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">حالة الشقق</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.rentedApartments} / {summary.totalApartments}</div>
            <p className="text-xs text-muted-foreground mt-1">
              شقة مؤجرة من الإجمالي
            </p>
          </CardContent>
        </Card>
        <Card className="hover-elevate border-r-4 border-r-green-500">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">الشقق المتاحة</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.availableApartments}</div>
            <p className="text-xs text-muted-foreground mt-1">
              جاهزة للتأجير
            </p>
          </CardContent>
        </Card>
        <Card className="hover-elevate border-r-4 border-r-red-500">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">المتأخرات</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{summary.totalOverdue.toLocaleString()} د.ك</div>
            <p className="text-xs text-muted-foreground mt-1">
              دفعات متأخرة تحتاج متابعة
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4 flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>الدفعات القادمة والمتأخرة</CardTitle>
              <CardDescription>خلال الـ 30 يوماً القادمة</CardDescription>
            </div>
            <Link href="/payments">
              <Button variant="ghost" size="sm" className="gap-1">
                عرض الكل <ArrowUpRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="flex-1">
            {isPaymentsLoading ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : upcomingPayments && upcomingPayments.length > 0 ? (
              <div className="space-y-4">
                {upcomingPayments.map((payment) => (
                  <div key={`${payment.contractId}-${payment.dueDate}`} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                    <div className="flex items-start gap-4">
                      <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                        payment.status === 'overdue' ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary'
                      }`}>
                        <CreditCard className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium leading-none mb-1">{payment.tenantName}</p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>شقة {payment.apartmentUnit}</span>
                          <span>•</span>
                          <span>استحقاق {format(new Date(payment.dueDate), 'd MMMM yyyy', { locale: ar })}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-left flex flex-col items-end gap-1">
                      <span className="font-bold">{payment.amount.toLocaleString()} د.ك</span>
                      {payment.status === 'overdue' ? (
                        <Badge variant="destructive" className="text-[10px]">متأخر</Badge>
                      ) : (
                        <Badge variant="outline" className="text-[10px] text-yellow-600 border-yellow-200 bg-yellow-50">قادم</Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full py-8 text-center text-muted-foreground">
                <CalendarDays className="h-10 w-10 mb-3 opacity-20" />
                <p>لا توجد دفعات قادمة</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3 flex flex-col">
          <CardHeader>
            <CardTitle>نظرة عامة على العقود</CardTitle>
            <CardDescription>حالة العقود الحالية</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-center">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-3 w-3 rounded-full bg-green-500" />
                  <span className="text-sm font-medium">عقود نشطة</span>
                </div>
                <span className="font-bold">{summary.activeContracts}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-3 w-3 rounded-full bg-yellow-500" />
                  <span className="text-sm font-medium">تنتهي هذا الشهر</span>
                </div>
                <span className="font-bold">{summary.expiringContractsThisMonth}</span>
              </div>
              <div className="pt-6 border-t">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">نسبة الإشغال</span>
                  <span className="text-sm font-bold">
                    {summary.totalApartments > 0 
                      ? Math.round((summary.rentedApartments / summary.totalApartments) * 100) 
                      : 0}%
                  </span>
                </div>
                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary" 
                    style={{ 
                      width: `${summary.totalApartments > 0 ? (summary.rentedApartments / summary.totalApartments) * 100 : 0}%` 
                    }}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}