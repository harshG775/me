CREATE TABLE `resume` (
	`id` text PRIMARY KEY DEFAULT 'main',
	`typst_source` text NOT NULL,
	`pdf_base64` text,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	CONSTRAINT "resume_singleton" CHECK("id" = 'main')
);
