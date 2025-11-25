import { describe, expect, it, beforeEach, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import type { User } from "../drizzle/schema";

// Mock database functions with proper implementation
vi.mock("./db", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./db")>();
  return {
    ...actual,
    getPageBySlug: vi.fn().mockResolvedValue(null),
    getAllPages: vi.fn().mockResolvedValue([]),
    createPage: vi.fn().mockResolvedValue({ id: 1 }),
    updatePage: vi.fn().mockResolvedValue({ id: 1 }),
    deletePage: vi.fn().mockResolvedValue(true),
    getAllServices: vi.fn().mockResolvedValue([]),
    getServiceBySlug: vi.fn().mockResolvedValue(null),
    createService: vi.fn().mockResolvedValue({ id: 1 }),
    updateService: vi.fn().mockResolvedValue({ id: 1 }),
    getAllArticles: vi.fn().mockResolvedValue([]),
    getArticleBySlug: vi.fn().mockResolvedValue(null),
    createArticle: vi.fn().mockResolvedValue({ id: 1 }),
    updateArticle: vi.fn().mockResolvedValue({ id: 1 }),
    getAllProjects: vi.fn().mockResolvedValue([]),
    getProjectBySlug: vi.fn().mockResolvedValue(null),
    createProject: vi.fn().mockResolvedValue({ id: 1 }),
    getAllTeamMembers: vi.fn().mockResolvedValue([]),
    getDevelopers: vi.fn().mockResolvedValue([]),
    getTeamMemberBySlug: vi.fn().mockResolvedValue(null),
    createTeamMember: vi.fn().mockResolvedValue({ id: 1 }),
    getAllTestimonials: vi.fn().mockResolvedValue([]),
    createTestimonial: vi.fn().mockResolvedValue({ id: 1 }),
    getAllMedia: vi.fn().mockResolvedValue([]),
    uploadMedia: vi.fn().mockResolvedValue({ id: 1 }),
    createContactSubmission: vi.fn().mockResolvedValue({ id: 1 }),
    getAllContactSubmissions: vi.fn().mockResolvedValue([]),
    createJobApplication: vi.fn().mockResolvedValue({ id: 1 }),
    getAllJobApplications: vi.fn().mockResolvedValue([]),
    logActivity: vi.fn().mockResolvedValue({ id: 1 }),
    getActivityLogs: vi.fn().mockResolvedValue([]),
    getAllUsers: vi.fn().mockResolvedValue([]),
    getUserById: vi.fn().mockResolvedValue(null),
    updateUserRole: vi.fn().mockResolvedValue(null),
    getSetting: vi.fn().mockResolvedValue(null),
    setSetting: vi.fn().mockResolvedValue(null),
  };
});

function createMockContext(role: string = "user", userId: number = 1): TrpcContext {
  const user: User = {
    id: userId,
    openId: `user-${userId}`,
    email: `user${userId}@example.com`,
    name: `Test User ${userId}`,
    loginMethod: "manus",
    role: role as any,
    avatar: null,
    bio: null,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as TrpcContext["res"],
  };
}

