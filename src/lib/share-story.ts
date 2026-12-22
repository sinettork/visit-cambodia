import type { ActivitySlug } from "../data/experiences";

export type Cover = { photo: string; credit?: string[] };
export type Story = Cover & { heading: string; message: string; label: string };
export type DestinationStory = Story & { kind: "directory" | "region" | "place"; slug: string };
export type TripStory = Story & { kind: "itinerary" | "saved"; slug: string };
export type GuideStory = Story & { kind: "guide" | "dish" | "festival" | "section" | "phrase"; slug: string };
export type PageStory = DestinationStory | TripStory | GuideStory;

async function coverImage(name: string) {
  if (name === "postcard") return document.querySelector<HTMLCanvasElement>("[data-postcard] canvas")!;
  const image = new Image();
  if (name === "illustration") {
    const artwork = document.querySelector(".local-stories article:not([hidden]) svg")!.cloneNode(true) as SVGElement;
    artwork.setAttribute("width", "1500");
    artwork.setAttribute("height", "1170");
    image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(artwork));
  } else {
    image.src = name === "scenery" ? "/images/experiences/river-sunset.svg"
      : name === "lake" ? "/images/experiences/tonle-sap.jpg"
      : name === "market" ? "/images/experiences/market.webp"
      : name === "fish-amok" || name === "kampot-pepper-crab" ? "/images/food/" + name + ".jpg"
      : "/images/travel/" + name + ".webp";
  }
  await image.decode();
  return image;
}

const red = "#ba1527";
const paper = "#fffbf3";
const font = '"Google Sans", "Huawei Sans", sans-serif';

// An ink postmark at the edge of the photo.
function postmark(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.translate(862, 946);
  ctx.rotate(-.22);
  ctx.strokeStyle = ctx.fillStyle = red;
  ctx.lineWidth = 5;
  for (const radius of [117, 104]) {
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, 2*Math.PI);
    if (radius === 117) {
      ctx.fillStyle = paper;
      ctx.fill();
    }
    ctx.stroke();
  }
  ctx.fillStyle = red;
  ctx.textAlign = "center";
  ctx.font = "700 27px " + font;
  ctx.fillText("CAMBODIA", 0, 58);
  ctx.fill(new Path2D("M-65 -36 L64 -68 21 20 -9 -8 -31 8 -27 -19 39 -55 -38 -24Z"));
  for (let y = -36; y <= 36; y += 24) {
    ctx.beginPath();
    ctx.moveTo(132,y);
    ctx.bezierCurveTo(195,y-44,245,y+44,312,y);
    ctx.stroke();
  }
  ctx.restore();
}

function weave(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = red;
  ctx.globalAlpha = .68;
  for (let i=0; i<1080; i+=90) {
    ctx.fillRect(i, 1800, 45, 120);
    ctx.fillRect(i+54, 1800, 5, 120);
  }
  for (let y=1800; y<1920; y+=90) {
    ctx.fillRect(0, y, 1080, 45);
    ctx.fillRect(0, y+54, 1080, 5);
  }
  ctx.globalAlpha = 1;
}

// Fit a short heading or prompt to two lines without splitting Khmer clusters.
function lines(ctx: CanvasRenderingContext2D, value: string, size: number, bold: boolean) {
  const rows = value.split("\n");
  for (;; size -= 2) {
    ctx.font = (bold ? "700 " : "400 ") + size + "px " + font;
    const width = (s: string) => ctx.measureText(s).width;
    if (rows.every(s => width(s) <= 916) || size <= 32) return rows;
    if (rows.length === 1) {
      const words = value.split(" ");
      const splits = words.slice(1).map((_, i) => [words.slice(0,i+1).join(" "),words.slice(i+1).join(" ")]);
      const longest = (pair: string[]) => Math.max(...pair.map(width));
      const pair = splits.sort((a,b) => longest(a)-longest(b))[0];
      if (pair && longest(pair) <= 916) return pair;
    }
  }
}

