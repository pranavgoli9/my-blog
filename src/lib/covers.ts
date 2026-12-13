// Looks up book cover images on Open Library at build time.
// Any failure (network, no match) just returns undefined, and the shelf
// falls back to a typographic cover. Set `cover:` on a book to override.

type SearchDoc = { cover_i?: number };

function cleanTitle(title: string) {
  return title.replace(/\s*\(.*?\)\s*/g, " ").trim();
}

function firstAuthor(author: string) {
  return author.split(/,| and /)[0].trim();
}

export async function findCoverUrl(title: string, author: string): Promise<string | undefined> {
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
