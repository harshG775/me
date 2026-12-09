PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_resume` (
	`id` text PRIMARY KEY,
	`name` text NOT NULL,
	`typst_source` text NOT NULL,
	`pdf_base64` text,
	`is_published` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL
);
--> statement-breakpoint
-- Keep the existing resume: it becomes the published one if it already has a PDF.
INSERT INTO `__new_resume`(`id`, `name`, `typst_source`, `pdf_base64`, `is_published`, `created_at`, `updated_at`) SELECT `id`, 'Resume', `typst_source`, `pdf_base64`, CASE WHEN `pdf_base64` IS NOT NULL THEN 1 ELSE 0 END, `updated_at`, `updated_at` FROM `resume`;--> statement-breakpoint
DROP TABLE `resume`;--> statement-breakpoint
ALTER TABLE `__new_resume` RENAME TO `resume`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `resume_one_published_idx` ON `resume` (`is_published`) WHERE is_published = 1;