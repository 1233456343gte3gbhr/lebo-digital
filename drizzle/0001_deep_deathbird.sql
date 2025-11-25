CREATE TABLE `activityLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`action` varchar(255) NOT NULL,
	`entityType` varchar(100),
	`entityId` int,
	`description` text,
	`ipAddress` varchar(45),
	`userAgent` varchar(500),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `activityLogs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `articles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(255) NOT NULL,
	`titleAr` varchar(255) NOT NULL,
	`titleEn` varchar(255) NOT NULL,
	`excerptAr` text,
	`excerptEn` text,
	`contentAr` longtext NOT NULL,
	`contentEn` longtext NOT NULL,
	`featuredImage` varchar(500),
	`categoryAr` varchar(100),
	`categoryEn` varchar(100),
	`tagsAr` varchar(500),
	`tagsEn` varchar(500),
	`status` enum('draft','published','archived') NOT NULL DEFAULT 'draft',
	`views` int DEFAULT 0,
	`createdBy` int NOT NULL,
	`updatedBy` int,
	`publishedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `articles_id` PRIMARY KEY(`id`),
	CONSTRAINT `articles_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `contactSubmissions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`email` varchar(255) NOT NULL,
	`phone` varchar(20),
	`subject` varchar(255) NOT NULL,
	`message` longtext NOT NULL,
	`serviceType` varchar(100),
	`status` enum('new','read','responded','archived') NOT NULL DEFAULT 'new',
	`respondedBy` int,
	`respondedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `contactSubmissions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `jobApplications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`email` varchar(255) NOT NULL,
	`phone` varchar(20),
	`position` varchar(255) NOT NULL,
	`resume` varchar(500),
	`coverLetter` longtext,
	`experience` varchar(100),
	`status` enum('new','reviewing','shortlisted','rejected','accepted') NOT NULL DEFAULT 'new',
	`reviewedBy` int,
	`reviewedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `jobApplications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `media` (
	`id` int AUTO_INCREMENT NOT NULL,
	`titleAr` varchar(255),
	`titleEn` varchar(255),
	`descriptionAr` text,
	`descriptionEn` text,
	`url` varchar(500) NOT NULL,
	`type` enum('image','video','document') NOT NULL,
	`mimeType` varchar(100),
	`size` int,
	`width` int,
	`height` int,
	`category` varchar(100),
	`tags` varchar(500),
	`order` int DEFAULT 0,
	`uploadedBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `media_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `pages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(255) NOT NULL,
	`titleAr` varchar(255) NOT NULL,
	`titleEn` varchar(255) NOT NULL,
	`descriptionAr` text,
	`descriptionEn` text,
	`contentAr` longtext,
	`contentEn` longtext,
	`metaDescriptionAr` varchar(160),
	`metaDescriptionEn` varchar(160),
	`metaKeywordsAr` varchar(255),
	`metaKeywordsEn` varchar(255),
	`featuredImage` varchar(500),
	`status` enum('draft','published','archived') NOT NULL DEFAULT 'draft',
	`pageType` enum('home','about','services','portfolio','team','blog','contact','faq','privacy','terms','careers','partners','gallery','custom') NOT NULL,
	`order` int DEFAULT 0,
	`createdBy` int NOT NULL,
	`updatedBy` int,
	`publishedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `pages_id` PRIMARY KEY(`id`),
	CONSTRAINT `pages_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `permissions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`role` enum('admin','manager','publisher','writer','user') NOT NULL,
	`resource` varchar(100) NOT NULL,
	`action` varchar(100) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `permissions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `projects` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(255) NOT NULL,
	`nameAr` varchar(255) NOT NULL,
	`nameEn` varchar(255) NOT NULL,
	`descriptionAr` longtext,
	`descriptionEn` longtext,
	`image` varchar(500),
	`images` json,
	`clientName` varchar(255),
	`serviceType` varchar(100),
	`technologies` varchar(500),
	`link` varchar(500),
	`order` int DEFAULT 0,
	`isActive` boolean DEFAULT true,
	`createdBy` int NOT NULL,
	`updatedBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `projects_id` PRIMARY KEY(`id`),
	CONSTRAINT `projects_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `sections` (
	`id` int AUTO_INCREMENT NOT NULL,
	`pageId` int NOT NULL,
	`titleAr` varchar(255),
	`titleEn` varchar(255),
	`contentAr` longtext,
	`contentEn` longtext,
	`sectionType` enum('hero','features','services','portfolio','team','testimonials','cta','faq','contact','gallery','custom') NOT NULL,
	`order` int DEFAULT 0,
	`backgroundColor` varchar(20),
	`textColor` varchar(20),
	`metadata` json,
	`createdBy` int NOT NULL,
	`updatedBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `sections_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `services` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(255) NOT NULL,
	`nameAr` varchar(255) NOT NULL,
	`nameEn` varchar(255) NOT NULL,
	`descriptionAr` longtext,
	`descriptionEn` longtext,
	`icon` varchar(500),
	`image` varchar(500),
	`order` int DEFAULT 0,
	`isActive` boolean DEFAULT true,
	`createdBy` int NOT NULL,
	`updatedBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `services_id` PRIMARY KEY(`id`),
	CONSTRAINT `services_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`key` varchar(255) NOT NULL,
	`value` longtext,
	`type` enum('string','number','boolean','json') DEFAULT 'string',
	`updatedBy` int,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `settings_key_unique` UNIQUE(`key`)
);
--> statement-breakpoint
CREATE TABLE `teamMembers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(255) NOT NULL,
	`nameAr` varchar(255) NOT NULL,
	`nameEn` varchar(255) NOT NULL,
	`positionAr` varchar(255),
	`positionEn` varchar(255),
	`bioAr` longtext,
	`bioEn` longtext,
	`image` varchar(500),
	`email` varchar(255),
	`phone` varchar(20),
	`socialLinks` json,
	`skills` varchar(500),
	`order` int DEFAULT 0,
	`isDeveloper` boolean DEFAULT false,
	`isActive` boolean DEFAULT true,
	`createdBy` int NOT NULL,
	`updatedBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `teamMembers_id` PRIMARY KEY(`id`),
	CONSTRAINT `teamMembers_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `testimonials` (
	`id` int AUTO_INCREMENT NOT NULL,
	`clientNameAr` varchar(255) NOT NULL,
	`clientNameEn` varchar(255) NOT NULL,
	`contentAr` longtext NOT NULL,
	`contentEn` longtext NOT NULL,
	`clientImage` varchar(500),
	`clientPosition` varchar(255),
	`rating` int DEFAULT 5,
	`order` int DEFAULT 0,
	`isActive` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `testimonials_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('admin','manager','publisher','writer','user') NOT NULL DEFAULT 'user';--> statement-breakpoint
ALTER TABLE `users` ADD `avatar` varchar(500);--> statement-breakpoint
ALTER TABLE `users` ADD `bio` text;--> statement-breakpoint
ALTER TABLE `users` ADD `isActive` boolean DEFAULT true NOT NULL;