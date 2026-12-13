"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";

export type ShelfBook = {
  title: string;
  author: string;
  /** Optional path to a cover image (e.g. /covers/meditations.jpg). */
  cover?: string;
  /** Optional spine/cover colour override, e.g. "#7a2e2e". */
  color?: string;
};

// Muted, bookish palette. Each book gets one deterministically from its title.
const PALETTE = [
  "#7a2e2e", // oxblood
  "#2f4a3a", // forest
  "#24364f", // navy
  "#8a6a2f", // ochre
  "#4b3b5c", // plum
  "#3d5a63", // slate teal
  "#a2553a", // rust
  "#1f2a2e", // charcoal
  "#6b6f3a", // olive
  "#c9b78f", // parchment
  "#5c3a2e", // walnut
  "#9a3b4b" // claret
];

const BOOK_H = 176;
const SPINE_W = 34;
const COVER_W = 116;

function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function isLight(hex: string) {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b > 160;
}

function shortTitle(title: string) {
  // Drop parentheticals like "(Penguin Classics translation)" on the spine.
  return title.replace(/\s*\(.*?\)\s*/g, " ").trim();
}

function lastName(author: string) {
  const first = author.split(/,| and /)[0].trim();
  const parts = first.split(/\s+/);
  return parts[parts.length - 1];
}

export default function Bookshelf({ books }: { books: ShelfBook[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const bookRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openedByHover = useRef(false);

  const clearHover = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = null;
  };

  // Keep a clicked-open book in view once it has finished widening.
  useEffect(() => {
    if (open === null || openedByHover.current) return;
    const t = setTimeout(() => {
      bookRefs.current[open]?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }, 260);
    return () => clearTimeout(t);
  }, [open]);

  const scrollBy = (dir: 1 | -1) => {
    const el = scrollerRef.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.7, behavior: "smooth" });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    openedByHover.current = false;
    const current = open ?? -1;
    const next =
      e.key === "ArrowRight" ? Math.min(books.length - 1, current + 1) : Math.max(0, current - 1);
    setOpen(next);
    bookRefs.current[next]?.focus({ preventScroll: true });
  };

  return (
    <div className="shelf">
      <button type="button" className="shelfArrow shelfArrowLeft" aria-label="Scroll left" onClick={() => scrollBy(-1)}>
        ‹
      </button>
      <div
        className="shelfScroller"
        ref={scrollerRef}
        onKeyDown={onKeyDown}
        role="group"
        aria-label="Bookshelf of completed books. Select a spine to pull it out."
      >
        <div className="shelfRow">
          {books.map((book, i) => {
            const h = hash(book.title);
            const color = book.color ?? PALETTE[h % PALETTE.length];
            const height = BOOK_H;
            const spine = SPINE_W;
            const coverW = COVER_W;
            const isOpen = open === i;
            const style = {
              "--book-color": color,
              "--book-ink": isLight(color) ? "#1f2937" : "#f8f5ee",
              "--book-h": `${height}px`,
              "--spine-w": `${spine}px`,
              "--cover-w": `${coverW}px`
            } as CSSProperties;

            return (
              <button
                key={`${book.title}-${i}`}
                ref={(el) => {
                  bookRefs.current[i] = el;
                }}
                type="button"
                className={`book${isOpen ? " isOpen" : ""}`}
                style={style}
                aria-pressed={isOpen}
                aria-label={`${book.title} by ${book.author}`}
                title={`${book.title} by ${book.author}`}
                onPointerEnter={(e) => {
                  if (e.pointerType !== "mouse") return;
                  clearHover();
                  hoverTimer.current = setTimeout(() => {
                    openedByHover.current = true;
                    setOpen(i);
                  }, 90);
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType !== "mouse") return;
                  clearHover();
                  if (openedByHover.current) {
                    openedByHover.current = false;
                    setOpen((cur) => (cur === i ? null : cur));
                  }
                }}
                onClick={() => {
                  if (openedByHover.current && isOpen) return; // already showing via hover
                  openedByHover.current = false;
                  setOpen(isOpen ? null : i);
                }}
              >
                <span className="bookBody" aria-hidden="true">
                  <span className="bookSpine">
                    <span className="bookSpineTitle">{shortTitle(book.title)}</span>
                    <span className="bookSpineAuthor">{lastName(book.author)}</span>
                  </span>
                  <span className="bookCover">
                    <span className="bookCoverRule" />
                    <span className="bookCoverTitle">{shortTitle(book.title)}</span>
                    <span className="bookCoverAuthor">{book.author}</span>
                    {book.cover && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={book.cover}
                        alt=""
                        className="bookCoverImg"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    )}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <button type="button" className="shelfArrow shelfArrowRight" aria-label="Scroll right" onClick={() => scrollBy(1)}>
        ›
      </button>
      <p className="shelfCaption" aria-live="polite">
        {open === null ? (
          "Scroll the shelf and hover over (or tap) a spine to pull a book out."
        ) : (
          <>
            <strong>{books[open].title}</strong> by {books[open].author}
          </>
        )}
      </p>
    </div>
  );
}
