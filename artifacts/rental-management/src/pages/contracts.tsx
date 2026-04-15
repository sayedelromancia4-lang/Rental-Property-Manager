import { useState } from "react";
import { Link } from "wouter";
import { useListContracts, useCreateContract, getListContractsQueryKey, useListApartments, useListTenants } from "@workspace/api-client-react";
import { FileText, Plus, MoreHorizontal, Trash2, Edit, Calendar } from "lucide-react";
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

export default function Contracts() {
  const { data: contracts, isLoading } = useListContracts();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">العقود</h1>
          <p className="text-muted-foreground mt-1">إدارة عقود الإيجار الحالية والسابقة</p>
        </div>
        
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              عقد جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>إبرام عقد جديد</DialogTitle>
            </DialogHeader>
            <CreateContractForm onSuccess={() => setIsCreateOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : contracts && contracts.length > 0 ? (
        <div className="space-y-4">
          {contracts.map((contract) => (
            <ContractCard key={contract.id} contract={contract} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-center border rounded-xl bg-card border-dashed">
          <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-4">
            <FileText className="h-6 w-6 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-1">لا توجد عقود</h3>
          <p className="text-muted-foreground mb-4 max-w-sm">لم يتم إضافة أي عقود للنظام. قم بإنشاء أول عقد إيجار.</p>
          <Button onClick={() => setIsCreateOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            عقد جديد
          </Button>
        </div>
      )}
    </div>
  );
}

function ContractCard({ contract }: { contract: any }) {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active': return <Badge className="bg-green-500/10 text-green-700 hover:bg-green-500/20 border-green-500/20">نشط</Badge>;
      case 'expired': return <Badge className="bg-muted text-muted-foreground hover:bg-muted/80">منتهي</Badge>;
      case 'terminated': return <Badge className="bg-destructive/10 text-destructive hover:bg-destructive/20 border-destructive/20">ملغى</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  const getStatusBorder = (status: string) => {
    switch (status) {
      case 'active': return "border-r-4 border-r-green-500";
      case 'expired': return "border-r-4 border-r-muted-foreground";
      case 'terminated': return "border-r-4 border-r-destructive";
      default: return "";
    }
  };

  return (
    <Card className={`overflow-hidden hover-elevate transition-all ${getStatusBorder(contract.status)}`}>
      <CardContent className="p-0">
        <div className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex-1 min-w-0 flex items-start gap-4">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0 hidden sm:flex">
              <FileText className="h-6 w-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <h3 className="text-lg font-bold">عقد شقة {contract.apartment?.unitNumber}</h3>
                {getStatusBadge(contract.status)}
              </div>
              <p className="text-sm font-medium text-foreground line-clamp-1 mb-1">
                المستأجر: {contract.tenant?.name}
              </p>
              <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  المدة: {format(new Date(contract.startDate), 'dd/MM/yyyy')} إلى {format(new Date(contract.endDate), 'dd/MM/yyyy')}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center w-full sm:w-auto gap-4 sm:gap-1 pl-2">
            <div className="text-right">
              <span className="block text-xs text-muted-foreground mb-0.5">الإيجار الشهري</span>
              <span className="font-bold text-lg">{contract.monthlyRent.toLocaleString()} د.ك</span>
            </div>
            
            <div className="flex items-center gap-2">
              <Link href={`/contracts/${contract.id}`}>
                <Button variant="outline" size="sm">التفاصيل</Button>
              </Link>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-9 w-9">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem className="cursor-pointer gap-2">
                    <Edit className="h-4 w-4" /> تعديل
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-destructive focus:text-destructive cursor-pointer gap-2">
                    <Trash2 className="h-4 w-4" /> حذف
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function CreateContractForm({ onSuccess }: { onSuccess: () => void }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const createMutation = useCreateContract();
  
  const { data: apartments } = useListApartments();
  const { data: tenants } = useListTenants();

  const availableApartments = apartments?.filter(a => a.status === 'available') || [];

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      apartmentId: Number(formData.get("apartmentId")),
      tenantId: Number(formData.get("tenantId")),
      startDate: formData.get("startDate") as string,
      endDate: formData.get("endDate") as string,
      monthlyRent: Number(formData.get("monthlyRent")),
      depositAmount: Number(formData.get("depositAmount")),
      paymentDayOfMonth: Number(formData.get("paymentDayOfMonth")),
      status: formData.get("status") as 'active' | 'expired' | 'terminated',
      notes: formData.get("notes") as string || undefined,
    };

    createMutation.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "تم إنشاء العقد", description: "تم حفظ العقد بنجاح" });
        queryClient.invalidateQueries({ queryKey: getListContractsQueryKey() });
        onSuccess();
      },
      onError: () => {
        toast({ title: "خطأ", description: "حدث خطأ أثناء إنشاء العقد", variant: "destructive" });
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2 col-span-2 sm:col-span-1">
          <Label htmlFor="apartmentId">الشقة</Label>
          <Select name="apartmentId" required>
            <SelectTrigger>
              <SelectValue placeholder="اختر الشقة" />
            </SelectTrigger>
            <SelectContent>
              {availableApartments.length === 0 && <SelectItem value="0" disabled>لا توجد شقق متاحة</SelectItem>}
              {availableApartments.map(apt => (
                <SelectItem key={apt.id} value={apt.id.toString()}>
                  شقة {apt.unitNumber} - الطابق {apt.floor}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2 col-span-2 sm:col-span-1">
          <Label htmlFor="tenantId">المستأجر</Label>
          <Select name="tenantId" required>
            <SelectTrigger>
              <SelectValue placeholder="اختر المستأجر" />
            </SelectTrigger>
            <SelectContent>
              {tenants?.map(tenant => (
                <SelectItem key={tenant.id} value={tenant.id.toString()}>
                  {tenant.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2 col-span-2 sm:col-span-1">
          <Label htmlFor="startDate">تاريخ البداية</Label>
          <Input id="startDate" name="startDate" type="date" required />
        </div>
        <div className="space-y-2 col-span-2 sm:col-span-1">
          <Label htmlFor="endDate">تاريخ النهاية</Label>
          <Input id="endDate" name="endDate" type="date" required />
        </div>
        <div className="space-y-2 col-span-2 sm:col-span-1">
          <Label htmlFor="monthlyRent">الإيجار الشهري (د.ك)</Label>
          <Input id="monthlyRent" name="monthlyRent" type="number" required />
        </div>
        <div className="space-y-2 col-span-2 sm:col-span-1">
          <Label htmlFor="depositAmount">مبلغ التأمين (د.ك)</Label>
          <Input id="depositAmount" name="depositAmount" type="number" required defaultValue="0" />
        </div>
        <div className="space-y-2 col-span-2 sm:col-span-1">
          <Label htmlFor="paymentDayOfMonth">يوم الدفع من كل شهر</Label>
          <Input id="paymentDayOfMonth" name="paymentDayOfMonth" type="number" min="1" max="31" required defaultValue="1" />
        </div>
        <div className="space-y-2 col-span-2 sm:col-span-1">
          <Label htmlFor="status">حالة العقد</Label>
          <Select name="status" defaultValue="active">
            <SelectTrigger>
              <SelectValue placeholder="اختر الحالة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">نشط</SelectItem>
              <SelectItem value="expired">منتهي</SelectItem>
              <SelectItem value="terminated">ملغى</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2 col-span-2">
          <Label htmlFor="notes">ملاحظات وشروط إضافية</Label>
          <Input id="notes" name="notes" />
        </div>
      </div>
      <DialogFooter className="pt-4">
        <DialogClose asChild>
          <Button type="button" variant="outline">إلغاء</Button>
        </DialogClose>
        <Button type="submit" disabled={createMutation.isPending}>
          {createMutation.isPending ? "جاري الإنشاء..." : "إبرام العقد"}
        </Button>
      </DialogFooter>
    </form>
  );
}
