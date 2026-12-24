/**
 * Replace tour photos from `tour images/new/` folders.
 * Uploads to Cloudinary, updates the DB, and writes local JPGs under
 * `public/uploads/tours/`.
 *
 *   npx tsx scripts/replace-new-folder-tour-images.ts --allow-remote
 *   npx tsx scripts/replace-new-folder-tour-images.ts --allow-remote --only=budget-express-kashmir
 *   npx tsx scripts/replace-new-folder-tour-images.ts --allow-remote --dry-run
 */
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { loadEnvConfig } from "@next/env";
import { PrismaClient } from "@prisma/client";
import { v2 as cloudinary } from "cloudinary";
import {
  deleteCloudinaryImage,
  uploadCloudinaryBuffer,
} from "../src/lib/storage/cloudinary";
import { getCloudinaryConfig } from "../src/lib/storage/config";

loadEnvConfig(process.cwd());

const sourceRoot = path.resolve(process.cwd(), "../tour images/new");
const localDir = path.join(process.cwd(), "public", "uploads", "tours");

/** Folder name under tour images/new → tour slug */
const folderToSlug: Record<string, string> = {
  "Amarnath Tour Two": "amarnath-yatra-helicopter",
  "Anadaman Island Honey   moon tour": "andaman-island-honeymoon",
  "Beas Kund Trek-manali": "beas-kund-trek",
  "Best of Kashmir with Sonamarg tour": "best-of-kashmir-sonamarg",
  "Bhrigu Lake Trek Tour": "bhrigu-lake-trek",
  "Bir Billing Paragliding Camp": "bir-billing-paragliding-camp",
  "Bir Billing Paragliding Tour": "bir-billing-paragliding-tour",
  "Bodh Gaya Enlightenment Tour": "bodh-gaya-enlightenment-tour",
  "Bodpathri Meadows Trek": "bodpathri-meadows-trek",
  "Budget Express Kashmir": "budget-express-kashmir",
  "Classic + Doodhpathri & Yusmarg Tour": "classic-doodhpathri-yusmarg-addon",
  "Classic Kashmir Triangle Tour": "classic-kashmir-triangle",
  "Deep Gurez Immersion": "deep-gurez-immersion",
  "Family Album Kashmir": "family-album-kashmir",
};

const onlySlug = process.argv
  .find((arg) => arg.startsWith("--only="))
  ?.slice("--only=".length);
const dryRun = process.argv.includes("--dry-run");

function assertRemoteOk() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL missing");
  const hostname = new URL(connectionString).hostname;
  const isLocal = ["localhost", "127.0.0.1", "::1"].includes(hostname);
  if (!isLocal && !process.argv.includes("--allow-remote")) {
    throw new Error(`Remote DB ${hostname}. Re-run with --allow-remote.`);
  }
  console.log(
    `${dryRun ? "[dry-run] " : ""}Replacing new-folder tour images; DB host ${hostname}`,
  );
}

function publicId(slug: string, kind: string) {
  return `worldcompass/tours/${slug}/${kind}`;
}

function writeLocalJpeg(source: string, dest: string) {
  mkdirSync(path.dirname(dest), { recursive: true });
  execFileSync("sips", ["-s", "format", "jpeg", source, "--out", dest], {
    stdio: "ignore",
  });
}

function imageFiles(dir: string) {
  return readdirSync(dir).filter((name) =>
    /\.(png|jpe?g|webp)$/i.test(name),
  );
}

function normName(name: string) {
  return name.toLowerCase().replace(/\s+/g, " ").trim();
}

/** Extract a number from noisy names like "Iternary  2.png", "ternnary 3.png". */
function trailingNumber(name: string): number | null {
  const match = normName(name).match(/(\d+)\.(?:png|jpe?g|webp)$/i);
  if (!match) return null;
  return Number(match[1]);
}

