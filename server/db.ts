import { eq, desc, and, like, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  pages,
  articles,
  services,
  projects,
  teamMembers,
  media,
  testimonials,
  contactSubmissions,
  jobApplications,
  activityLogs,
  settings,
  permissions,
  InsertPage,
  InsertArticle,
  InsertService,
  InsertProject,
  InsertTeamMember,
  InsertMedia,
  InsertTestimonial,
  InsertContactSubmission,
  InsertJobApplication,
  InsertActivityLog,
  InsertPermission,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============ User Management ============

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod", "avatar", "bio"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(users)
    .where(eq(users.id, id))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(users).where(eq(users.isActive, true));
}

export async function updateUserRole(userId: number, role: string) {
  const db = await getDb();
  if (!db) return null;

  await db
    .update(users)
    .set({ role: role as any })
    .where(eq(users.id, userId));

  return await getUserById(userId);
}

// ============ Pages Management ============

export async function createPage(data: InsertPage) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.insert(pages).values(data);
  return result;
}

export async function getPageBySlug(slug: string) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(pages)
    .where(and(eq(pages.slug, slug), eq(pages.status, "published")))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

export async function getPageById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(pages).where(eq(pages.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getAllPages(pageType?: string) {
  const db = await getDb();
  if (!db) return [];

  const conditions = [eq(pages.status, "published")];
  if (pageType) {
    conditions.push(eq(pages.pageType, pageType as any));
  }

  return await db
    .select()
    .from(pages)
    .where(and(...conditions))
    .orderBy(desc(pages.createdAt));
}

export async function updatePage(id: number, data: Partial<InsertPage>) {
  const db = await getDb();
  if (!db) return null;

  await db.update(pages).set(data).where(eq(pages.id, id));
  return await getPageById(id);
}

export async function deletePage(id: number) {
  const db = await getDb();
  if (!db) return false;

  await db.update(pages).set({ status: "archived" }).where(eq(pages.id, id));
  return true;
}

// ============ Articles Management ============

export async function createArticle(data: InsertArticle) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.insert(articles).values(data);
  return result;
}

export async function getArticleBySlug(slug: string) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(articles)
    .where(and(eq(articles.slug, slug), eq(articles.status, "published")))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

export async function getAllArticles(limit = 10, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(articles)
    .where(eq(articles.status, "published"))
    .orderBy(desc(articles.publishedAt))
    .limit(limit)
    .offset(offset);
}

export async function updateArticle(id: number, data: Partial<InsertArticle>) {
  const db = await getDb();
  if (!db) return null;

  await db.update(articles).set(data).where(eq(articles.id, id));
  return await db.select().from(articles).where(eq(articles.id, id)).limit(1);
}

// ============ Services Management ============

export async function getAllServices() {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(services)
    .where(eq(services.isActive, true))
    .orderBy(services.order);
}

export async function getServiceBySlug(slug: string) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(services)
    .where(and(eq(services.slug, slug), eq(services.isActive, true)))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

export async function createService(data: InsertService) {
  const db = await getDb();
  if (!db) return null;

  return await db.insert(services).values(data);
}

export async function updateService(id: number, data: Partial<InsertService>) {
  const db = await getDb();
  if (!db) return null;

  await db.update(services).set(data).where(eq(services.id, id));
  return await db.select().from(services).where(eq(services.id, id)).limit(1);
}

// ============ Projects Management ============

export async function getAllProjects(limit = 10) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(projects)
    .where(eq(projects.isActive, true))
    .orderBy(desc(projects.createdAt))
    .limit(limit);
}

export async function getProjectBySlug(slug: string) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(projects)
    .where(and(eq(projects.slug, slug), eq(projects.isActive, true)))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

export async function createProject(data: InsertProject) {
  const db = await getDb();
  if (!db) return null;

  return await db.insert(projects).values(data);
}

// ============ Team Members Management ============

export async function getAllTeamMembers() {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(teamMembers)
    .where(eq(teamMembers.isActive, true))
    .orderBy(teamMembers.order);
}

export async function getDevelopers() {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(teamMembers)
    .where(and(eq(teamMembers.isDeveloper, true), eq(teamMembers.isActive, true)))
    .orderBy(teamMembers.order);
}

export async function getTeamMemberBySlug(slug: string) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(teamMembers)
    .where(and(eq(teamMembers.slug, slug), eq(teamMembers.isActive, true)))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

export async function createTeamMember(data: InsertTeamMember) {
  const db = await getDb();
  if (!db) return null;

  return await db.insert(teamMembers).values(data);
}

// ============ Media Management ============

export async function getAllMedia(category?: string, limit = 20) {
  const db = await getDb();
  if (!db) return [];

  const conditions = [];
  if (category) {
    conditions.push(eq(media.category, category));
  }

  return await db
    .select()
    .from(media)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(media.createdAt))
    .limit(limit);
}

export async function uploadMedia(data: InsertMedia) {
  const db = await getDb();
  if (!db) return null;

  return await db.insert(media).values(data);
}

// ============ Testimonials Management ============

export async function getAllTestimonials() {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(testimonials)
    .where(eq(testimonials.isActive, true))
    .orderBy(testimonials.order);
}

export async function createTestimonial(data: InsertTestimonial) {
  const db = await getDb();
  if (!db) return null;

  return await db.insert(testimonials).values(data);
}

// ============ Contact Submissions ============

export async function createContactSubmission(data: InsertContactSubmission) {
  const db = await getDb();
  if (!db) return null;

  return await db.insert(contactSubmissions).values(data);
}

export async function getAllContactSubmissions() {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(contactSubmissions)
    .orderBy(desc(contactSubmissions.createdAt));
}

// ============ Job Applications ============

export async function createJobApplication(data: InsertJobApplication) {
  const db = await getDb();
  if (!db) return null;

  return await db.insert(jobApplications).values(data);
}

export async function getAllJobApplications() {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(jobApplications)
    .orderBy(desc(jobApplications.createdAt));
}

// ============ Activity Logs ============

export async function logActivity(data: InsertActivityLog) {
  const db = await getDb();
  if (!db) return null;

  return await db.insert(activityLogs).values(data);
}

export async function getActivityLogs(userId?: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];

  const conditions = userId ? [eq(activityLogs.userId, userId)] : [];

  return await db
    .select()
    .from(activityLogs)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(activityLogs.createdAt))
    .limit(limit);
}

// ============ Settings Management ============

export async function getSetting(key: string) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(settings)
    .where(eq(settings.key, key))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

export async function setSetting(key: string, value: string, type = "string") {
  const db = await getDb();
  if (!db) return null;

  const existing = await getSetting(key);

  if (existing) {
    await db
      .update(settings)
      .set({ value, type: type as any })
      .where(eq(settings.key, key));
  } else {
    await db.insert(settings).values({ key, value, type: type as any });
  }

  return await getSetting(key);
}

// ============ Permissions Management ============

export async function getPermissions(role: string) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(permissions)
    .where(eq(permissions.role, role as any));
}

export async function hasPermission(role: string, resource: string, action: string) {
  const db = await getDb();
  if (!db) return false;

  const result = await db
    .select()
    .from(permissions)
    .where(
      and(
        eq(permissions.role, role as any),
        eq(permissions.resource, resource),
        eq(permissions.action, action)
      )
    )
    .limit(1);

  return result.length > 0;
}

export async function addPermission(role: string, resource: string, action: string) {
  const db = await getDb();
  if (!db) return null;

  return await db.insert(permissions).values({
    role: role as any,
    resource,
    action,
  });
}
