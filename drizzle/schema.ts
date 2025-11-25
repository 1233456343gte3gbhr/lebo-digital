import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  boolean,
  json,
  decimal,
  longtext,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extended with role-based access control.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["admin", "manager", "publisher", "writer", "user"]).default("user").notNull(),
  avatar: varchar("avatar", { length: 500 }),
  bio: text("bio"),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Pages table for dynamic page management
 */
export const pages = mysqlTable("pages", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  titleAr: varchar("titleAr", { length: 255 }).notNull(),
  titleEn: varchar("titleEn", { length: 255 }).notNull(),
  descriptionAr: text("descriptionAr"),
  descriptionEn: text("descriptionEn"),
  contentAr: longtext("contentAr"),
  contentEn: longtext("contentEn"),
  metaDescriptionAr: varchar("metaDescriptionAr", { length: 160 }),
  metaDescriptionEn: varchar("metaDescriptionEn", { length: 160 }),
  metaKeywordsAr: varchar("metaKeywordsAr", { length: 255 }),
  metaKeywordsEn: varchar("metaKeywordsEn", { length: 255 }),
  featuredImage: varchar("featuredImage", { length: 500 }),
  status: mysqlEnum("status", ["draft", "published", "archived"]).default("draft").notNull(),
  pageType: mysqlEnum("pageType", ["home", "about", "services", "portfolio", "team", "blog", "contact", "faq", "privacy", "terms", "careers", "partners", "gallery", "custom"]).notNull(),
  order: int("order").default(0),
  createdBy: int("createdBy").notNull(),
  updatedBy: int("updatedBy"),
  publishedAt: timestamp("publishedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Page = typeof pages.$inferSelect;
export type InsertPage = typeof pages.$inferInsert;

/**
 * Sections table for page sections/components
 */
export const sections = mysqlTable("sections", {
  id: int("id").autoincrement().primaryKey(),
  pageId: int("pageId").notNull(),
  titleAr: varchar("titleAr", { length: 255 }),
  titleEn: varchar("titleEn", { length: 255 }),
  contentAr: longtext("contentAr"),
  contentEn: longtext("contentEn"),
  sectionType: mysqlEnum("sectionType", ["hero", "features", "services", "portfolio", "team", "testimonials", "cta", "faq", "contact", "gallery", "custom"]).notNull(),
  order: int("order").default(0),
  backgroundColor: varchar("backgroundColor", { length: 20 }),
  textColor: varchar("textColor", { length: 20 }),
  metadata: json("metadata"),
  createdBy: int("createdBy").notNull(),
  updatedBy: int("updatedBy"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Section = typeof sections.$inferSelect;
export type InsertSection = typeof sections.$inferInsert;

/**
 * Articles/Blog posts table
 */
export const articles = mysqlTable("articles", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  titleAr: varchar("titleAr", { length: 255 }).notNull(),
  titleEn: varchar("titleEn", { length: 255 }).notNull(),
  excerptAr: text("excerptAr"),
  excerptEn: text("excerptEn"),
  contentAr: longtext("contentAr").notNull(),
  contentEn: longtext("contentEn").notNull(),
  featuredImage: varchar("featuredImage", { length: 500 }),
  categoryAr: varchar("categoryAr", { length: 100 }),
  categoryEn: varchar("categoryEn", { length: 100 }),
  tagsAr: varchar("tagsAr", { length: 500 }),
  tagsEn: varchar("tagsEn", { length: 500 }),
  status: mysqlEnum("status", ["draft", "published", "archived"]).default("draft").notNull(),
  views: int("views").default(0),
  createdBy: int("createdBy").notNull(),
  updatedBy: int("updatedBy"),
  publishedAt: timestamp("publishedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Article = typeof articles.$inferSelect;
export type InsertArticle = typeof articles.$inferInsert;

/**
 * Services table
 */
export const services = mysqlTable("services", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  nameAr: varchar("nameAr", { length: 255 }).notNull(),
  nameEn: varchar("nameEn", { length: 255 }).notNull(),
  descriptionAr: longtext("descriptionAr"),
  descriptionEn: longtext("descriptionEn"),
  icon: varchar("icon", { length: 500 }),
  image: varchar("image", { length: 500 }),
  order: int("order").default(0),
  isActive: boolean("isActive").default(true),
  createdBy: int("createdBy").notNull(),
  updatedBy: int("updatedBy"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Service = typeof services.$inferSelect;
export type InsertService = typeof services.$inferInsert;

/**
 * Portfolio/Projects table
 */
export const projects = mysqlTable("projects", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  nameAr: varchar("nameAr", { length: 255 }).notNull(),
  nameEn: varchar("nameEn", { length: 255 }).notNull(),
  descriptionAr: longtext("descriptionAr"),
  descriptionEn: longtext("descriptionEn"),
  image: varchar("image", { length: 500 }),
  images: json("images"),
  clientName: varchar("clientName", { length: 255 }),
  serviceType: varchar("serviceType", { length: 100 }),
  technologies: varchar("technologies", { length: 500 }),
  link: varchar("link", { length: 500 }),
  order: int("order").default(0),
  isActive: boolean("isActive").default(true),
  createdBy: int("createdBy").notNull(),
  updatedBy: int("updatedBy"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Project = typeof projects.$inferSelect;
export type InsertProject = typeof projects.$inferInsert;

/**
 * Team members table
 */
export const teamMembers = mysqlTable("teamMembers", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  nameAr: varchar("nameAr", { length: 255 }).notNull(),
  nameEn: varchar("nameEn", { length: 255 }).notNull(),
  positionAr: varchar("positionAr", { length: 255 }),
  positionEn: varchar("positionEn", { length: 255 }),
  bioAr: longtext("bioAr"),
  bioEn: longtext("bioEn"),
  image: varchar("image", { length: 500 }),
  email: varchar("email", { length: 255 }),
  phone: varchar("phone", { length: 20 }),
  socialLinks: json("socialLinks"),
  skills: varchar("skills", { length: 500 }),
  order: int("order").default(0),
  isDeveloper: boolean("isDeveloper").default(false),
  isActive: boolean("isActive").default(true),
  createdBy: int("createdBy").notNull(),
  updatedBy: int("updatedBy"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type TeamMember = typeof teamMembers.$inferSelect;
export type InsertTeamMember = typeof teamMembers.$inferInsert;

/**
 * Media/Gallery table
 */
export const media = mysqlTable("media", {
  id: int("id").autoincrement().primaryKey(),
  titleAr: varchar("titleAr", { length: 255 }),
  titleEn: varchar("titleEn", { length: 255 }),
  descriptionAr: text("descriptionAr"),
  descriptionEn: text("descriptionEn"),
  url: varchar("url", { length: 500 }).notNull(),
  type: mysqlEnum("type", ["image", "video", "document"]).notNull(),
  mimeType: varchar("mimeType", { length: 100 }),
  size: int("size"),
  width: int("width"),
  height: int("height"),
  category: varchar("category", { length: 100 }),
  tags: varchar("tags", { length: 500 }),
  order: int("order").default(0),
  uploadedBy: int("uploadedBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Media = typeof media.$inferSelect;
export type InsertMedia = typeof media.$inferInsert;

/**
 * Testimonials/Reviews table
 */
export const testimonials = mysqlTable("testimonials", {
  id: int("id").autoincrement().primaryKey(),
  clientNameAr: varchar("clientNameAr", { length: 255 }).notNull(),
  clientNameEn: varchar("clientNameEn", { length: 255 }).notNull(),
  contentAr: longtext("contentAr").notNull(),
  contentEn: longtext("contentEn").notNull(),
  clientImage: varchar("clientImage", { length: 500 }),
  clientPosition: varchar("clientPosition", { length: 255 }),
  rating: int("rating").default(5),
  order: int("order").default(0),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Testimonial = typeof testimonials.$inferSelect;
export type InsertTestimonial = typeof testimonials.$inferInsert;

/**
 * Contact form submissions
 */
export const contactSubmissions = mysqlTable("contactSubmissions", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  subject: varchar("subject", { length: 255 }).notNull(),
  message: longtext("message").notNull(),
  serviceType: varchar("serviceType", { length: 100 }),
  status: mysqlEnum("status", ["new", "read", "responded", "archived"]).default("new").notNull(),
  respondedBy: int("respondedBy"),
  respondedAt: timestamp("respondedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ContactSubmission = typeof contactSubmissions.$inferSelect;
export type InsertContactSubmission = typeof contactSubmissions.$inferInsert;

/**
 * Job applications
 */
export const jobApplications = mysqlTable("jobApplications", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  position: varchar("position", { length: 255 }).notNull(),
  resume: varchar("resume", { length: 500 }),
  coverLetter: longtext("coverLetter"),
  experience: varchar("experience", { length: 100 }),
  status: mysqlEnum("status", ["new", "reviewing", "shortlisted", "rejected", "accepted"]).default("new").notNull(),
  reviewedBy: int("reviewedBy"),
  reviewedAt: timestamp("reviewedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type JobApplication = typeof jobApplications.$inferSelect;
export type InsertJobApplication = typeof jobApplications.$inferInsert;

/**
 * Activity logs for tracking user actions
 */
export const activityLogs = mysqlTable("activityLogs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  action: varchar("action", { length: 255 }).notNull(),
  entityType: varchar("entityType", { length: 100 }),
  entityId: int("entityId"),
  description: text("description"),
  ipAddress: varchar("ipAddress", { length: 45 }),
  userAgent: varchar("userAgent", { length: 500 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ActivityLog = typeof activityLogs.$inferSelect;
export type InsertActivityLog = typeof activityLogs.$inferInsert;

/**
 * Settings table for global website configuration
 */
export const settings = mysqlTable("settings", {
  id: int("id").autoincrement().primaryKey(),
  key: varchar("key", { length: 255 }).notNull().unique(),
  value: longtext("value"),
  type: mysqlEnum("type", ["string", "number", "boolean", "json"]).default("string"),
  updatedBy: int("updatedBy"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Setting = typeof settings.$inferSelect;
export type InsertSetting = typeof settings.$inferInsert;

/**
 * Permissions table for role-based access control
 */
export const permissions = mysqlTable("permissions", {
  id: int("id").autoincrement().primaryKey(),
  role: mysqlEnum("role", ["admin", "manager", "publisher", "writer", "user"]).notNull(),
  resource: varchar("resource", { length: 100 }).notNull(),
  action: varchar("action", { length: 100 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Permission = typeof permissions.$inferSelect;
export type InsertPermission = typeof permissions.$inferInsert;
