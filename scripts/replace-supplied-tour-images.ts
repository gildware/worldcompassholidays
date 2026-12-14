/**
 * Replace live tour photos with the supplied folders under `tour images/`.
 * Uploads to Cloudinary, points the remote DB at the new files, and
 * overwrites the matching local JPGs so a later publish does not restore the old set.
 *
 *   npx tsx scripts/replace-supplied-tour-images.ts --allow-remote
 */
import { execFileSync } from "node:child_process";
import { existsSync, unlinkSync, writeFileSync } from "node:fs";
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

const sourceRoot = path.resolve(process.cwd(), "../tour images/Amarnath  Tour");
const localDir = path.join(process.cwd(), "public", "uploads", "tours");

type Slot = { file: string; kind: string; localName?: string };

const jobs: { slug: string; dir: string; slots: Slot[]; dayFiles: string[] }[] = [
  {
    slug: "amarnath-yatra-group",
    dir: path.join(sourceRoot, "Amarnath  Tour"),
    slots: [
      { file: "Amarnath cover Image.png", kind: "cover", localName: "cover" },
      { file: "Amarnath banner  Image.png", kind: "banner", localName: "banner" },
      { file: "Image  1.png", kind: "gallery-1", localName: "g1" },
      { file: "Image 2.png", kind: "gallery-2", localName: "g2" },
      { file: "Image 3.png", kind: "gallery-3", localName: "g3" },
      { file: "Image 4.png", kind: "gallery-4", localName: "g4" },
      { file: "Iternary 1 (2).png", kind: "day-1", localName: "d1" },
      { file: "iternary 2.webp", kind: "day-2", localName: "d2" },
      { file: "Iternary 3.png", kind: "day-3", localName: "d3" },
      { file: "Iternary 4.png", kind: "day-4", localName: "d4" },
    ],
    dayFiles: [],
  },
  {
    slug: "ajmer-sharif-pushkar-darshan",
    dir: path.join(sourceRoot, "AJmer Pushkar Tour"),
    slots: [
      { file: "Ajmer Pushkar Cover  Image.png", kind: "cover", localName: "cover" },
      { file: "Ajmer Pushkar Banner Image.png", kind: "banner", localName: "banner" },
      { file: "Image 1.png", kind: "gallery-1", localName: "g1" },
      { file: "Image 2.png", kind: "gallery-2", localName: "g2" },
      { file: "Image 3.png", kind: "gallery-3", localName: "g3" },
      { file: "Image 4.png", kind: "gallery-4", localName: "g4" },
      { file: "Iternanry 1.png", kind: "day-1", localName: "d1" },
      { file: "Iternanry 2.png", kind: "day-2", localName: "d2" },
      { file: "Iternanry 3.png", kind: "day-3", localName: "d3" },
      { file: "Iternanry 4.png", kind: "day-4", localName: "d4" },
    ],
    dayFiles: [],
  },
  {
    slug: "amritsar-heritage-wagah-border",
    dir: path.join(sourceRoot, "Amritsar tour"),
    slots: [
      { file: "Amritsar Cover Image.png", kind: "cover", localName: "cover" },
      { file: "Amritsar Banner  Image.png", kind: "banner", localName: "banner" },
      { file: "Image 1.png", kind: "gallery-1", localName: "g1" },
      { file: "Image 2.png", kind: "gallery-2", localName: "g2" },
      { file: "Image 3.png", kind: "gallery-3", localName: "g3" },
      { file: "Image  4.png", kind: "gallery-4", localName: "g4" },
      { file: "Iternary  1.png", kind: "day-1", localName: "d1" },
      { file: "Iternary 2.png", kind: "day-2", localName: "d2" },
      { file: "Iternary  3.png", kind: "day-3", localName: "d3" },
      { file: "Iternary  4.png", kind: "day-4", localName: "d4" },
    ],
    dayFiles: [],
  },
  {
    slug: "family-snow-gulmarg-special",
    dir: path.join(sourceRoot, "Gulmarg Trek Images"),
    slots: [
      { file: "Iternanru 1.png", kind: "cover", localName: "cover" },
      { file: "Gulmarg trek banner image.png", kind: "banner", localName: "banner" },
      { file: "Seo image.png", kind: "seo", localName: "seo" },
      { file: "Gulmarg trek Cover Image.png", kind: "gallery-1", localName: "g1" },
      { file: "Image1.png", kind: "gallery-2", localName: "g2" },
      { file: "Image 2.png", kind: "gallery-3", localName: "g3" },
      { file: "Image 3.png", kind: "gallery-4", localName: "g4" },
      { file: "Image 4.png", kind: "gallery-5", localName: "g5" },
      { file: "image  5.png", kind: "gallery-6", localName: "g6" },
      { file: "Iternanru 1.png", kind: "day-1", localName: "d1" },
      { file: "iternary 2.png", kind: "day-2", localName: "d2" },
      { file: "iternanry 3.png", kind: "day-3", localName: "d3" },
    ],
    dayFiles: [],
  },
];

