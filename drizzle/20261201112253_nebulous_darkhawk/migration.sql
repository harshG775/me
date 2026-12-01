CREATE TABLE `education` (
	`id` text PRIMARY KEY,
	`degree` text NOT NULL,
	`institution` text NOT NULL,
	`start_year` integer NOT NULL,
	`end_year` integer,
	`is_expected` integer DEFAULT false NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `nav_item` (
	`id` text PRIMARY KEY,
	`label` text NOT NULL,
	`href` text NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `profile` (
	`id` text PRIMARY KEY DEFAULT 'main',
	`name` text NOT NULL,
	`full_name` text NOT NULL,
	`email` text NOT NULL,
	`location` text NOT NULL,
	`avatar_url` text NOT NULL,
	`logo_url` text NOT NULL,
	`resume_url` text NOT NULL,
	`tagline_prefix` text NOT NULL,
	`tagline_emphasis` text NOT NULL,
	`tagline_suffix` text NOT NULL,
	`tagline_badge` text NOT NULL,
	`subtext` text NOT NULL,
	`about_paragraphs` text NOT NULL,
	`contact_heading` text NOT NULL,
	`contact_body` text NOT NULL,
	`footer_tagline` text NOT NULL,
	`meta_title` text,
	`meta_description` text,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	CONSTRAINT "profile_singleton" CHECK("id" = 'main')
);
--> statement-breakpoint
CREATE TABLE `social_link` (
	`id` text PRIMARY KEY,
	`platform` text NOT NULL UNIQUE,
	`url` text NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_project` (
	`id` text PRIMARY KEY,
	`category` text NOT NULL,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`detail` text,
	`result` text,
	`stack` text NOT NULL,
	`href` text,
	`is_featured` integer DEFAULT false NOT NULL,
	`is_published` integer DEFAULT true NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_project`(`id`, `category`, `title`, `description`, `detail`, `result`, `stack`, `href`, `is_featured`, `is_published`, `sort_order`, `created_at`, `updated_at`) SELECT `id`, `category`, `title`, `description`, `detail`, `result`, `stack`, `href`, `is_featured`, `is_published`, `sort_order`, `created_at`, `updated_at` FROM `project`;--> statement-breakpoint
DROP TABLE `project`;--> statement-breakpoint
ALTER TABLE `__new_project` RENAME TO `project`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
DROP INDEX `experience_sort_order_idx`;--> statement-breakpoint
DROP INDEX `skill_sort_order_idx`;--> statement-breakpoint
CREATE INDEX `project_sort_order_idx` ON `project` (`sort_order`);--> statement-breakpoint
DROP TABLE `site_content`;