export async function renderStory(source: ActivitySlug | PageStory, km: boolean, includeDays: boolean) {
  const slug = typeof source === "string" ? source : source.slug;
  const story: Story = typeof source === "string"
    ? (await import("./experience-story")).currentStory(source, km, includeDays)
    : { ...source };
  if (typeof source !== "string" && source.kind === "region") {
    const slide = document.querySelector<HTMLElement>(".province-gallery-slide.is-active");
    if (slide?.dataset.storyCover) Object.assign(story, JSON.parse(slide.dataset.storyCover));
  }
  const [image] = await Promise.all([coverImage(story.photo).catch(error => {
    if (typeof source === "string" || story.photo === "scenery") throw error;
    delete story.credit;
    return coverImage("scenery");
  }),
    document.fonts.load("700 80px " + font, story.heading + story.label),
    document.fonts.load("400 52px " + font, story.message)]);
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext("2d")!;
  // A title-only guide card leaves more room for the cover.
  const coverHeight = story.message ? 960 : 1152;
  ctx.fillStyle = paper;
  ctx.fillRect(0,0,1080,1920);
  if (story.photo === "lake") {
    // The NASA plate stacks two 540 × 405 photos, with dates between them.
    const wet = document.querySelector<HTMLInputElement>("[data-season]")!.valueAsNumber / 100;
    ctx.drawImage(image,42,433,456,405,0,0,1080,960);
    if (wet) ctx.drawImage(image,42,0,456*wet,405,0,0,1080*wet,960);
    if (wet > 0 && wet < 1) {
      ctx.fillStyle = paper;
      ctx.fillRect(1080*wet-3,0,6,960);
    }
    ctx.fillStyle = "#000a";
    ctx.fillRect(0,848,754,70);
    ctx.fillStyle = "#fff";
    ctx.font = "400 26px " + font;
    ctx.fillText("Jesse Allen · MODIS Rapid Response Team, NASA GSFC", 32, 892, 690);
  } else if (story.photo === "postcard") {
    ctx.drawImage(image, 0, 114, 1080, 846);
  } else {
    const scale = Math.max(1080/image.width,coverHeight/image.height);
    const w = image.width*scale, h = image.height*scale;
    ctx.drawImage(image,(1080-w)/2,(coverHeight-h)/2,w,h);
    ctx.fillStyle = paper;
    ctx.fillRect(0,coverHeight,1080,canvas.height-coverHeight);
  }
  ctx.save();
  ctx.translate(0, coverHeight - 960);
  postmark(ctx);
  ctx.fillStyle = red;
  ctx.font = "700 44px " + font;
  ctx.fillText(story.label,80,1080,726);
  ctx.fillStyle = "#211e1b";
  const heading = lines(ctx,story.heading,km ? 76 : 88,true);
  heading.forEach((line,i) => ctx.fillText(line,80,1210+i*116,916));
  if (story.message) {
    const message = lines(ctx,story.message,54,false);
    ctx.fillStyle = "#49433d";
    const y = 1210 + (heading.length-1)*116 + 114;
    message.forEach((line,i) => ctx.fillText(line,80,y+i*81,916));
  }
  ctx.restore();
  const baseline = story.credit ? 1610 : 1660;
  ctx.font = "700 48px " + font;
  ctx.fillStyle = "#c7000b";
  ctx.fillText("Cambo",80,baseline);
  const x = 80 + ctx.measureText("Cambo").width;
  ctx.fillStyle = "#191919";
  ctx.font = "400 48px " + font;
  ctx.fillText("Quest",x,baseline);
  ctx.fillStyle = "#635c55";
  ctx.font = "400 36px " + font;
  ctx.textAlign = "right";
  ctx.fillText("camboquest.site",1000,baseline);
  if (story.credit) {
    ctx.textAlign = "left";
    ctx.font = "400 28px " + font;
    story.credit.forEach((line,i) => ctx.fillText(line,80,1674+i*42,920));
  }
  weave(ctx);
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve,"image/jpeg",.93));
  if (!blob) throw new Error("Story export unavailable");
  const alt = [image.getAttribute("aria-label"), story.label, story.heading, story.message].filter(Boolean).join(" · ");
  return { file: new File([blob], "CamboQuest-" + slug + ".jpg", { type: blob.type }), alt };
}
