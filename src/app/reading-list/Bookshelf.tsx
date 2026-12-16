"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

export type ShelfBook = {
  title: string;
  author: string;
  /** Cover image URL (looked up at build time, or set by hand in the frontmatter). */
  cover?: string;
  /** Spine colour, e.g. "#7a2e2e" (taken from the cover at build time, or set by hand). */
  color?: string;
  /** Cover width / height, so the pulled-out cover matches the real cover's shape. */
  aspect?: number;
  /** Page count; thicker books get wider spines. */
  pages?: number;
};

// Spine width from page count: linear, 16px + 0.065px per page, clamped to 24–64px.
export function spineWidth(pages?: number) {
  if (!pages) return 34;
  return Math.round(Math.min(64, Math.max(24, 16 + 0.065 * pages)));
}

const BOOK_H = 176;

// Fallback colours for books without a cover colour.
export const PALETTE = ["#7a2e2e", "#2f4a3a", "#24364f", "#8a6a2f", "#4b3b5c", "#3d5a63", "#a2553a", "#1f2a2e", "#6b6f3a", "#c9b78f", "#5c3a2e", "#9a3b4b"];

// The shelf is rendered COPIES times side by side; we keep the view inside the
// middle copy and silently jump by one copy width when it drifts, so it loops.
const COPIES = 5;
const MID = Math.floor(COPIES / 2);
const HOVER_DELAY = 130; // ms the pointer must rest on a spine before it pulls out
const LEAVE_DELAY = 120; // ms grace before a pulled-out book goes back

export function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function isLight(hex: string) {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b > 150;
}

export function shortTitle(title: string) {
  return title.replace(/\s*\(.*?\)\s*/g, " ").trim();
}

export default function Bookshelf({ books }: { books: ShelfBook[] }) {
  const n = books.length;
  const [open, setOpen] = useState<number | null>(null); // index into the repeated list
  // A book that was just put back keeps its 3D faces until it has finished closing;
  // every other book renders as a flat spine, which keeps scrolling cheap.
  const [closing, setClosing] = useState<number | null>(null);
  const prevOpen = useRef<number | null>(null);
  useEffect(() => {
    const prev = prevOpen.current;
    prevOpen.current = open;
    if (prev === null || prev === open) return;
    setClosing(prev);
    const t = setTimeout(() => setClosing((c) => (c === prev ? null : c)), 450);
    return () => clearTimeout(t);
  }, [open]);

  // Load and decode every cover up front (they're small), and keep the decoded
  // images referenced so pulling a book out never waits on the image.
  const decoded = useRef<HTMLImageElement[]>([]);
  useEffect(() => {
    decoded.current = books
      .filter((b) => b.cover)
      .map((b) => {
        const img = new Image();
        img.src = b.cover!;
        img.decode().catch(() => {});
        return img;
      });
  }, [books]);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const enterTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Pointer type of the last press. iOS Safari reports taps' click events as
  // pointerType "mouse", so we can't trust the click event itself.
  const lastPointer = useRef<string>("");

  const copyWidth = () => (rowRef.current ? rowRef.current.scrollWidth / COPIES : 0);

  // Start in the middle copy.
  useLayoutEffect(() => {
    const el = scrollerRef.current;
    if (el) el.scrollLeft = copyWidth() * MID;
  }, [n]);

  // Once scrolling settles, jump back into the middle copy (invisible: copies are identical).
  const recenter = useCallback(() => {
    const el = scrollerRef.current;
    const w = copyWidth();
    if (!el || !w) return;
    const offset = el.scrollLeft - w * MID;
    if (Math.abs(offset) > w / 2) {
      const shift = Math.round(offset / w);
      el.scrollLeft -= shift * w;
      setOpen((cur) => (cur === null ? cur : cur - shift * n));
      prevOpen.current = prevOpen.current === null ? null : prevOpen.current - shift * n;
      setClosing(null);
    }
  }, [n]);

  const onScroll = () => {
    if (idleTimer.current) clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(recenter, 140);
  };

  // Tapping anywhere outside the open book puts it back.
  useEffect(() => {
    if (open === null) return;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      const target = e.target as Element | null;
      if (target?.closest(".book.isOpen")) return;
      setOpen(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  useEffect(
    () => () => {
      [enterTimer, leaveTimer, idleTimer].forEach((t) => t.current && clearTimeout(t.current));
    },
    []
  );

  const scrollBy = (dir: 1 | -1) => {
    const el = scrollerRef.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.6, behavior: "smooth" });
  };

  const hoverIn = (k: number) => {
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    if (enterTimer.current) clearTimeout(enterTimer.current);
    enterTimer.current = setTimeout(() => setOpen(k), HOVER_DELAY);
  };

  const hoverOut = () => {
    if (enterTimer.current) clearTimeout(enterTimer.current);
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    leaveTimer.current = setTimeout(() => setOpen(null), LEAVE_DELAY);
  };

  const items = Array.from({ length: n * COPIES }, (_, k) => ({ k, book: books[k % n], copy: Math.floor(k / n) }));

  return (
    <div className="shelf">
      <button type="button" className="shelfArrow shelfArrowLeft" aria-label="Scroll left" onClick={() => scrollBy(-1)}>
        ‹
      </button>
      <div
        className="shelfScroller"
        ref={scrollerRef}
        onScroll={onScroll}
        role="group"
        aria-label="Bookshelf of completed books"
      >
        <div className="shelfRow" ref={rowRef}>
          {items.map(({ k, book, copy }) => {
            const color = book.color ?? PALETTE[hash(book.title) % PALETTE.length];
            const isOpen = open === k;
            const is3d = isOpen || closing === k;
            const isMain = copy === MID;
            const coverW = Math.round(BOOK_H * Math.min(0.8, Math.max(0.55, book.aspect ?? 0.66)));
            const style = {
              "--spine-w": `${spineWidth(book.pages)}px`,
              "--cover-w": `${coverW}px`,
              "--book-color": color,
              "--book-ink": isLight(color) ? "#1f2937" : "#f8f5ee"
            } as CSSProperties;

            return (
              <button
                key={k}
                type="button"
                className={`book${isOpen ? " isOpen" : ""}${is3d ? " is3d" : ""}`}
                style={style}
                tabIndex={isMain ? 0 : -1}
                aria-hidden={isMain ? undefined : true}
                aria-pressed={isOpen}
                aria-label={`${book.title} by ${book.author}`}
                onPointerDown={(e) => {
                  lastPointer.current = e.pointerType;
                }}
                onPointerEnter={(e) => e.pointerType === "mouse" && hoverIn(k)}
                onPointerLeave={(e) => e.pointerType === "mouse" && hoverOut()}
                onClick={(e) => {
                  // Mouse users already get it on hover; taps and keyboard toggle.
                  if (e.detail > 0 && lastPointer.current === "mouse") return;
                  setOpen(isOpen ? null : k);
                }}
              >
                <span className="bookBody" aria-hidden="true">
                  <span className="bookSpine">
                    <span className="bookSpineTitle">{shortTitle(book.title)}</span>
                  </span>
                  <span className="bookCover">
                    {!book.cover && (
                      <>
                        <span className="bookCoverRule" />
                        <span className="bookCoverTitle">{shortTitle(book.title)}</span>
                        <span className="bookCoverAuthor">{book.author}</span>
                      </>
                    )}
                    {book.cover && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={book.cover}
                        alt=""
                        className="bookCoverImg"
                        decoding="sync"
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
    </div>
  );
}
