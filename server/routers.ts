import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import * as db from "./db";

// Helper to check admin role
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin" && ctx.user.role !== "manager") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

// Helper to check publisher role
const publisherProcedure = protectedProcedure.use(({ ctx, next }) => {
  const allowedRoles = ["admin", "manager", "publisher"];
  if (!allowedRoles.includes(ctx.user.role)) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Publisher access required" });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,

  // ============ Auth Routes ============
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // ============ Pages Routes ============
  pages: router({
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return await db.getPageBySlug(input.slug);
      }),

    getAll: publicProcedure
      .input(
        z.object({
          pageType: z.string().optional(),
        })
      )
      .query(async ({ input }) => {
        return await db.getAllPages(input.pageType);
      }),

    create: publisherProcedure
      .input(
        z.object({
          slug: z.string(),
          titleAr: z.string(),
          titleEn: z.string(),
          descriptionAr: z.string().optional(),
          descriptionEn: z.string().optional(),
          contentAr: z.string().optional(),
          contentEn: z.string().optional(),
          pageType: z.string(),
          status: z.enum(["draft", "published", "archived"]).default("draft"),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return await db.createPage({
          ...input,
          createdBy: ctx.user.id,
          status: input.status as any,
          pageType: input.pageType as any,
        });
      }),

    update: publisherProcedure
      .input(
        z.object({
          id: z.number(),
          titleAr: z.string().optional(),
          titleEn: z.string().optional(),
          contentAr: z.string().optional(),
          contentEn: z.string().optional(),
          status: z.enum(["draft", "published", "archived"]).optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const { id, ...data } = input;
        return await db.updatePage(id, {
          ...data,
          updatedBy: ctx.user.id,
        });
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        return await db.deletePage(input.id);
      }),
  }),

  // ============ Articles Routes ============
  articles: router({
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return await db.getArticleBySlug(input.slug);
      }),

    getAll: publicProcedure
      .input(
        z.object({
          limit: z.number().default(10),
          offset: z.number().default(0),
        })
      )
      .query(async ({ input }) => {
        return await db.getAllArticles(input.limit, input.offset);
      }),

    create: publisherProcedure
      .input(
        z.object({
          slug: z.string(),
          titleAr: z.string(),
          titleEn: z.string(),
          contentAr: z.string(),
          contentEn: z.string(),
          excerptAr: z.string().optional(),
          excerptEn: z.string().optional(),
          categoryAr: z.string().optional(),
          categoryEn: z.string().optional(),
          tagsAr: z.string().optional(),
          tagsEn: z.string().optional(),
          featuredImage: z.string().optional(),
          status: z.enum(["draft", "published", "archived"]).default("draft"),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return await db.createArticle({
          ...input,
          createdBy: ctx.user.id,
          status: input.status as any,
          publishedAt: input.status === "published" ? new Date() : null,
        });
      }),

    update: publisherProcedure
      .input(
        z.object({
          id: z.number(),
          titleAr: z.string().optional(),
          titleEn: z.string().optional(),
          contentAr: z.string().optional(),
          contentEn: z.string().optional(),
          status: z.enum(["draft", "published", "archived"]).optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const { id, ...data } = input;
        return await db.updateArticle(id, {
          ...data,
          updatedBy: ctx.user.id,
        });
      }),
  }),

  // ============ Services Routes ============
  services: router({
    getAll: publicProcedure.query(async () => {
      return await db.getAllServices();
    }),

    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return await db.getServiceBySlug(input.slug);
      }),

    create: publisherProcedure
      .input(
        z.object({
          slug: z.string(),
          nameAr: z.string(),
          nameEn: z.string(),
          descriptionAr: z.string().optional(),
          descriptionEn: z.string().optional(),
          icon: z.string().optional(),
          image: z.string().optional(),
          order: z.number().default(0),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return await db.createService({
          ...input,
          createdBy: ctx.user.id,
        });
      }),

    update: publisherProcedure
      .input(
        z.object({
          id: z.number(),
          nameAr: z.string().optional(),
          nameEn: z.string().optional(),
          descriptionAr: z.string().optional(),
          descriptionEn: z.string().optional(),
          order: z.number().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const { id, ...data } = input;
        return await db.updateService(id, {
          ...data,
          updatedBy: ctx.user.id,
        });
      }),
  }),

  // ============ Projects Routes ============
  projects: router({
    getAll: publicProcedure
      .input(
        z.object({
          limit: z.number().default(10),
        })
      )
      .query(async ({ input }) => {
        return await db.getAllProjects(input.limit);
      }),

    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return await db.getProjectBySlug(input.slug);
      }),

    create: publisherProcedure
      .input(
        z.object({
          slug: z.string(),
          nameAr: z.string(),
          nameEn: z.string(),
          descriptionAr: z.string().optional(),
          descriptionEn: z.string().optional(),
          image: z.string().optional(),
          clientName: z.string().optional(),
          serviceType: z.string().optional(),
          technologies: z.string().optional(),
          link: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return await db.createProject({
          ...input,
          createdBy: ctx.user.id,
        });
      }),
  }),

  // ============ Team Members Routes ============
  team: router({
    getAll: publicProcedure.query(async () => {
      return await db.getAllTeamMembers();
    }),

    getDevelopers: publicProcedure.query(async () => {
      return await db.getDevelopers();
    }),

    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return await db.getTeamMemberBySlug(input.slug);
      }),

    create: publisherProcedure
      .input(
        z.object({
          slug: z.string(),
          nameAr: z.string(),
          nameEn: z.string(),
          positionAr: z.string().optional(),
          positionEn: z.string().optional(),
          bioAr: z.string().optional(),
          bioEn: z.string().optional(),
          image: z.string().optional(),
          email: z.string().optional(),
          phone: z.string().optional(),
          skills: z.string().optional(),
          isDeveloper: z.boolean().default(false),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return await db.createTeamMember({
          ...input,
          createdBy: ctx.user.id,
        });
      }),
  }),

  // ============ Media Routes ============
  media: router({
    getAll: publicProcedure
      .input(
        z.object({
          category: z.string().optional(),
          limit: z.number().default(20),
        })
      )
      .query(async ({ input }) => {
        return await db.getAllMedia(input.category, input.limit);
      }),

    upload: publisherProcedure
      .input(
        z.object({
          titleAr: z.string().optional(),
          titleEn: z.string().optional(),
          url: z.string(),
          type: z.enum(["image", "video", "document"]),
          mimeType: z.string().optional(),
          category: z.string().optional(),
          tags: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        return await db.uploadMedia({
          ...input,
          uploadedBy: ctx.user.id,
          type: input.type as any,
        });
      }),
  }),

  // ============ Testimonials Routes ============
  testimonials: router({
    getAll: publicProcedure.query(async () => {
      return await db.getAllTestimonials();
    }),

    create: publisherProcedure
      .input(
        z.object({
          clientNameAr: z.string(),
          clientNameEn: z.string(),
          contentAr: z.string(),
          contentEn: z.string(),
          clientImage: z.string().optional(),
          clientPosition: z.string().optional(),
          rating: z.number().default(5),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createTestimonial(input);
      }),
  }),

  // ============ Contact Routes ============
  contact: router({
    submit: publicProcedure
      .input(
        z.object({
          name: z.string(),
          email: z.string().email(),
          phone: z.string().optional(),
          subject: z.string(),
          message: z.string(),
          serviceType: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const result = await db.createContactSubmission({
          ...input,
          status: "new",
        });

        // Log activity
        await db.logActivity({
          userId: 0, // Public user
          action: "contact_submission",
          entityType: "contact",
          description: `New contact from ${input.name}`,
        });

        return result;
      }),

    getAll: adminProcedure.query(async () => {
      return await db.getAllContactSubmissions();
    }),
  }),

  // ============ Jobs Routes ============
  jobs: router({
    submit: publicProcedure
      .input(
        z.object({
          name: z.string(),
          email: z.string().email(),
          phone: z.string().optional(),
          position: z.string(),
          resume: z.string(),
          coverLetter: z.string().optional(),
          experience: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return await db.createJobApplication({
          ...input,
          status: "new",
        });
      }),

    getAll: adminProcedure.query(async () => {
      return await db.getAllJobApplications();
    }),
  }),

  // ============ Users Management Routes ============
  users: router({
    getAll: adminProcedure.query(async () => {
      return await db.getAllUsers();
    }),

    getById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getUserById(input.id);
      }),

    updateRole: adminProcedure
      .input(
        z.object({
          userId: z.number(),
          role: z.enum(["admin", "manager", "publisher", "writer", "user"]),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const result = await db.updateUserRole(input.userId, input.role);

        // Log activity
        await db.logActivity({
          userId: ctx.user.id,
          action: "user_role_updated",
          entityType: "user",
          entityId: input.userId,
          description: `Role changed to ${input.role}`,
        });

        return result;
      }),
  }),

  // ============ Activity Logs Routes ============
  logs: router({
    getAll: adminProcedure
      .input(
        z.object({
          userId: z.number().optional(),
          limit: z.number().default(50),
        })
      )
      .query(async ({ input }) => {
        return await db.getActivityLogs(input.userId, input.limit);
      }),
  }),

  // ============ Settings Routes ============
  settings: router({
    get: adminProcedure
      .input(z.object({ key: z.string() }))
      .query(async ({ input }) => {
        return await db.getSetting(input.key);
      }),

    set: adminProcedure
      .input(
        z.object({
          key: z.string(),
          value: z.string(),
          type: z.enum(["string", "number", "boolean", "json"]).default("string"),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const result = await db.setSetting(input.key, input.value, input.type);

        // Log activity
        await db.logActivity({
          userId: ctx.user.id,
          action: "setting_updated",
          entityType: "setting",
          description: `Setting ${input.key} updated`,
        });

        return result;
      }),
  }),
});

export type AppRouter = typeof appRouter;