describe("tRPC Routers", () => {
  describe("auth", () => {
    it("returns current user from me query", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.auth.me();

      expect(result).toEqual(ctx.user);
    });

    it("clears session cookie on logout", async () => {
      const ctx = createMockContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.auth.logout();

      expect(result).toEqual({ success: true });
      expect(ctx.res.clearCookie).toHaveBeenCalled();
    });
  });

  describe("pages", () => {
    it("should allow public access to getBySlug", async () => {
      const ctx = createMockContext("user");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.pages.getBySlug({ slug: "test" });
      expect(result).toBeDefined();
    });

    it("should allow publisher to create pages", async () => {
      const ctx = createMockContext("publisher");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.pages.create({
        slug: "test-page",
        titleAr: "صفحة اختبار",
        titleEn: "Test Page",
        pageType: "custom",
      });
      expect(result).toBeDefined();
    });

    it("should deny writer from creating pages", async () => {
      const ctx = createMockContext("writer");
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.pages.create({
          slug: "test-page",
          titleAr: "صفحة اختبار",
          titleEn: "Test Page",
          pageType: "custom",
        })
      ).rejects.toThrow("Publisher access required");
    });

    it("should deny non-admin from deleting pages", async () => {
      const ctx = createMockContext("user");
      const caller = appRouter.createCaller(ctx);

      await expect(caller.pages.delete({ id: 1 })).rejects.toThrow("Admin access required");
    });

    it("should allow admin to delete pages", async () => {
      const ctx = createMockContext("admin");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.pages.delete({ id: 1 });
      expect(result).toBe(true);
    });
  });

  describe("articles", () => {
    it("should allow public access to getAll", async () => {
      const ctx = createMockContext("user");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.articles.getAll({ limit: 10, offset: 0 });
      expect(Array.isArray(result)).toBe(true);
    });

    it("should allow publisher to create articles", async () => {
      const ctx = createMockContext("publisher");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.articles.create({
        slug: "test-article",
        titleAr: "مقالة اختبار",
        titleEn: "Test Article",
        contentAr: "محتوى",
        contentEn: "Content",
      });
      expect(result).toBeDefined();
    });
  });

  describe("services", () => {
    it("should allow public access to getAll", async () => {
      const ctx = createMockContext("user");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.services.getAll();
      expect(Array.isArray(result)).toBe(true);
    });

    it("should allow publisher to create services", async () => {
      const ctx = createMockContext("publisher");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.services.create({
        slug: "web-development",
        nameAr: "تطوير المواقع",
        nameEn: "Web Development",
      });
      expect(result).toBeDefined();
    });

    it("should deny writer from creating services", async () => {
      const ctx = createMockContext("writer");
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.services.create({
          slug: "web-development",
          nameAr: "تطوير المواقع",
          nameEn: "Web Development",
        })
      ).rejects.toThrow("Publisher access required");
    });
  });

  describe("projects", () => {
    it("should allow public access to getAll", async () => {
      const ctx = createMockContext("user");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.projects.getAll({ limit: 10 });
      expect(Array.isArray(result)).toBe(true);
    });

    it("should allow publisher to create projects", async () => {
      const ctx = createMockContext("publisher");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.projects.create({
        slug: "project-1",
        nameAr: "مشروع 1",
        nameEn: "Project 1",
      });
      expect(result).toBeDefined();
    });
  });

  describe("team", () => {
    it("should allow public access to getAll", async () => {
      const ctx = createMockContext("user");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.team.getAll();
      expect(Array.isArray(result)).toBe(true);
    });

    it("should allow public access to getDevelopers", async () => {
      const ctx = createMockContext("user");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.team.getDevelopers();
      expect(Array.isArray(result)).toBe(true);
    });

    it("should allow publisher to create team members", async () => {
      const ctx = createMockContext("publisher");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.team.create({
        slug: "developer-1",
        nameAr: "محمد العموري",
        nameEn: "Mohammed Alamouri",
        isDeveloper: true,
      });
      expect(result).toBeDefined();
    });
  });

  describe("media", () => {
    it("should allow public access to getAll media", async () => {
      const ctx = createMockContext("user");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.media.getAll({ limit: 20 });
      expect(Array.isArray(result)).toBe(true);
    });

    it("should allow publisher to upload media", async () => {
      const ctx = createMockContext("publisher");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.media.upload({
        url: "https://example.com/image.jpg",
        type: "image",
      });
      expect(result).toBeDefined();
    });
  });

  describe("testimonials", () => {
    it("should allow public access to getAll testimonials", async () => {
      const ctx = createMockContext("user");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.testimonials.getAll();
      expect(Array.isArray(result)).toBe(true);
    });

    it("should allow publisher to create testimonials", async () => {
      const ctx = createMockContext("publisher");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.testimonials.create({
        clientNameAr: "العميل",
        clientNameEn: "Client",
        contentAr: "محتوى التقييم",
        contentEn: "Review content",
      });
      expect(result).toBeDefined();
    });
  });

  describe("contact", () => {
    it("should allow public submission of contact form", async () => {
      const ctx = createMockContext("user");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.contact.submit({
        name: "Test User",
        email: "test@example.com",
        subject: "Test Subject",
        message: "Test message",
      });
      expect(result).toBeDefined();
    });

    it("should deny public access to getAll contact submissions", async () => {
      const ctx = createMockContext("user");
      const caller = appRouter.createCaller(ctx);

      await expect(caller.contact.getAll()).rejects.toThrow("Admin access required");
    });

    it("should allow admin to view all contact submissions", async () => {
      const ctx = createMockContext("admin");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.contact.getAll();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe("jobs", () => {
    it("should allow public job application submission", async () => {
      const ctx = createMockContext("user");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.jobs.submit({
        name: "Test Applicant",
        email: "applicant@example.com",
        position: "Developer",
        resume: "https://example.com/resume.pdf",
      });
      expect(result).toBeDefined();
    });

    it("should deny public access to getAll applications", async () => {
      const ctx = createMockContext("user");
      const caller = appRouter.createCaller(ctx);

      await expect(caller.jobs.getAll()).rejects.toThrow("Admin access required");
    });

    it("should allow admin to view all applications", async () => {
      const ctx = createMockContext("admin");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.jobs.getAll();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe("users", () => {
    it("should deny non-admin from viewing all users", async () => {
      const ctx = createMockContext("publisher");
      const caller = appRouter.createCaller(ctx);

      await expect(caller.users.getAll()).rejects.toThrow("Admin access required");
    });

    it("should allow admin to view all users", async () => {
      const ctx = createMockContext("admin");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.users.getAll();
      expect(Array.isArray(result)).toBe(true);
    });

    it("should allow admin to update user role", async () => {
      const ctx = createMockContext("admin");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.users.updateRole({
        userId: 2,
        role: "publisher",
      });
      expect(result).toBeDefined();
    });

    it("should deny non-admin from updating user roles", async () => {
      const ctx = createMockContext("publisher");
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.users.updateRole({
          userId: 2,
          role: "publisher",
        })
      ).rejects.toThrow("Admin access required");
    });
  });

  describe("settings", () => {
    it("should deny non-admin from getting settings", async () => {
      const ctx = createMockContext("publisher");
      const caller = appRouter.createCaller(ctx);

      await expect(caller.settings.get({ key: "site_name" })).rejects.toThrow(
        "Admin access required"
      );
    });

    it("should allow admin to get settings", async () => {
      const ctx = createMockContext("admin");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.settings.get({ key: "site_name" });
      expect(result).toBeDefined();
    });

    it("should allow admin to set settings", async () => {
      const ctx = createMockContext("admin");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.settings.set({
        key: "site_name",
        value: "Lebo Digital",
        type: "string",
      });
      expect(result).toBeDefined();
    });

    it("should deny non-admin from setting settings", async () => {
      const ctx = createMockContext("publisher");
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.settings.set({
          key: "site_name",
          value: "Lebo Digital",
          type: "string",
        })
      ).rejects.toThrow("Admin access required");
    });
  });

  describe("logs", () => {
    it("should deny non-admin from viewing activity logs", async () => {
      const ctx = createMockContext("publisher");
      const caller = appRouter.createCaller(ctx);

      await expect(caller.logs.getAll({ limit: 50 })).rejects.toThrow("Admin access required");
    });

    it("should allow admin to view activity logs", async () => {
      const ctx = createMockContext("admin");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.logs.getAll({ limit: 50 });
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe("role-based access control", () => {
    it("admin should have access to all admin routes", async () => {
      const ctx = createMockContext("admin");
      const caller = appRouter.createCaller(ctx);

      const users = await caller.users.getAll();
      const contacts = await caller.contact.getAll();
      const logs = await caller.logs.getAll({ limit: 50 });

      expect(Array.isArray(users)).toBe(true);
      expect(Array.isArray(contacts)).toBe(true);
      expect(Array.isArray(logs)).toBe(true);
    });

    it("manager should have access to publisher routes", async () => {
      const ctx = createMockContext("manager");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.pages.create({
        slug: "test",
        titleAr: "اختبار",
        titleEn: "Test",
        pageType: "custom",
      });
      expect(result).toBeDefined();
    });

    it("writer should not have access to publisher routes", async () => {
      const ctx = createMockContext("writer");
      const caller = appRouter.createCaller(ctx);

      await expect(
        caller.pages.create({
          slug: "test",
          titleAr: "اختبار",
          titleEn: "Test",
          pageType: "custom",
        })
      ).rejects.toThrow("Publisher access required");
    });

    it("regular user should have public access only", async () => {
      const ctx = createMockContext("user");
      const caller = appRouter.createCaller(ctx);

      // Public access should work
      const pages = await caller.pages.getAll({});
      const articles = await caller.articles.getAll({ limit: 10, offset: 0 });
      const services = await caller.services.getAll();

      expect(Array.isArray(pages)).toBe(true);
      expect(Array.isArray(articles)).toBe(true);
      expect(Array.isArray(services)).toBe(true);

      // Admin access should fail
      await expect(caller.users.getAll()).rejects.toThrow("Admin access required");
    });
  });
});
