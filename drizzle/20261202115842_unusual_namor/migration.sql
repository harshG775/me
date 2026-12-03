PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_project` (
	`id` text PRIMARY KEY,
	`category` text NOT NULL,
	`title` text NOT NULL,
	`slug` text UNIQUE,
	`year` integer,
	`role` text,
	`description` text NOT NULL,
	`body` text DEFAULT '' NOT NULL,
	`cover_url` text,
	`detail` text,
	`result` text,
	`stack` text NOT NULL,
	`href` text,
	`repo_url` text,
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
CREATE INDEX `project_sort_order_idx` ON `project` (`sort_order`);