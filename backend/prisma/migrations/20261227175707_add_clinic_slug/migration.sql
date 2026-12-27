-- the default keeps the already deployed code able to create clinics
ALTER TABLE "Clinic" ADD COLUMN "slug" TEXT NOT NULL DEFAULT substr(md5((random())::text), 1, 10);

-- give existing clinics a readable slug made from their name
WITH named AS (
  SELECT "id", COALESCE(NULLIF(trim(both '-' from regexp_replace(lower("name"), '[^a-z0-9]+', '-', 'g')), ''), 'clinic') AS base
  FROM "Clinic"
), ranked AS (
  SELECT "id", base, row_number() OVER (PARTITION BY base ORDER BY "id") AS n FROM named
)
UPDATE "Clinic" c
SET "slug" = CASE WHEN r.n = 1 THEN r.base ELSE r.base || '-' || c."id" END
FROM ranked r
WHERE r."id" = c."id";

-- CreateIndex
CREATE UNIQUE INDEX "Clinic_slug_key" ON "Clinic"("slug");
