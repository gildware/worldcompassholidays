import { v2 as cloudinary } from "cloudinary";
import { getCloudinaryConfig } from "@/lib/storage/config";
import type { ImageUploadInput, UploadedImage } from "@/lib/storage/types";

function configure() {
  const config = getCloudinaryConfig();
  cloudinary.config({
    cloud_name: config.cloudName,
    api_key: config.apiKey,
    api_secret: config.apiSecret,
    secure: true,
  });
  return config;
}

/** Cloudinary often returns plain objects, not Error instances. */
function cloudinaryError(error: unknown, fallback = "Cloudinary upload failed."): Error {
  if (error instanceof Error) return error;
  if (error && typeof error === "object" && "message" in error) {
    const message = String((error as { message?: unknown }).message ?? "").trim();
    if (message) return new Error(message);
  }
  if (typeof error === "string" && error.trim()) return new Error(error.trim());
  return new Error(fallback);
}

function mimeForUpload(fileName: string, fallback = "image/jpeg") {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".gif")) return "image/gif";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  return fallback;
}

/**
 * Prefer data-URI upload over upload_stream. Stream uploads have failed in
 * Next.js production builds even when credentials are valid.
 */
async function uploadBuffer(options: {
  buffer: Buffer;
  folder?: string;
  publicId?: string;
  mimeType?: string;
  overwrite?: boolean;
}): Promise<{ secure_url: string; public_id: string }> {
  const mimeType = options.mimeType || "image/jpeg";
  const dataUri = `data:${mimeType};base64,${options.buffer.toString("base64")}`;
  try {
    const uploaded = await cloudinary.uploader.upload(dataUri, {
      folder: options.folder,
      public_id: options.publicId,
      overwrite: options.overwrite,
      unique_filename: options.publicId ? false : undefined,
      resource_type: "image",
      invalidate: options.overwrite ? true : undefined,
    });
    if (!uploaded?.secure_url || !uploaded.public_id) {
      throw new Error("Cloudinary upload failed.");
    }
    return {
      secure_url: uploaded.secure_url,
      public_id: uploaded.public_id,
    };
  } catch (error) {
    throw cloudinaryError(error);
  }
}

export async function uploadCloudinaryImage({
  file,
  folder,
}: ImageUploadInput): Promise<UploadedImage> {
  const config = configure();
  const buffer = Buffer.from(await file.arrayBuffer());
  const safeFolder = folder.replace(/[^a-z0-9/_-]/gi, "").replace(/^\/+|\/+$/g, "");
  const targetFolder = pathJoin(config.folder, safeFolder);
  const mimeType =
    file.type && file.type.startsWith("image/")
      ? file.type
      : mimeForUpload(file.name || "upload.jpg");

  const result = await uploadBuffer({
    buffer,
    folder: targetFolder,
    mimeType,
  });

  return {
    url: result.secure_url,
    key: result.public_id,
    driver: "cloudinary",
  };
}

export async function uploadCloudinaryBuffer(options: {
  buffer: Buffer;
  publicId: string;
}): Promise<UploadedImage> {
  configure();
  const publicId = options.publicId.replace(/^\/+|\/+$/g, "");
  const result = await uploadBuffer({
    buffer: options.buffer,
    publicId,
    mimeType: "image/jpeg",
    overwrite: true,
  });

  return {
    url: result.secure_url,
    key: result.public_id,
    driver: "cloudinary",
  };
}

export async function deleteCloudinaryImage(publicId: string) {
  if (!publicId) return;
  configure();
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
  } catch {
    // Ignore remote delete failures so record deletion can continue.
  }
}

/**
 * Removes every image under a folder. A trailing slash is kept so
 * `tours/kashmir/` does not also remove `tours/kashmir-valley/`.
 */
export async function deleteCloudinaryPrefix(prefix: string) {
  const body = prefix.trim().replace(/^\/+/, "");
  const safe = body.endsWith("/")
    ? `${body.replace(/\/+$/, "")}/`
    : body.replace(/\/+$/, "");
  if (!safe.includes("/")) return;
  configure();
  try {
    let cursor: string | undefined;
    do {
      const result = (await cloudinary.api.delete_resources_by_prefix(safe, {
        resource_type: "image",
        next_cursor: cursor,
      })) as { next_cursor?: string };
      cursor = result.next_cursor;
    } while (cursor);
  } catch {
    // Ignore remote delete failures so record deletion can continue.
  }
}

function pathJoin(...parts: string[]) {
  return parts
    .map((part) => part.replace(/^\/+|\/+$/g, ""))
    .filter(Boolean)
    .join("/");
}
