import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Edit2, Trash2, Eye, EyeOff } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function DashboardPages() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<{
    slug: string;
    titleAr: string;
    titleEn: string;
    descriptionAr: string;
    descriptionEn: string;
    contentAr: string;
    contentEn: string;
    pageType: string;
    status: "draft" | "published" | "archived";
  }>({
    slug: "",
    titleAr: "",
    titleEn: "",
    descriptionAr: "",
    descriptionEn: "",
    contentAr: "",
    contentEn: "",
    pageType: "custom",
    status: "draft" as const,
  });

  // Redirect if not authenticated
  useEffect(() => {
    if (!loading && (!isAuthenticated || !["admin", "manager", "publisher"].includes(user?.role || ""))) {
      navigate("/", { replace: true });
    }
  }, [loading, isAuthenticated, user?.role, navigate]);

  const allPages = trpc.pages.getAll.useQuery({});
  const createPageMutation = trpc.pages.create.useMutation({
    onSuccess: () => {
      allPages.refetch();
      resetForm();
      setIsOpen(false);
    },
  });
  const updatePageMutation = trpc.pages.update.useMutation({
    onSuccess: () => {
      allPages.refetch();
      resetForm();
      setIsOpen(false);
    },
  });
  const deletePageMutation = trpc.pages.delete.useMutation({
    onSuccess: () => {
      allPages.refetch();
    },
  });

  const resetForm = () => {
    setFormData({
      slug: "",
      titleAr: "",
      titleEn: "",
      descriptionAr: "",
      descriptionEn: "",
      contentAr: "",
      contentEn: "",
      pageType: "custom",
      status: "draft" as const,
    });
    setEditingId(null);
  };

  const handleSubmit = async () => {
    if (editingId) {
      await updatePageMutation.mutateAsync({
        id: editingId,
        titleAr: formData.titleAr,
        titleEn: formData.titleEn,
        contentAr: formData.contentAr,
        contentEn: formData.contentEn,
        status: formData.status,
      });
    } else {
      await createPageMutation.mutateAsync({
        slug: formData.slug,
        titleAr: formData.titleAr,
        titleEn: formData.titleEn,
        descriptionAr: formData.descriptionAr,
        descriptionEn: formData.descriptionEn,
        contentAr: formData.contentAr,
        contentEn: formData.contentEn,
        pageType: formData.pageType,
        status: formData.status,
      });
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("هل أنت متأكد من حذف هذه الصفحة؟")) {
      await deletePageMutation.mutateAsync({ id });
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (!isAuthenticated || !["admin", "manager", "publisher"].includes(user?.role || "")) {
    return null;
  }

  const pageTypes = [
    { value: "home", label: "الصفحة الرئيسية" },
    { value: "about", label: "من نحن" },
    { value: "services", label: "الخدمات" },
    { value: "portfolio", label: "الأعمال" },
    { value: "team", label: "الفريق" },
    { value: "blog", label: "المدونة" },
    { value: "contact", label: "التواصل" },
    { value: "faq", label: "الأسئلة الشائعة" },
    { value: "privacy", label: "سياسة الخصوصية" },
    { value: "terms", label: "الشروط والأحكام" },
    { value: "careers", label: "الوظائف" },
    { value: "partners", label: "الشركاء" },
    { value: "gallery", label: "المعرض" },
    { value: "custom", label: "صفحة مخصصة" },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">إدارة الصفحات</h1>
            <p className="text-muted-foreground mt-2">
              أنشئ وعدّل صفحات الموقع بسهولة
            </p>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => resetForm()}>
                <Plus className="h-4 w-4 mr-2" />
                صفحة جديدة
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingId ? "تعديل الصفحة" : "إنشاء صفحة جديدة"}
                </DialogTitle>
                <DialogDescription>
                  أضف أو عدّل محتوى الصفحة
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                {/* Slug */}
                <div>
                  <label className="text-sm font-medium">رابط الصفحة (Slug)</label>
                  <Input
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    placeholder="about-us"
                    className="mt-1"
                  />
                </div>

                {/* Page Type */}
                <div>
                  <label className="text-sm font-medium">نوع الصفحة</label>
                  <Select value={formData.pageType} onValueChange={(value: string) => setFormData({ ...formData, pageType: value })}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {pageTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Arabic Title */}
                <div>
                  <label className="text-sm font-medium">العنوان (عربي)</label>
                  <Input
                    value={formData.titleAr}
                    onChange={(e) => setFormData({ ...formData, titleAr: e.target.value })}
                    placeholder="أدخل العنوان بالعربية"
                    className="mt-1"
                  />
                </div>

                {/* English Title */}
                <div>
                  <label className="text-sm font-medium">العنوان (إنجليزي)</label>
                  <Input
                    value={formData.titleEn}
                    onChange={(e) => setFormData({ ...formData, titleEn: e.target.value })}
                    placeholder="Enter title in English"
                    className="mt-1"
                  />
                </div>

                {/* Arabic Description */}
                <div>
                  <label className="text-sm font-medium">الوصف (عربي)</label>
                  <Textarea
                    value={formData.descriptionAr}
                    onChange={(e) => setFormData({ ...formData, descriptionAr: e.target.value })}
                    placeholder="أدخل الوصف بالعربية"
                    className="mt-1 min-h-20"
                  />
                </div>

                {/* English Description */}
                <div>
                  <label className="text-sm font-medium">الوصف (إنجليزي)</label>
                  <Textarea
                    value={formData.descriptionEn}
                    onChange={(e) => setFormData({ ...formData, descriptionEn: e.target.value })}
                    placeholder="Enter description in English"
                    className="mt-1 min-h-20"
                  />
                </div>

                {/* Arabic Content */}
                <div>
                  <label className="text-sm font-medium">المحتوى (عربي)</label>
                  <Textarea
                    value={formData.contentAr}
                    onChange={(e) => setFormData({ ...formData, contentAr: e.target.value })}
                    placeholder="أدخل المحتوى بالعربية"
                    className="mt-1 min-h-32 font-mono text-sm"
                  />
                </div>

                {/* English Content */}
                <div>
                  <label className="text-sm font-medium">المحتوى (إنجليزي)</label>
                  <Textarea
                    value={formData.contentEn}
                    onChange={(e) => setFormData({ ...formData, contentEn: e.target.value })}
                    placeholder="Enter content in English"
                    className="mt-1 min-h-32 font-mono text-sm"
                  />
                </div>

                {/* Status */}
                <div>
                  <label className="text-sm font-medium">الحالة</label>
                  <Select value={formData.status} onValueChange={(value: string) => setFormData({ ...formData, status: value as "draft" | "published" | "archived" })}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="اختر الحالة" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">مسودة</SelectItem>
                      <SelectItem value="published">منشورة</SelectItem>
                      <SelectItem value="archived">مؤرشفة</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 justify-end pt-4">
                  <Button variant="outline" onClick={() => setIsOpen(false)}>
                    إلغاء
                  </Button>
                  <Button onClick={handleSubmit} disabled={createPageMutation.isPending || updatePageMutation.isPending}>
                    {editingId ? "حفظ التعديلات" : "إنشاء الصفحة"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Pages List */}
        <Card>
          <CardHeader>
            <CardTitle>الصفحات المتاحة</CardTitle>
            <CardDescription>
              {allPages.data?.length || 0} صفحة
            </CardDescription>
          </CardHeader>
          <CardContent>
            {allPages.isLoading ? (
              <div className="text-center py-8">جاري التحميل...</div>
            ) : allPages.data?.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                لا توجد صفحات حالياً
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-right py-3 px-4">العنوان</th>
                      <th className="text-right py-3 px-4">النوع</th>
                      <th className="text-right py-3 px-4">الحالة</th>
                      <th className="text-right py-3 px-4">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allPages.data?.map((page) => (
                      <tr key={page.id} className="border-b hover:bg-muted/50">
                        <td className="py-3 px-4">{page.titleAr}</td>
                        <td className="py-3 px-4">{page.pageType}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            page.status === "published" ? "bg-green-100 text-green-800" :
                            page.status === "draft" ? "bg-yellow-100 text-yellow-800" :
                            "bg-gray-100 text-gray-800"
                          }`}>
                            {page.status === "published" ? "منشورة" : page.status === "draft" ? "مسودة" : "مؤرشفة"}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setFormData({
                                  slug: page.slug,
                                  titleAr: page.titleAr,
                                  titleEn: page.titleEn,
                                  descriptionAr: page.descriptionAr || "",
                                  descriptionEn: page.descriptionEn || "",
                                  contentAr: page.contentAr || "",
                                  contentEn: page.contentEn || "",
                                  pageType: page.pageType,
                                  status: page.status as "draft" | "published" | "archived",
                                });
                                setEditingId(page.id);
                                setIsOpen(true);
                              }}
                            >
                              <Edit2 className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(page.id)}
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
