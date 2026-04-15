import { useState } from "react";
import { Link } from "wouter";
import { useListTenants, useCreateTenant, getListTenantsQueryKey, useDeleteTenant } from "@workspace/api-client-react";
import { Users, Plus, MoreHorizontal, Pencil, Trash2, Phone, Mail, FileText } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function Tenants() {
  const { data: tenants, isLoading } = useListTenants();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredTenants = tenants?.filter(t => 
    t.name.includes(searchTerm) || 
    t.nationalId.includes(searchTerm) || 
    t.phone.includes(searchTerm)
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">المستأجرون</h1>
          <p className="text-muted-foreground mt-1">إدارة بيانات المستأجرين والتواصل معهم</p>
        </div>
        
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              إضافة مستأجر
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>إضافة مستأجر جديد</DialogTitle>
            </DialogHeader>
            <CreateTenantForm onSuccess={() => setIsCreateOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center gap-2 max-w-sm">
        <Input 
          placeholder="بحث بالاسم، رقم الهاتف، أو الرقم المدني..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="flex items-center gap-4 mb-4">
                  <Skeleton className="h-12 w-12 rounded-full" />
                  <div className="space-y-2">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredTenants && filteredTenants.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredTenants.map((tenant) => (
            <TenantCard key={tenant.id} tenant={tenant} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-center border rounded-xl bg-card border-dashed">
          <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-4">
            <Users className="h-6 w-6 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-1">لا يوجد مستأجرين</h3>
          <p className="text-muted-foreground mb-4 max-w-sm">لم يتم العثور على أي مستأجرين يطابقون بحثك أو لم يتم إضافة أي مستأجر بعد.</p>
        </div>
      )}
    </div>
  );
}

function TenantCard({ tenant }: { tenant: any }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const deleteMutation = useDeleteTenant();

  const handleDelete = () => {
    deleteMutation.mutate({ id: tenant.id }, {
      onSuccess: () => {
        toast({ title: "تم الحذف بنجاح", description: "تم حذف المستأجر من النظام" });
        queryClient.invalidateQueries({ queryKey: getListTenantsQueryKey() });
      },
      onError: () => {
        toast({ title: "خطأ", description: "حدث خطأ أثناء حذف المستأجر", variant: "destructive" });
      }
    });
  };

  const initials = tenant.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2);

  return (
    <Card className="overflow-hidden hover-elevate transition-all group">
      <CardContent className="p-0">
        <div className="p-5">
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12 border border-border">
                <AvatarFallback className="bg-primary/10 text-primary font-bold text-lg">{initials}</AvatarFallback>
              </Avatar>
              <div>
                <h3 className="text-lg font-bold line-clamp-1">{tenant.name}</h3>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <FileText className="h-3 w-3" />
                  الرقم المدني: {tenant.nationalId}
                </p>
              </div>
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <Link href={`/tenants/${tenant.id}`}>
                  <DropdownMenuItem className="cursor-pointer gap-2">
                    <Users className="h-4 w-4" /> التفاصيل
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
                        لا يمكن التراجع عن هذا الإجراء. سيتم حذف المستأجر بشكل نهائي من النظام.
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
          
          <div className="space-y-2 mt-4 text-sm bg-muted/30 rounded-lg p-3">
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <span dir="ltr">{tenant.phone}</span>
            </div>
            {tenant.email && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Mail className="h-4 w-4" />
                <span className="truncate">{tenant.email}</span>
              </div>
            )}
          </div>
        </div>
        <div className="bg-muted/50 p-4 border-t flex justify-end">
          <Link href={`/tenants/${tenant.id}`}>
            <Button variant="secondary" size="sm" className="w-full">
              عرض الملف
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

function CreateTenantForm({ onSuccess }: { onSuccess: () => void }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const createMutation = useCreateTenant();
  
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name") as string,
      nationalId: formData.get("nationalId") as string,
      phone: formData.get("phone") as string,
      email: formData.get("email") as string || undefined,
      notes: formData.get("notes") as string || undefined,
    };

    createMutation.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "تم الإضافة", description: "تمت إضافة المستأجر بنجاح" });
        queryClient.invalidateQueries({ queryKey: getListTenantsQueryKey() });
        onSuccess();
      },
      onError: () => {
        toast({ title: "خطأ", description: "حدث خطأ أثناء إضافة المستأجر", variant: "destructive" });
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-4">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">الاسم الكامل</Label>
          <Input id="name" name="name" required placeholder="الاسم الرباعي" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="nationalId">الرقم المدني / الهوية</Label>
            <Input id="nationalId" name="nationalId" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">رقم الهاتف</Label>
            <Input id="phone" name="phone" required dir="ltr" className="text-right" />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">البريد الإلكتروني (اختياري)</Label>
          <Input id="email" name="email" type="email" dir="ltr" className="text-right" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="notes">ملاحظات (اختياري)</Label>
          <Input id="notes" name="notes" />
        </div>
      </div>
      <DialogFooter className="pt-4">
        <DialogClose asChild>
          <Button type="button" variant="outline">إلغاء</Button>
        </DialogClose>
        <Button type="submit" disabled={createMutation.isPending}>
          {createMutation.isPending ? "جاري الإضافة..." : "إضافة المستأجر"}
        </Button>
      </DialogFooter>
    </form>
  );
}