const onlySlug = process.argv.find((arg) => arg.startsWith("--only="))?.slice("--only=".length);

function assertRemoteOk() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL missing");
  const hostname = new URL(connectionString).hostname;
  const isLocal = ["localhost", "127.0.0.1", "::1"].includes(hostname);
  if (!isLocal && !process.argv.includes("--allow-remote")) {
    throw new Error(`Remote DB ${hostname}. Re-run with --allow-remote.`);
  }
  console.log(`Replacing tour images; DB host ${hostname}`);
}

function publicId(slug: string, kind: string) {
  return `worldcompass/tours/${slug}/${kind}`;
}

function writeLocalJpeg(source: string, dest: string) {
  execFileSync("sips", ["-s", "format", "jpeg", source, "--out", dest], {
    stdio: "ignore",
  });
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
  const prisma = new PrismaClient();
  try {
    for (const job of jobs.filter((item) => !onlySlug || item.slug === onlySlug)) {
      const tour = await prisma.tour.findUnique({
        where: { slug: job.slug },
        select: { id: true, slug: true, title: true },
      });
      if (!tour) throw new Error(`Tour not found: ${job.slug}`);

      const uploaded = new Map<string, { url: string; key: string }>();
      for (const slot of job.slots) {
        const source = path.join(job.dir, slot.file);
        if (!existsSync(source)) throw new Error(`Missing ${source}`);
        const asset = await uploadCloudinaryBuffer({
          buffer: (await import("node:fs")).readFileSync(source),
          publicId: publicId(job.slug, slot.kind),
        });
        uploaded.set(slot.kind, asset);
        if (slot.localName) {
          writeLocalJpeg(source, path.join(localDir, `${job.slug}-${slot.localName}.jpg`));
        }
        console.log(`  uploaded ${job.slug} ${slot.kind}`);
      }

      const cover = uploaded.get("cover");
      const banner = uploaded.get("banner");
      if (!cover || !banner) throw new Error(`Cover or banner missing for ${job.slug}`);
      const gallery = [...uploaded.keys()]
        .filter((kind) => kind.startsWith("gallery-"))
        .sort((a, b) => Number(a.slice("gallery-".length)) - Number(b.slice("gallery-".length)))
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
            ? { imageUrl: item.url, imageKey: item.key, imageDriver: "cloudinary" }
            : { imageUrl: "", imageKey: "", imageDriver: "local" },
        });
        if (!item) {
          const stale = path.join(localDir, `${job.slug}-d${day.dayNumber}.jpg`);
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
      if (existsSync(attribution)) unlinkSync(attribution);
      writeFileSync(
        attribution,
        `# ${job.slug}\n\nPhotos supplied by the client in the tour images folder. Previous Wikimedia credits no longer apply.\n`,
      );
      console.log(`ok ${tour.title} (${gallery.length} gallery, ${days.length} days)`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
