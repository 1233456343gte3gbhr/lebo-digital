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
import { Plus, Edit2, Trash2, Eye } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function DashboardArticles() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<{
    slug: string;
    titleAr: string;
    titleEn: string;
    excerptAr: string;
    excerptEn: string;
    contentAr: string;
    contentEn: string;
    categoryAr: string;
    categoryEn: string;
    tagsAr: string;
    tagsEn: string;
    status: "draft" | "published" | "archived";
  }>({
    slug: "",
    titleAr: "",
    titleEn: "",
    excerptAr: "",
    excerptEn: "",
    contentAr: "",
    contentEn: "",
    categoryAr: "",
    categoryEn: "",
    tagsAr: "",
    tagsEn: "",
    status: "draft" as const,
  });

  useEffect(() => {
    if (!loading && (!isAuthenticated || !["admin", "manager", "publisher"].includes(user?.role || ""))) {
      navigate("/", { replace: true });
    }
  }, [loading, isAuthenticated, user?.role, navigate]);

  const allArticles = trpc.articles.getAll.useQuery({ limit: 100, offset: 0 });
  const createArticleMutation = trpc.articles.create.useMutation({
    onSuccess: () => {
      allArticles.refetch();
      resetForm();
      setIsOpen(false);
    },
  });
  const updateArticleMutation = trpc.articles.update.useMutation({
    onSuccess: () => {
      allArticles.refetch();
      resetForm();
      setIsOpen(false);
    },
  });

  const resetForm = () => {
    setFormData({
      slug: "",
      titleAr: "",
      titleEn: "",
      excerptAr: "",
      excerptEn: "",
      contentAr: "",
      contentEn: "",
      categoryAr: "",
      categoryEn: "",
      tagsAr: "",
      tagsEn: "",
      status: "draft" as const,
    } as const);
    setEditingId(null);
  };

  const handleSubmit = async () => {
    if (editingId) {
      await updateArticleMutation.mutateAsync({
        id: editingId,
        titleAr: formData.titleAr,
        titleEn: formData.titleEn,
        contentAr: formData.contentAr,
        contentEn: formData.contentEn,
        status: formData.status,
      });
    } else {
      await createArticleMutation.mutateAsync({
        slug: formData.slug,
        titleAr: formData.titleAr,
        titleEn: formData.titleEn,
        excerptAr: formData.excerptAr,
        excerptEn: formData.excerptEn,
        contentAr: formData.contentAr,
        contentEn: formData.contentEn,
        categoryAr: formData.categoryAr,
        categoryEn: formData.categoryEn,
        tagsAr: formData.tagsAr,
        tagsEn: formData.tagsEn,
        status: formData.status,
      });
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

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">إدارة المقالات</h1>
            <p className="text-muted-foreground mt-2">
              أنشئ وعدّل المقالات والدروس والنصائح التقنية
            </p>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => {
                resetForm();
              }}>
                <Plus className="h-4 w-4 mr-2" />
                مقالة جديدة
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingId ? "تعديل المقالة" : "إنشاء مقالة جديدة"}
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-4">
                <Input
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  placeholder="رابط المقالة"
                  className="mt-1"
                />

                <div>
                  <label className="text-sm font-medium">العنوان (عربي)</label>
                  <Input
                    value={formData.titleAr}
                    onChange={(e) => setFormData({ ...formData, titleAr: e.target.value })}
                    placeholder="العنوان بالعربية"
                    className="mt-1"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">العنوان (إنجليزي)</label>
                  <Input
                    value={formData.titleEn}
                    onChange={(e) => setFormData({ ...formData, titleEn: e.target.value })}
                    placeholder="Title in English"
                    className="mt-1"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">الملخص (عربي)</label>
                  <Textarea
                    value={formData.excerptAr}
                    onChange={(e) => setFormData({ ...formData, excerptAr: e.target.value })}
                    placeholder="ملخص المقالة"
                    className="mt-1 min-h-20"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">الملخص (إنجليزي)</label>
                  <Textarea
                    value={formData.excerptEn}
                    onChange={(e) => setFormData({ ...formData, excerptEn: e.target.value })}
                    placeholder="Article excerpt"
                    className="mt-1 min-h-20"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">المحتوى (عربي)</label>
                  <Textarea
                    value={formData.contentAr}
                    onChange={(e) => setFormData({ ...formData, contentAr: e.target.value })}
                    placeholder="محتوى المقالة"
                    className="mt-1 min-h-40 font-mono text-sm"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">المحتوى (إنجليزي)</label>
                  <Textarea
                    value={formData.contentEn}
                    onChange={(e) => setFormData({ ...formData, contentEn: e.target.value })}
                    placeholder="Article content"
                    className="mt-1 min-h-40 font-mono text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">الفئة (عربي)</label>
                    <Input
                      value={formData.categoryAr}
                      onChange={(e) => setFormData({ ...formData, categoryAr: e.target.value })}
                      placeholder="مثال: تطوير ويب"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">الفئة (إنجليزي)</label>
                    <Input
                      value={formData.categoryEn}
                      onChange={(e) => setFormData({ ...formData, categoryEn: e.target.value })}
                      placeholder="e.g. Web Development"
                      className="mt-1"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium">الحالة</label>
                  <Select value={formData.status} onValueChange={(value: string) => setFormData(prev => ({ ...prev, status: value as "draft" | "published" | "archived" }))}>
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

                <div className="flex gap-2 justify-end pt-4">
                  <Button variant="outline" onClick={() => setIsOpen(false)}>
                    إلغاء
                  </Button>
                  <Button onClick={handleSubmit} disabled={createArticleMutation.isPending || updateArticleMutation.isPending}>
                    {editingId ? "حفظ التعديلات" : "إنشاء المقالة"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>المقالات المتاحة</CardTitle>
            <CardDescription>
              {allArticles.data?.length || 0} مقالة
            </CardDescription>
          </CardHeader>
          <CardContent>
            {allArticles.isLoading ? (
              <div className="text-center py-8">جاري التحميل...</div>
            ) : allArticles.data?.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                لا توجد مقالات حالياً
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-right py-3 px-4">العنوان</th>
                      <th className="text-right py-3 px-4">الفئة</th>
                      <th className="text-right py-3 px-4">الحالة</th>
                      <th className="text-right py-3 px-4">المشاهدات</th>
                      <th className="text-right py-3 px-4">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allArticles.data?.map((article) => (
                      <tr key={article.id} className="border-b hover:bg-muted/50">
                        <td className="py-3 px-4">{article.titleAr}</td>
                        <td className="py-3 px-4">{article.categoryAr || "-"}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            article.status === "published" ? "bg-green-100 text-green-800" :
                            article.status === "draft" ? "bg-yellow-100 text-yellow-800" :
                            "bg-gray-100 text-gray-800"
                          }`}>
                            {article.status === "published" ? "منشورة" : article.status === "draft" ? "مسودة" : "مؤرشفة"}
                          </span>
                        </td>
                        <td className="py-3 px-4">{article.views}</td>
                        <td className="py-3 px-4">
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setFormData({
                                  slug: article.slug,
                                  titleAr: article.titleAr,
                                  titleEn: article.titleEn,
                                  excerptAr: article.excerptAr || "",
                                  excerptEn: article.excerptEn || "",
                                  contentAr: article.contentAr,
                                  contentEn: article.contentEn,
                                  categoryAr: article.categoryAr || "",
                                  categoryEn: article.categoryEn || "",
                                  tagsAr: article.tagsAr || "",
                                  tagsEn: article.tagsEn || "",
                                  status: (article.status || "draft") as "draft" | "published" | "archived",
                                });
                                setEditingId(article.id);
                                setIsOpen(true);
                              }}
                            >
                              <Edit2 className="h-4 w-4" />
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
