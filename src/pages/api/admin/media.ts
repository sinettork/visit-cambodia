import type { APIRoute } from "astro";
import sharp from "sharp";
import { getAdminContext } from "../../../lib/admin";

const bucket = "admin-media";
const maxFileSize = 4 * 1024 * 1024;
const maxPixels = 40_000_000;
const allowedExtensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const isValidImage = (type: string, bytes: Uint8Array) => {
  if (type === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (type === "image/png") return bytes.subarray(0, 8).join(",") === "137,80,78,71,13,10,26,10";
  if (type === "image/webp") {
    return String.fromCharCode(...bytes.subarray(0, 4)) === "RIFF"
      && String.fromCharCode(...bytes.subarray(8, 12)) === "WEBP";
  }
  return false;
};

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  const context = await getAdminContext(request, cookies);
  if (!context.user || !context.admin) return redirect("/admin/login", 303);

  const origin = request.headers.get("origin") ?? request.headers.get("referer");
  if (!origin) return new Response("Forbidden", { status: 403 });
  try {
    if (new URL(origin).origin !== new URL(request.url).origin) return new Response("Forbidden", { status: 403 });
  } catch {
    return new Response("Forbidden", { status: 403 });
  }

  const requestSize = Number(request.headers.get("content-length"));
  if (Number.isFinite(requestSize) && requestSize > maxFileSize + 256 * 1024) {
    return redirect("/admin/media?error=file-too-large", 303);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return redirect("/admin/media?error=invalid-image", 303);
  }
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return redirect("/admin/media?error=file-required", 303);
  if (file.size > maxFileSize) return redirect("/admin/media?error=file-too-large", 303);

  const extension = allowedExtensions[file.type];
  if (!extension) return redirect("/admin/media?error=invalid-image", 303);
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!isValidImage(file.type, bytes)) return redirect("/admin/media?error=invalid-image", 303);

  let optimized: Buffer;
  let outputWidth = 0;
  let outputHeight = 0;
  try {
    const source = sharp(bytes, { failOn: "warning", limitInputPixels: maxPixels });
    const metadata = await source.metadata();
    if (!metadata.width || !metadata.height || metadata.width * metadata.height > maxPixels) {
      return redirect("/admin/media?error=image-dimensions", 303);
    }
    const output = await source
      .rotate()
      .resize({ width: 2000, height: 1600, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82, effort: 4 })
      .toBuffer({ resolveWithObject: true });
    optimized = output.data;
    outputWidth = output.info.width;
    outputHeight = output.info.height;
    if (optimized.byteLength > maxFileSize) {
      const reduced = await sharp(bytes, { failOn: "warning", limitInputPixels: maxPixels })
        .rotate()
        .resize({ width: 1600, height: 1280, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 72, effort: 5 })
        .toBuffer({ resolveWithObject: true });
      optimized = reduced.data;
      outputWidth = reduced.info.width;
      outputHeight = reduced.info.height;
    }
  } catch {
    return redirect("/admin/media?error=invalid-image", 303);
  }
  if (optimized.byteLength > maxFileSize) return redirect("/admin/media?error=image-too-large-after-optimization", 303);

  const stem = file.name
    .replace(/\.[^.]+$/, "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48) || "image";
  const filename = `${stem}-${crypto.randomUUID()}.webp`;
  const { error } = await context.supabase.storage.from(bucket).upload(filename, optimized, {
    contentType: "image/webp",
    cacheControl: "31536000",
    upsert: false,
    metadata: { width: String(outputWidth), height: String(outputHeight), sourceType: file.type },
  });
  if (error) {
    const storageMissing = error.message.toLowerCase().includes("bucket")
      || error.message.toLowerCase().includes("row-level security");
    return redirect(`/admin/media?error=${storageMissing ? "storage-unavailable" : "upload-failed"}`, 303);
  }

  await context.supabase.from("admin_audit_log").insert({
    admin_user_id: context.user.id,
    entity_type: "media",
    entity_id: null,
    action: "upload",
    changed_fields: ["filename", "mime_type", "size"],
  });

  return redirect("/admin/media?uploaded=1", 303);
};
