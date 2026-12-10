/**
 * Replace the shared Kashmir placeholder with a place photo from Wikimedia Commons.
 *
 *   npx tsx scripts/fill-placeholder-destination-photos.ts
 */
import { createHash } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import { loadEnvConfig } from "@next/env";
import { PrismaClient } from "@prisma/client";
import sharp from "sharp";

loadEnvConfig(process.cwd());

const prisma = new PrismaClient();
const agent = "WorldCompassHoliday/1.0 (destination covers; hi@worldcompassholiday.com)";
const outDir = path.join(process.cwd(), "public", "uploads", "destinations");
mkdirSync(outDir, { recursive: true });

const usedHashes = new Set<string>();

function isPlaceholder(url: string) {
  return !url || url.includes("seed-kashmir") || /\.svg(?:$|\?)/i.test(url);
}

function freeLicense(name = "") {
  const value = name.toLowerCase();
  if (value.includes("non-commercial") || value.includes("noncommercial") || value.includes("-nc")) return false;
  return /cc0|public domain|cc by|cc-by|gfdl|attribution|creative commons|pd-/.test(value);
}

function banned(title = "") {
  return /logo|icon|diagram|chart|map\b|flag|poster|advert|drawing|svg|coat of arms|signature|emblem|passport|stamp|screenshot|portrait|minister|\b(boy|girl|child|baby|bride|groom|selfie|wedding)\b/i.test(
    title,
  );
}

type Page = {
  title?: string;
  imageinfo?: {
    url?: string;
    thumburl?: string;
    mime?: string;
    width?: number;
    thumbwidth?: number;
    extmetadata?: { LicenseShortName?: { value?: string }; License?: { value?: string } };
  }[];
};

async function search(query: string): Promise<Page[]> {
  const url = new URL("https://commons.wikimedia.org/w/api.php");
  url.searchParams.set("action", "query");
  url.searchParams.set("format", "json");
  url.searchParams.set("generator", "search");
  url.searchParams.set("gsrsearch", `${query} filetype:bitmap`);
  url.searchParams.set("gsrlimit", "12");
  url.searchParams.set("gsrnamespace", "6");
  url.searchParams.set("prop", "imageinfo");
  url.searchParams.set("iiprop", "url|mime|size|extmetadata");
  url.searchParams.set("iiurlwidth", "1600");
  const res = await fetch(url, { headers: { "User-Agent": agent, "Api-User-Agent": agent } });
  if (!res.ok) return [];
  const data = (await res.json()) as { query?: { pages?: Record<string, Page> } };
  return Object.values(data.query?.pages || {});
}

function nameWords(name: string) {
  return name
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length >= 3 && !["the", "and", "lake", "island"].includes(word));
}

function candidates(pages: Page[], name: string) {
  const words = nameWords(name);
  const ranked = pages
    .map((page) => {
      const info = page.imageinfo?.[0];
      if (!info?.url && !info?.thumburl) return null;
      if (!/jpeg|png|webp/.test(info.mime || "")) return null;
      if (banned(page.title || "")) return null;
      const license = info.extmetadata?.LicenseShortName?.value || info.extmetadata?.License?.value || "";
      if (!freeLicense(license)) return null;
      const title = (page.title || "").toLowerCase();
      const hits = words.reduce((total, word) => total + (title.includes(word) ? 1 : 0), 0);
      if (hits < 1) return null;
      const width = info.thumbwidth || info.width || 0;
      if (width > 0 && width < 640 && (info.width || 0) < 640) return null;
      return {
        score: hits * 5 + Math.min(width, 2000) / 400,
        url: (info.thumburl || info.url || "").split("?")[0],
        title: page.title || "",
        license,
      };
    })
    .filter((item): item is { score: number; url: string; title: string; license: string } => Boolean(item))
    .sort((a, b) => b.score - a.score);
  return ranked.slice(0, 4);
}

