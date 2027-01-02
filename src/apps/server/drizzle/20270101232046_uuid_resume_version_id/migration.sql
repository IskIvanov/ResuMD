ALTER TABLE "resume_versions" ALTER COLUMN "id" DROP IDENTITY;--> statement-breakpoint
ALTER TABLE "resume_versions" ALTER COLUMN "id" SET DATA TYPE uuid USING gen_random_uuid();--> statement-breakpoint
ALTER TABLE "resume_versions" ALTER COLUMN "id" SET DEFAULT gen_random_uuid();