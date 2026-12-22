// Admin mutations are only submitted by forms served on this same origin.
export function isAdminForm(request: Request) {
  const { headers } = request;
  const origin = headers.get("origin") ?? URL.parse(headers.get("referer") ?? "")?.origin;
  const type = headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  return request.method === "POST" && origin === new URL(request.url).origin &&
    (type === "application/x-www-form-urlencoded" || type === "multipart/form-data");
}
