import { randomInt } from "node:crypto";

// "Dr. Salvé Clinic" -> "dr-salve-clinic"
export const slugify = (name: string) =>
  name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "") // drop accents
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 40)
    .replace(/^-+|-+$/g, "") || "clinic"; // names with no latin letters

export const withSuffix = (slug: string) => `${slug}-${randomInt(1000, 10000)}`;
