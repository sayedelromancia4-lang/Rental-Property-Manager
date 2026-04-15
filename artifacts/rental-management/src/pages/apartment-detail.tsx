import { useParams } from "wouter";
import { useGetApartment, getGetApartmentQueryKey } from "@workspace/api-client-react";
import { Building, MapPin, Grid, Bath, BedDouble, Edit, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

export default function ApartmentDetail() {
  const { id } = useParams<{ id: string }>();
  const apartmentId = Number(id);

  const { data: apartment, isLoading } = useGetApartment(apartmentId, {
    query: {
      enabled: !!apartmentId,
      queryKey: getGetApartmentQueryKey(apartmentId)
    }
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'available': return <Badge className="bg-green-500/10 text-green-700 hover:bg-green-500/20 border-green-500/20">متاح</Badge>;
      case 'rented': return <Badge className="bg-blue-500/10 text-blue-700 hover:bg-blue-500/20 border-blue-500/20">مؤجر</Badge>;
      case 'maintenance': return <Badge className="bg-orange-500/10 text-orange-700 hover:bg-orange-500/20 border-orange-500/20">صيانة</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="md:col-span-2">
            <CardHeader><Skeleton className="h-6 w-32" /></CardHeader>
            <CardContent><Skeleton className="h-32 w-full" /></CardContent>
          </Card>
          <Card>
            <CardHeader><Skeleton className="h-6 w-32" /></CardHeader>
            <CardContent><Skeleton className="h-32 w-full" /></CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!apartment) {
    return <div>شقة غير موجودة</div>;
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            <Building className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
              شقة {apartment.unitNumber}
              {getStatusBadge(apartment.status)}
            </h1>
            <p className="text-muted-foreground mt-1">الطابق {apartment.floor}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <Edit className="h-4 w-4" />
            تعديل
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>تفاصيل الشقة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
              <div className="flex flex-col gap-2 p-4 rounded-lg bg-muted/50">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Grid className="h-4 w-4" />
                  <span className="text-sm font-medium">المساحة</span>
                </div>
                <span className="text-xl font-bold">{apartment.area} م²</span>
              </div>
              <div className="flex flex-col gap-2 p-4 rounded-lg bg-muted/50">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <BedDouble className="h-4 w-4" />
                  <span className="text-sm font-medium">الغرف</span>
                </div>
                <span className="text-xl font-bold">{apartment.bedrooms}</span>
              </div>
              <div className="flex flex-col gap-2 p-4 rounded-lg bg-muted/50">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Bath className="h-4 w-4" />
                  <span className="text-sm font-medium">الحمامات</span>
                </div>
                <span className="text-xl font-bold">{apartment.bathrooms}</span>
              </div>
              <div className="flex flex-col gap-2 p-4 rounded-lg bg-primary/5 border border-primary/10">
                <div className="flex items-center gap-2 text-primary">
                  <Building className="h-4 w-4" />
                  <span className="text-sm font-medium">الإيجار</span>
                </div>
                <span className="text-xl font-bold text-primary">{apartment.monthlyRent.toLocaleString()} د.ك</span>
              </div>
            </div>

            {apartment.description && (
              <div className="space-y-2">
                <h3 className="font-medium text-lg">الوصف</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {apartment.description}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>تاريخ الإضافة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">تاريخ الإنشاء</span>
                  <span className="font-medium">{format(new Date(apartment.createdAt), 'dd MMMM yyyy', { locale: ar })}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-muted-foreground">آخر تحديث</span>
                  <span className="font-medium">{format(new Date(apartment.updatedAt), 'dd MMMM yyyy', { locale: ar })}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}