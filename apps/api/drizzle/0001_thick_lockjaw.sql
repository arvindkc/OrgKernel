ALTER TABLE "employees" ADD COLUMN "role_family" text NOT NULL;--> statement-breakpoint
ALTER TABLE "employees" ADD COLUMN "manager_employee_id" varchar(50);--> statement-breakpoint
ALTER TABLE "employees" ADD COLUMN "org_level" integer NOT NULL;