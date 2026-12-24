import { isAdminForm } from "../../../lib/admin-request";
import type { APIRoute } from "astro";
import sharp from "sharp";
import { encodeWebp } from "../../../lib/webp";
import { getAdminContext, isAdminRole } from "../../../lib/admin";
import { bannerPrefix, bannerSizes, dimensions } from "../../../lib/banner-sizes";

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
  if (!isAdminForm(request)) return new Response("Forbidden", { status: 403 });
  const context = await getAdminContext(request, cookies);
  if (!context.user || !context.admin) return redirect("/admin/login", 303);

  const format = new URL(request.url).searchParams.get("banner");
  if (format !== null && format !== "desktop" && format !== "mobile") return new Response(null, { status: 400 });
  if (format && !isAdminRole(context.admin.role)) return new Response("Forbidden", { status: 403 });
  const fail = (code: string, message = "Upload failed. Try again.") => format
    ? Response.json({ error: message }, { status: 400 })
    : redirect("/admin/media?error=" + code, 303);
  const tooLarge = () => fail("file-too-large", "Choose an image up to 4 MB.");
  const invalid = () => fail("invalid-image", "Choose a valid JPEG, PNG or WebP.");
  const requestSize = Number(request.headers.get("content-length"));
  if (Number.isFinite(requestSize) && requestSize > maxFileSize + 256 * 1024) {
    return tooLarge();
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return invalid();
  }
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return fail("file-required", "Select an image.");
  if (file.size > maxFileSize) return tooLarge();

  const extension = allowedExtensions[file.type];
  if (!extension) return invalid();
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!isValidImage(file.type, bytes)) return invalid();

  let optimized: Buffer;
  let outputWidth = 0;
  let outputHeight = 0;
  try {
    const source = sharp(bytes, { failOn: "warning", limitInputPixels: maxPixels });
    const metadata = await source.metadata();
    if (!metadata.width || !metadata.height || metadata.width * metadata.height > maxPixels) {
      return fail("image-dimensions", "This image is too large to process.");
    }
    if (format) {
      const { width, height, label } = bannerSizes[format];
      const actual = metadata.autoOrient;
      if (actual.width !== width || actual.height !== height) {
        return fail("image-dimensions", label + " requires " + dimensions(format)
          + ". This file is " + actual.width + " × " + actual.height + " px.");
      }
    }
    // Preserve every pixel of the banner canvas, including lettering at the edges.
    const output = format
      ? await source.rotate().webp({ quality: 86, effort: 4 }).toBuffer({ resolveWithObject: true })
      : await encodeWebp(bytes, 1920);
    if (!output) return fail("image-too-large-after-optimization");
    if (output.data.length > maxFileSize) return tooLarge();
    optimized = output.data;
    outputWidth = output.info.width;
    outputHeight = output.info.height;
  } catch {
    return invalid();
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
  let filename = (format ? bannerPrefix(format) : "") + key + ".webp";
  // Mark a file as responsive only once its small version exists. Older uploads
  // and failed thumbnail uploads keep working through their original URL.
  if (!format && outputWidth > 640) {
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
    return fail(storageMissing ? "storage-unavailable" : "upload-failed");
  }

  const { error: auditError } = await context.supabase.rpc("record_admin_media_upload", { p_filename: filename });
  if (auditError) console.error("Media upload audit failed", auditError.code);
  if (format) return Response.json({ filename, url: context.supabase.storage.from(bucket).getPublicUrl(filename).data.publicUrl });
  return redirect("/admin/media?uploaded=1", 303);
};
