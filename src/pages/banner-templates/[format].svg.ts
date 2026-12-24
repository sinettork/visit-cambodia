import type { APIRoute } from "astro";
import { bannerSizes, dimensions } from "../../lib/banner-sizes";

export const prerender = true;
export function getStaticPaths() {
  return Object.keys(bannerSizes).map(format => ({ params: { format } }));
}

export const GET: APIRoute = ({ params }) => {
  const format = params.format as keyof typeof bannerSizes;
  const { label, width, height } = bannerSizes[format];
  const x = format === "guide" ? (width - height) / 2 : width * 0.05;
  const y = format === "guide" ? 90 : height * 0.05;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <title>${label} banner template</title>
    <g id="Guides-remove-before-export" font-family="Arial, sans-serif" text-anchor="middle" fill="#232323">
      <rect width="100%" height="100%" fill="#f7f7f7"/>
      <rect x="${x}" y="${y}" width="${width - 2*x}" height="${height - 2*y}" fill="#fff" stroke="#c7000b" stroke-width="2" stroke-dasharray="12 10"/>
      <text x="50%" y="${y + 48}" font-size="24" fill="#c7000b">Keep important content inside this guide</text>
      <text x="50%" y="${height/2 - 35}" font-size="42" font-weight="bold">${label}</text>
      <text x="50%" y="${height/2 + 40}" font-size="56">${dimensions(format)}</text>
      <text x="50%" y="${height/2 + 110}" font-size="24">Extend the background to every edge</text>
      <text x="50%" y="${height - y - 36}" font-size="22">Remove guides before exporting as JPEG, PNG or WebP</text>
    </g>
  </svg>`;
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml", "Content-Disposition": `attachment; filename="camboquest-${format}-${width}x${height}.svg"` } });
};