/** Prefer the day index after the itinerary label (handles "Iternary 2 (3).png"). */
function itineraryDayNumber(name: string): number | null {
  const n = normName(name);
  const labeled = n.match(
    /(?:itern|iterm|ternan|ternn|ternary|itinerary)[a-z\s._-]*?(\d+)/i,
  );
  if (labeled) return Number(labeled[1]);
  return trailingNumber(name);
}

function isItineraryName(name: string) {
  const n = normName(name);
  return /itern|iterm|ternan|ternn|ternary|itinerary/.test(n);
}

function isGalleryName(name: string) {
  const n = normName(name);
  if (isItineraryName(name)) return false;
  if (n.includes("cover") || n.includes("banner") || n.includes("seo")) {
    return false;
  }
  return /^image\s*\d*\./i.test(n) || /(?:^|\s)image\s*\d+/i.test(n);
}

function classifyFolder(dir: string) {
  const files = imageFiles(dir);
  const cover =
    files.find((f) => normName(f).includes("cover")) ??
    null;
  const banner =
    files.find((f) => normName(f).includes("banner")) ??
    null;
  const seo =
    files.find((f) => normName(f).includes("seo")) ??
    null;

  const gallery = files
    .filter(isGalleryName)
    .map((file) => ({ file, n: trailingNumber(file) ?? 999 }))
    .sort((a, b) => a.n - b.n || a.file.localeCompare(b.file));

  const days = files
    .filter(isItineraryName)
    .map((file) => ({ file, n: itineraryDayNumber(file) }))
    .filter((item): item is { file: string; n: number } => item.n != null)
    .sort((a, b) => a.n - b.n);

  return { cover, banner, seo, gallery, days, files };
}

async function listPrefix(prefix: string) {
  const config = getCloudinaryConfig();
  cloudinary.config({
    cloud_name: config.cloudName,
    api_key: config.apiKey,
    api_secret: config.apiSecret,
    secure: true,
  });
  const ids: string[] = [];
  let cursor: string | undefined;
  do {
    const result = (await cloudinary.api.resources({
      type: "upload",
      prefix,
      max_results: 100,
      next_cursor: cursor,
    })) as { resources: { public_id: string }[]; next_cursor?: string };
    ids.push(...result.resources.map((item) => item.public_id));
    cursor = result.next_cursor;
  } while (cursor);
  return ids;
}