async function saveJpeg(url: string, dest: string) {
  const res = await fetch(url, {
    headers: { "User-Agent": agent, Referer: "https://commons.wikimedia.org/" },
    redirect: "follow",
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const raw = Buffer.from(await res.arrayBuffer());
  await sharp(raw).rotate().resize(1600, 1067, { fit: "cover", position: "centre" }).jpeg({ quality: 84, mozjpeg: true }).toFile(dest);
  const hash = createHash("sha1").update(readFileSync(dest)).digest("hex");
  if (usedHashes.has(hash)) {
    unlinkSync(dest);
    throw new Error("duplicate image");
  }
  usedHashes.add(hash);
}

const preferredQueries: Record<string, string[]> = {
  ajmer: ["Ajmer Sharif Dargah", "Ana Sagar Lake Ajmer"],
  pushkar: ["Pushkar Lake Brahma temple"],
  jaipur: ["Hawa Mahal Jaipur", "Amber Fort Jaipur"],
  jaisalmer: ["Jaisalmer Fort", "Jaisalmer desert"],
  udaipur: ["Lake Pichola Udaipur", "City Palace Udaipur"],
  ranthambore: ["Ranthambore tiger", "Ranthambore fort"],
  amritsar: ["Golden Temple Amritsar"],
  varanasi: ["Varanasi ghats Ganges"],
  goa: ["Goa beach India"],
  delhi: ["India Gate Delhi", "Humayun Tomb Delhi"],
  agra: ["Taj Mahal Agra"],
  leh: ["Leh Palace Ladakh"],
  rameswaram: ["Ramanathaswamy Temple Rameswaram"],
  tirupati: ["Tirumala Tirupati temple"],
  shirdi: ["Shirdi Sai Baba temple"],
  dwarka: ["Dwarkadhish Temple"],
  somnath: ["Somnath Temple"],
  puri: ["Jagannath Temple Puri"],
  "bodh-gaya": ["Mahabodhi Temple Bodh Gaya"],
};

async function coverFor(slug: string, name: string, region: string, dest: string) {
  const queries = [...(preferredQueries[slug] ?? []), `${name} ${region} India`, `${name} India`, name];
  let lastError = "no free Commons match";
  for (const query of queries) {
    for (const chosen of candidates(await search(query), name)) {
      try {
        await saveJpeg(chosen.url, dest);
        return chosen;
      } catch (error) {
        lastError = error instanceof Error ? error.message : "download failed";
      }
    }
  }
  throw new Error(lastError);
}

async function main() {
  if (!process.argv.includes("--confirm")) {
    console.log("Refusing to guess covers. Pass --confirm only after reviewing the picker.");
    return;
  }
  for (const file of readdirSync(outDir)) {
    if (!file.endsWith(".jpg")) continue;
    usedHashes.add(createHash("sha1").update(readFileSync(path.join(outDir, file))).digest("hex"));
  }
  const rows = await prisma.destination.findMany({
    where: { published: true },
    select: { id: true, slug: true, name: true, region: true, imageUrl: true },
    orderBy: { name: "asc" },
  });
  const pending = rows.filter((row) => isPlaceholder(row.imageUrl));
  console.log(`placeholder covers: ${pending.length}`);
  const missed: string[] = [];
  const credits: string[] = [];

  for (const row of pending) {
    const dest = path.join(outDir, `${row.slug}.jpg`);
    const rel = `destinations/${row.slug}.jpg`;
    try {
      if (!existsSync(dest)) {
        const chosen = await coverFor(row.slug, row.name, row.region, dest);
        credits.push(`${row.slug}.jpg — ${chosen.title} (${chosen.license}) ${chosen.url}`);
        console.log(`ok ${row.slug} ← ${chosen.title}`);
      } else {
        console.log(`file ${row.slug}`);
      }
      await prisma.destination.update({
        where: { id: row.id },
        data: { imageUrl: `/uploads/${rel}`, imageKey: rel, imageDriver: "local" },
      });
    } catch (error) {
      console.log(`fail ${row.slug}: ${error instanceof Error ? error.message : error}`);
      missed.push(row.slug);
      if (existsSync(dest)) {
        try {
          unlinkSync(dest);
        } catch {
          /* keep going */
        }
      }
    }
  }

  if (credits.length) {
    appendFileSync(
      path.join(outDir, "ATTRIBUTION.txt"),
      `\nPlaceholder covers replaced ${new Date().toISOString()} from Wikimedia Commons:\n${credits.join("\n")}\n`,
    );
  }
  writeFileSync(path.join(process.cwd(), "tmp", "dest-cover-misses.txt"), missed.join("\n"));
  console.log(`done. missed ${missed.length}: ${missed.join(", ") || "none"}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
