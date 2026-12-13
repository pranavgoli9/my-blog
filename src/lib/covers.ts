// Build-time cover lookup for the reading-list bookshelf.
// - Finds a cover on Open Library when a book has no `cover:` set.
// - Takes the cover's dominant colour for the spine when a book has no `color:` set.
// Any failure (network, no match, decoding) just leaves the field empty, and the
// shelf falls back to a title-only cover / a default spine colour.
import fs from "node:fs/promises";
import path from "node:path";

type SearchDoc = { cover_i?: number };

function cleanTitle(title: string) {
  return title.replace(/\s*\(.*?\)\s*/g, " ").trim();
}

function firstAuthor(author: string) {
  return author.split(/,| and /)[0].trim();
}

async function findCoverUrl(title: string, author: string): Promise<string | undefined> {
  const params = new URLSearchParams({
    title: cleanTitle(title),
    author: firstAuthor(author),
    fields: "cover_i",
    limit: "5"
  });
  try {
    const res = await fetch(`https://openlibrary.org/search.json?${params}`, {
      headers: { "User-Agent": "personal-site-reading-list/1.0" },
      signal: AbortSignal.timeout(8000),
      cache: "force-cache"
    });
    if (!res.ok) return undefined;
    const data = (await res.json()) as { docs?: SearchDoc[] };
    const id = data.docs?.find((d) => d.cover_i)?.cover_i;
    return id ? `https://covers.openlibrary.org/b/id/${id}-M.jpg` : undefined;
  } catch {
    return undefined;
  }
}

async function loadImage(src: string): Promise<Buffer | undefined> {
  try {
    if (src.startsWith("/")) {
      return await fs.readFile(path.join(process.cwd(), "public", src));
    }
    const res = await fetch(src, { signal: AbortSignal.timeout(8000), cache: "force-cache" });
    if (!res.ok) return undefined;
    return Buffer.from(await res.arrayBuffer());
  } catch {
    return undefined;
  }
}

const toHex = (r: number, g: number, b: number) =>
  "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");

/**
 * The cover's "main" colour for the spine. If a fair share of the cover is
 * actually coloured (not white/black/grey), use the most common hue among those
 * pixels, so a red cover with white text gives red. Otherwise (black-and-white
 * covers) use the plain dominant colour.
 */
export async function dominantColor(image: Buffer): Promise<string | undefined> {
  try {
    const sharp = (await import("sharp")).default;
    const { data } = await sharp(image)
      .flatten({ background: "#ffffff" })
      .resize(64, 64, { fit: "fill" })
      .raw()
      .toBuffer({ resolveWithObject: true });

    const buckets = new Map<string, { n: number; r: number; g: number; b: number }>();
    let colourful = 0;
    const total = data.length / 3;
    for (let i = 0; i < data.length; i += 3) {
      const r = data[i] / 255;
      const g = data[i + 1] / 255;
      const b = data[i + 2] / 255;
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const l = (max + min) / 2;
      const d = max - min;
      const sat = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
      if (sat < 0.3 || l < 0.12 || l > 0.9) continue;
      colourful++;
      let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h = (h * 60 + 360) % 360;
      const key = `${Math.floor(h / 20)}-${Math.floor(l * 4)}`;
      const e = buckets.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
      e.n++;
      e.r += data[i];
      e.g += data[i + 1];
      e.b += data[i + 2];
      buckets.set(key, e);
    }

    if (colourful / total >= 0.2) {
      const best = [...buckets.values()].sort((x, y) => y.n - x.n)[0];
      return toHex(best.r / best.n, best.g / best.n, best.b / best.n);
    }
    const { dominant } = await sharp(image).stats();
    return toHex(dominant.r, dominant.g, dominant.b);
  } catch {
    return undefined;
  }
}

async function aspectRatio(image: Buffer): Promise<number | undefined> {
  try {
    const sharp = (await import("sharp")).default;
    const { width, height } = await sharp(image).metadata();
    return width && height ? width / height : undefined;
  } catch {
    return undefined;
  }
}

export async function withCover<T extends { title: string; author: string; cover?: string; color?: string }>(
  book: T
): Promise<T & { aspect?: number }> {
  const cover = book.cover ?? (await findCoverUrl(book.title, book.author));
  let color = book.color;
  let aspect: number | undefined;
  if (cover) {
    const img = await loadImage(cover);
    if (img) {
      if (!color) color = await dominantColor(img);
      aspect = await aspectRatio(img);
    }
  }
  return { ...book, cover, color, aspect };
}
