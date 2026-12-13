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

export async function dominantColor(image: Buffer): Promise<string | undefined> {
  try {
    const sharp = (await import("sharp")).default;
    const { dominant } = await sharp(image).stats();
    const hex = (v: number) => Math.round(v).toString(16).padStart(2, "0");
    return `#${hex(dominant.r)}${hex(dominant.g)}${hex(dominant.b)}`;
  } catch {
    return undefined;
  }
}

export async function withCover<T extends { title: string; author: string; cover?: string; color?: string }>(
  book: T
): Promise<T> {
  const cover = book.cover ?? (await findCoverUrl(book.title, book.author));
  let color = book.color;
  if (!color && cover) {
    const img = await loadImage(cover);
    if (img) color = await dominantColor(img);
  }
  return { ...book, cover, color };
}
