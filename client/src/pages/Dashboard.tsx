import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart3, FileText, Users, Settings, Activity, AlertCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function Dashboard() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  // Redirect if not authenticated or not admin/manager
  useEffect(() => {
    if (!loading && (!isAuthenticated || !["admin", "manager", "publisher"].includes(user?.role || ""))) {
      navigate("/", { replace: true });
    }
  }, [loading, isAuthenticated, user?.role, navigate]);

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

  const dashboardSections = [
    {
      title: "المحتوى",
      description: "إدارة الصفحات والمقالات",
      icon: FileText,
      items: [
        { label: "الصفحات", href: "/dashboard/pages" },
        { label: "المقالات", href: "/dashboard/articles" },
        { label: "الخدمات", href: "/dashboard/services" },
        { label: "المشاريع", href: "/dashboard/projects" },
      ],
    },
    {
      title: "الفريق والوسائط",
      description: "إدارة الفريق والصور والفيديوهات",
      icon: Users,
      items: [
        { label: "الفريق", href: "/dashboard/team" },
        { label: "المطورين", href: "/dashboard/developers" },
        { label: "الوسائط", href: "/dashboard/media" },
        { label: "التقييمات", href: "/dashboard/testimonials" },
      ],
    },
    {
      title: "التفاعل",
      description: "إدارة الاستفسارات والطلبات",
      icon: Activity,
      items: [
        { label: "رسائل التواصل", href: "/dashboard/contact" },
        { label: "طلبات الوظائف", href: "/dashboard/jobs" },
      ],
    },
  ];

  const adminSections = [
    {
      title: "الإدارة",
      description: "إدارة المستخدمين والأدوار",
      icon: Settings,
      items: [
        { label: "المستخدمين", href: "/dashboard/users" },
        { label: "الأدوار والصلاحيات", href: "/dashboard/permissions" },
        { label: "الإعدادات", href: "/dashboard/settings" },
      ],
    },
    {
      title: "المراقبة",
      description: "سجلات الأنشطة والأخطاء",
      icon: BarChart3,
      items: [
        { label: "سجل الأنشطة", href: "/dashboard/logs" },
        { label: "الأخطاء", href: "/dashboard/errors" },
      ],
    },
  ];

  const visibleSections =
    user?.role === "admin"
      ? [...dashboardSections, ...adminSections]
      : dashboardSections;

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">لوحة التحكم</h1>
          <p className="text-muted-foreground mt-2">
            أهلاً بك {user?.name}، إدارة محتوى موقع Lebo Digital
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">المقالات</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">--</div>
              <p className="text-xs text-muted-foreground">مقالات منشورة</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">المشاريع</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">--</div>
              <p className="text-xs text-muted-foreground">مشاريع مكتملة</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">الفريق</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">--</div>
              <p className="text-xs text-muted-foreground">أعضاء الفريق</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">الرسائل</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">--</div>
              <p className="text-xs text-muted-foreground">رسائل جديدة</p>
            </CardContent>
          </Card>
        </div>

        {/* Dashboard Sections */}
        <div className="grid gap-6">
          {visibleSections.map((section) => {
            const Icon = section.icon;
            return (
              <Card key={section.title}>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Icon className="h-5 w-5" />
                    <div>
                      <CardTitle>{section.title}</CardTitle>
                      <CardDescription>{section.description}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-4">
                    {section.items.map((item) => (
                      <Button
                        key={item.href}
                        variant="outline"
                        className="justify-start"
                        onClick={() => navigate(item.href, { replace: false })}
                      >
                        {item.label}
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
}
