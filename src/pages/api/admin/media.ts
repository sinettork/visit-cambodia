import type { APIRoute } from "astro";
import sharp from "sharp";
import { encodeWebp } from "../../../lib/webp";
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
    const output = await encodeWebp(bytes, 1920);
    if (!output) return redirect("/admin/media?error=image-too-large-after-optimization", 303);
    optimized = output.data;
    outputWidth = output.info.width;
    outputHeight = output.info.height;
  } catch {
    return redirect("/admin/media?error=invalid-image", 303);
  }

  const stem = file.name
    .replace(/\.[^.]+$/, "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48) || "image";
  const key = `${stem}-${crypto.randomUUID()}`;
  let filename = key + ".webp";
  // Mark a file as responsive only once its small version exists. Older uploads
  // and failed thumbnail uploads keep working through their original URL.
  if (outputWidth > 640) {
    const thumbnail = await encodeWebp(bytes, 640, 95_000).catch(() => null);
    if (thumbnail?.info.width === 640) {
      const { error } = await context.supabase.storage.from(bucket).upload("thumbs/" + key + ".webp", thumbnail.data, {
        contentType: "image/webp", cacheControl: "31536000", upsert: false,
      });
      if (!error) filename = key + "-w" + outputWidth + ".webp";
    }
  }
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

  const { error: auditError } = await context.supabase.rpc("record_admin_media_upload", { p_filename: filename });
  if (auditError) console.error("Media upload audit failed", auditError.code);
  return redirect("/admin/media?uploaded=1", 303);
};
