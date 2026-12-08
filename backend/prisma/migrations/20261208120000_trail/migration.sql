CREATE TABLE "stages" (
    "number" INTEGER NOT NULL,
    "meeting_at" TIMESTAMPTZ(3),
    "task" TEXT NOT NULL DEFAULT '',
    CONSTRAINT "stages_pkey" PRIMARY KEY ("number")
);

CREATE TABLE "progress" (
    "user_id" UUID NOT NULL,
    "stage" INTEGER NOT NULL,
    "attended" BOOLEAN NOT NULL DEFAULT false,
    "submission" TEXT,
    "submitted_at" TIMESTAMPTZ(3),
    CONSTRAINT "progress_pkey" PRIMARY KEY ("user_id","stage")
);

ALTER TABLE "progress" ADD CONSTRAINT "progress_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
