import { useState } from "react";
import { Link } from "wouter";
import { useListApartments, useCreateApartment, getListApartmentsQueryKey, useDeleteApartment } from "@workspace/api-client-react";
import { Building, Plus, MoreHorizontal, Pencil, Trash2, AlertCircle } from "lucide-react";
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
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

export default function Apartments() {
  const { data: apartments, isLoading } = useListApartments();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">الشقق</h1>
          <p className="text-muted-foreground mt-1">إدارة جميع الوحدات السكنية في العمارة</p>
        </div>
        
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              إضافة شقة
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>إضافة شقة جديدة</DialogTitle>
            </DialogHeader>
            <CreateApartmentForm onSuccess={() => setIsCreateOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <div className="h-2 bg-muted w-full" />
              <CardContent className="p-6">
                <Skeleton className="h-6 w-1/3 mb-4" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-4 w-1/4" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : apartments && apartments.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {apartments.map((apt) => (
            <ApartmentCard key={apt.id} apartment={apt} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-center border rounded-xl bg-card border-dashed">
          <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-4">
            <Building className="h-6 w-6 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-1">لا توجد شقق</h3>
          <p className="text-muted-foreground mb-4 max-w-sm">لم يتم إضافة أي شقق للنظام بعد. قم بإضافة أول شقة للبدء.</p>
          <Button onClick={() => setIsCreateOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            إضافة شقة
          </Button>
        </div>
      )}
    </div>
  );
}

function ApartmentCard({ apartment }: { apartment: any }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const deleteMutation = useDeleteApartment();

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'available': return <Badge className="bg-green-500/10 text-green-700 hover:bg-green-500/20 border-green-500/20">متاح</Badge>;
      case 'rented': return <Badge className="bg-blue-500/10 text-blue-700 hover:bg-blue-500/20 border-blue-500/20">مؤجر</Badge>;
      case 'maintenance': return <Badge className="bg-orange-500/10 text-orange-700 hover:bg-orange-500/20 border-orange-500/20">صيانة</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return "bg-green-500";
      case 'rented': return "bg-blue-500";
      case 'maintenance': return "bg-orange-500";
      default: return "bg-muted";
    }
  };

  const handleDelete = () => {
    deleteMutation.mutate({ id: apartment.id }, {
      onSuccess: () => {
        toast({ title: "تم الحذف بنجاح", description: "تم حذف الشقة من النظام" });
        queryClient.invalidateQueries({ queryKey: getListApartmentsQueryKey() });
      },
      onError: () => {
        toast({ title: "خطأ", description: "حدث خطأ أثناء حذف الشقة", variant: "destructive" });
      }
    });
  };

  return (
    <Card className="overflow-hidden hover-elevate transition-all group">
      <div className={`h-2 w-full ${getStatusColor(apartment.status)}`} />
      <CardContent className="p-0">
        <div className="p-5">
          <div className="flex justify-between items-start mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-xl font-bold">شقة {apartment.unitNumber}</h3>
                {getStatusBadge(apartment.status)}
              </div>
              <p className="text-sm text-muted-foreground">الطابق {apartment.floor}</p>
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <Link href={`/apartments/${apartment.id}`}>
                  <DropdownMenuItem className="cursor-pointer gap-2">
                    <Building className="h-4 w-4" /> التفاصيل
                  </DropdownMenuItem>
                </Link>
                <DropdownMenuItem className="cursor-pointer gap-2">
                  <Pencil className="h-4 w-4" /> تعديل
                </DropdownMenuItem>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-destructive focus:text-destructive cursor-pointer gap-2">
                      <Trash2 className="h-4 w-4" /> حذف
                    </DropdownMenuItem>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>هل أنت متأكد؟</AlertDialogTitle>
                      <AlertDialogDescription>
                        لا يمكن التراجع عن هذا الإجراء. سيتم حذف الشقة بشكل نهائي من النظام.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>إلغاء</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        حذف
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          
          <div className="grid grid-cols-2 gap-y-3 text-sm">
            <div>
              <span className="text-muted-foreground block text-xs mb-1">الإيجار الشهري</span>
              <span className="font-semibold">{apartment.monthlyRent.toLocaleString()} د.ك</span>
            </div>
            <div>
              <span className="text-muted-foreground block text-xs mb-1">المساحة</span>
              <span className="font-semibold">{apartment.area} م²</span>
            </div>
            <div>
              <span className="text-muted-foreground block text-xs mb-1">الغرف</span>
              <span className="font-semibold">{apartment.bedrooms}</span>
            </div>
            <div>
              <span className="text-muted-foreground block text-xs mb-1">الحمامات</span>
              <span className="font-semibold">{apartment.bathrooms}</span>
            </div>
          </div>
        </div>
        <div className="bg-muted/50 p-4 border-t flex justify-end">
          <Link href={`/apartments/${apartment.id}`}>
            <Button variant="secondary" size="sm" className="w-full">
              عرض التفاصيل
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

function CreateApartmentForm({ onSuccess }: { onSuccess: () => void }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const createMutation = useCreateApartment();
  
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      unitNumber: formData.get("unitNumber") as string,
      floor: Number(formData.get("floor")),
      bedrooms: Number(formData.get("bedrooms")),
      bathrooms: Number(formData.get("bathrooms")),
      area: Number(formData.get("area")),
      monthlyRent: Number(formData.get("monthlyRent")),
      status: formData.get("status") as 'available' | 'rented' | 'maintenance',
      description: formData.get("description") as string,
    };

    createMutation.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "تم الإضافة", description: "تمت إضافة الشقة بنجاح" });
        queryClient.invalidateQueries({ queryKey: getListApartmentsQueryKey() });
        onSuccess();
      },
      onError: () => {
        toast({ title: "خطأ", description: "حدث خطأ أثناء إضافة الشقة", variant: "destructive" });
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="unitNumber">رقم الشقة</Label>
          <Input id="unitNumber" name="unitNumber" required placeholder="مثال: 101" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="floor">الطابق</Label>
          <Input id="floor" name="floor" type="number" required placeholder="1" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="bedrooms">عدد الغرف</Label>
          <Input id="bedrooms" name="bedrooms" type="number" required placeholder="3" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="bathrooms">عدد الحمامات</Label>
          <Input id="bathrooms" name="bathrooms" type="number" required placeholder="2" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="area">المساحة (م²)</Label>
          <Input id="area" name="area" type="number" required placeholder="120" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="monthlyRent">الإيجار الشهري (د.ك)</Label>
          <Input id="monthlyRent" name="monthlyRent" type="number" required placeholder="350" />
        </div>
        <div className="space-y-2 col-span-2">
          <Label htmlFor="status">الحالة</Label>
          <Select name="status" defaultValue="available">
            <SelectTrigger>
              <SelectValue placeholder="اختر الحالة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="available">متاح</SelectItem>
              <SelectItem value="rented">مؤجر</SelectItem>
              <SelectItem value="maintenance">صيانة</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <DialogFooter className="pt-4">
        <DialogClose asChild>
          <Button type="button" variant="outline">إلغاء</Button>
        </DialogClose>
        <Button type="submit" disabled={createMutation.isPending}>
          {createMutation.isPending ? "جاري الإضافة..." : "إضافة الشقة"}
        </Button>
      </DialogFooter>
    </form>
  );
}
