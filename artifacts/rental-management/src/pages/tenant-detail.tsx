import { useParams } from "wouter";
import { useGetTenant, getGetTenantQueryKey } from "@workspace/api-client-react";
import { Users, Phone, Mail, FileText, Calendar, Edit } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

export default function TenantDetail() {
  const { id } = useParams<{ id: string }>();
  const tenantId = Number(id);

  const { data: tenant, isLoading } = useGetTenant(tenantId, {
    query: {
      enabled: !!tenantId,
      queryKey: getGetTenantQueryKey(tenantId)
    }
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <Card>
          <CardContent className="p-6"><Skeleton className="h-32 w-full" /></CardContent>
        </Card>
      </div>
    );
  }

  if (!tenant) {
    return <div>المستأجر غير موجود</div>;
  }

  const initials = tenant.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16 border-2 border-border">
            <AvatarFallback className="bg-primary text-primary-foreground font-bold text-xl">{initials}</AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">{tenant.name}</h1>
            <p className="text-muted-foreground mt-1 flex items-center gap-2">
              <FileText className="h-4 w-4" />
              الرقم المدني: {tenant.nationalId}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <Edit className="h-4 w-4" />
            تعديل البيانات
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>معلومات التواصل</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">رقم الهاتف</p>
                  <p className="text-lg font-semibold" dir="ltr">{tenant.phone}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">البريد الإلكتروني</p>
                  <p className="text-lg font-semibold truncate max-w-[200px]" dir="ltr">
                    {tenant.email || 'لا يوجد'}
                  </p>
                </div>
              </div>
            </div>

            {tenant.notes && (
              <div className="mt-8 space-y-2">
                <h3 className="font-medium text-lg border-b pb-2">الملاحظات</h3>
                <p className="text-muted-foreground leading-relaxed pt-2">
                  {tenant.notes}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>سجل المستأجر</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium">تاريخ الإضافة للنظام</p>
                  <p className="text-sm text-muted-foreground">
                    {format(new Date(tenant.createdAt), 'dd MMMM yyyy', { locale: ar })}
                  </p>
                </div>
              </div>
              <div className="p-4 rounded-lg bg-secondary/10 border border-secondary/20 text-center">
                <p className="text-sm font-medium text-secondary-foreground mb-1">تاريخ المستأجر</p>
                <p className="text-xs text-muted-foreground">قم بإضافة عقود لهذا المستأجر لتظهر هنا</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}