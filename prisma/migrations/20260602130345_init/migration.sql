-- CreateTable
CREATE TABLE "project" (
    "project_id" TEXT NOT NULL PRIMARY KEY,
    "project_name" TEXT NOT NULL,
    "tag" TEXT NOT NULL DEFAULT '',
    "code" TEXT NOT NULL DEFAULT '',
    "accent" TEXT NOT NULL DEFAULT '#0891b2',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "current_status" TEXT NOT NULL DEFAULT '進行中'
);

-- CreateTable
CREATE TABLE "project_task" (
    "task_id" TEXT NOT NULL PRIMARY KEY,
    "project_id" TEXT NOT NULL,
    "stage_name" TEXT NOT NULL,
    "task_name" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'notstarted',
    "completion_date" TEXT,
    "lead_time_days" INTEGER,
    "latest_remark" TEXT NOT NULL DEFAULT '',
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "project_task_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project" ("project_id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "system_reminder" (
    "reminder_id" TEXT NOT NULL PRIMARY KEY,
    "task_id" TEXT NOT NULL,
    "trigger_date" TEXT NOT NULL,
    "reminder_content" TEXT NOT NULL,
    "is_completed" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "system_reminder_task_id_fkey" FOREIGN KEY ("task_id") REFERENCES "project_task" ("task_id") ON DELETE CASCADE ON UPDATE CASCADE
);