async function main() {
  assertRemoteOk();
  if (!existsSync(sourceRoot)) {
    throw new Error(`Source folder missing: ${sourceRoot}`);
  }

  const jobs = Object.entries(folderToSlug)
    .map(([folder, slug]) => ({
      folder,
      slug,
      dir: path.join(sourceRoot, folder),
    }))
    .filter((job) => !onlySlug || job.slug === onlySlug);

  if (!jobs.length) {
    throw new Error(onlySlug ? `No job for --only=${onlySlug}` : "No jobs");
  }

  const prisma = new PrismaClient();
  try {
    for (const job of jobs) {
      if (!existsSync(job.dir)) {
        throw new Error(`Folder missing: ${job.dir}`);
      }

      const tour = await prisma.tour.findUnique({
        where: { slug: job.slug },
        select: { id: true, slug: true, title: true },
      });
      if (!tour) throw new Error(`Tour not found: ${job.slug}`);

      const classified = classifyFolder(job.dir);
      if (!classified.cover) {
        throw new Error(`No cover image in ${job.folder}`);
      }
      if (!classified.banner) {
        throw new Error(`No banner image in ${job.folder}`);
      }
      if (classified.gallery.length < 1) {
        throw new Error(`No gallery images in ${job.folder}`);
      }

      console.log(`\n→ ${tour.title} (${job.slug})`);
      console.log(`  folder: ${job.folder}`);
      console.log(`  cover: ${classified.cover}`);
      console.log(`  banner: ${classified.banner}`);
      console.log(
        `  gallery (${classified.gallery.length}): ${classified.gallery.map((g) => g.file).join(", ")}`,
      );
      console.log(
        `  days (${classified.days.length}): ${classified.days.map((d) => `${d.n}=${d.file}`).join(", ")}`,
      );

      if (dryRun) continue;

      type Asset = { url: string; key: string };
      const uploaded = new Map<string, Asset>();

      const slots: { kind: string; file: string; localName: string }[] = [
        { kind: "cover", file: classified.cover, localName: "cover" },
        { kind: "banner", file: classified.banner, localName: "banner" },
      ];
      if (classified.seo) {
        slots.push({ kind: "seo", file: classified.seo, localName: "seo" });
      }
      classified.gallery.forEach((item, index) => {
        const n = index + 1;
        slots.push({
          kind: `gallery-${n}`,
          file: item.file,
          localName: `g${n}`,
        });
      });
      for (const day of classified.days) {
        slots.push({
          kind: `day-${day.n}`,
          file: day.file,
          localName: `d${day.n}`,
        });
      }

      for (const slot of slots) {
        const source = path.join(job.dir, slot.file);
        const asset = await uploadCloudinaryBuffer({
          buffer: readFileSync(source),
          publicId: publicId(job.slug, slot.kind),
        });
        uploaded.set(slot.kind, asset);
        writeLocalJpeg(
          source,
          path.join(localDir, `${job.slug}-${slot.localName}.jpg`),
        );
        console.log(`  uploaded ${slot.kind} ← ${slot.file}`);
      }

      const cover = uploaded.get("cover");
      const banner = uploaded.get("banner");
      if (!cover || !banner) {
        throw new Error(`Cover or banner missing for ${job.slug}`);
      }
      const gallery = [...uploaded.keys()]
        .filter((kind) => kind.startsWith("gallery-"))
        .sort(
          (a, b) =>
            Number(a.slice("gallery-".length)) -
            Number(b.slice("gallery-".length)),
        )
        .map((kind) => {
          const item = uploaded.get(kind);
          if (!item) throw new Error(`${kind} missing for ${job.slug}`);
          return { url: item.url, key: item.key, driver: "cloudinary" as const };
        });
      const seo = uploaded.get("seo") ?? cover;

      await prisma.tour.update({
        where: { id: tour.id },
        data: {
          imageUrl: cover.url,
          imageKey: cover.key,
          imageDriver: "cloudinary",
          featuredImageUrl: banner.url,
          featuredImageKey: banner.key,
          featuredImageDriver: "cloudinary",
          seoImageUrl: seo.url,
          seoImageKey: seo.key,
          seoImageDriver: "cloudinary",
          galleryJson: JSON.stringify(gallery),
        },
      });

      const days = await prisma.itineraryDay.findMany({
        where: { tourId: tour.id },
        orderBy: { dayNumber: "asc" },
        select: { id: true, dayNumber: true },
      });
      for (const day of days) {
        const item = uploaded.get(`day-${day.dayNumber}`);
        await prisma.itineraryDay.update({
          where: { id: day.id },
          data: item
            ? {
                imageUrl: item.url,
                imageKey: item.key,
                imageDriver: "cloudinary",
              }
            : { imageUrl: "", imageKey: "", imageDriver: "local" },
        });
        if (!item) {
          const stale = path.join(
            localDir,
            `${job.slug}-d${day.dayNumber}.jpg`,
          );
          if (existsSync(stale)) unlinkSync(stale);
        }
      }

      const keep = new Set([...uploaded.values()].map((item) => item.key));
      const existing = await listPrefix(`worldcompass/tours/${job.slug}/`);
      for (const id of existing) {
        if (keep.has(id)) continue;
        await deleteCloudinaryImage(id);
        console.log(`  removed old ${id}`);
      }

      const attribution = path.join(localDir, `${job.slug}-ATTRIBUTION.txt`);
      writeFileSync(
        attribution,
        `# ${job.slug}\n\nPhotos supplied by the client in tour images/new/${job.folder}. Previous stock credits no longer apply.\n`,
      );
      console.log(
        `ok ${tour.title} (gallery=${gallery.length}, dayImages=${classified.days.length}/${days.length})`,
      );
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
