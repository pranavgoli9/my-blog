"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { PALETTE, hash, isLight, shortTitle, spineWidth, type ShelfBook } from "./Bookshelf";

// Books lie flat in a pile on the left. Pulling one out slides it off the pile,
// the books above it drop into the gap, and the book stands up on the right
// with its cover facing you.

const HOVER_DELAY = 140; // ms the pointer must rest on a book before it's pulled
const LEAVE_DELAY = 220; // ms grace after the pointer leaves before it goes back
const BOOK_LEN = 176; // same as a spine's height on the Completed shelf
const SMALL_SCREEN = "(max-width: 520px)";

function useScale() {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const mq = window.matchMedia(SMALL_SCREEN);
    const update = () => setScale(mq.matches ? 0.82 : 1);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return scale;
}

export default function ReadingStack({ books }: { books: ShelfBook[] }) {
  const n = books.length;
  const scale = useScale();
  const [open, setOpen] = useState<number | null>(null);
  // The cover on the right lingers briefly after its book goes back, so it can fade out.
  const [shown, setShown] = useState<{ i: number; leaving: boolean } | null>(null);

  // Load and decode every cover up front (same as the bookshelf), and keep the
  // decoded images referenced so a pulled-out book never waits on its image.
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

  const bookEls = useRef<(HTMLButtonElement | null)[]>([]);
  const prevLayout = useRef<{ y: number[]; open: number | null } | null>(null);
  const enterTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // After a book is pulled, the pile moves under a still pointer. Only a real
  // pointer move (not the pile shifting) may pull the next book.
  const armedAt = useRef<{ x: number; y: number } | null>(null);
  const armed = useRef(true);
  const lastPointer = useRef("");

  const thick = books.map((b) => Math.round(spineWidth(b.pages) * scale));
  // Each book's height above the shelf: the books below it, minus the one pulled out.
  // Pile order, bottom to top. A book that's put back goes on top of the pile.
  const [order, setOrder] = useState(() => books.map((_, i) => i));
  useEffect(() => setOrder(books.map((_, i) => i)), [n]); // eslint-disable-line react-hooks/exhaustive-deps
  const openRef = useRef(open);
  openRef.current = open;
  const level = books.map((_, i) => order.indexOf(i));
  // Each book's height above the shelf: the books below it, minus the one pulled out.
  const ys = books.map((_, i) => {
    let y = 0;
    for (let p = 0; p < level[i]; p++) {
      const j = order[p];
      if (j !== open) y += thick[j];
    }
    return y;
  });
  const stackH = thick.reduce((a, b) => a + b, 0);

  // Animate every change of position (FLIP): falls accelerate like gravity,
  // rises ease up, the pulled book slides off to the right.
  useLayoutEffect(() => {
    const prev = prevLayout.current;
    prevLayout.current = { y: ys, open };
    if (!prev || prev.y.length !== ys.length) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    bookEls.current.forEach((el, i) => {
      if (!el) return;
      const to = el.style.transform;
      const wasOut = prev.open === i;
      const isOut = open === i;
      if (prev.y[i] === ys[i] && wasOut === isOut) return;
      const from = getComputedStyle(el).transform;
      el.getAnimations().forEach((a) => a.cancel());
      const fromFrame = { transform: from === "none" ? "" : from, opacity: getComputedStyle(el).opacity };

      if (wasOut && !isOut) {
        // Put back: dropped onto the top of the pile.
        el.animate(
          [
            { transform: to.replace(/translate\(([^,]+), ([^)]+)\)/, (_m, x, y) => `translate(${x}, calc(${y} - 60px))`), opacity: 0 },
            { opacity: 1, offset: 0.35 },
            { transform: to, opacity: 1 }
          ],
          { duration: 400, delay: 120, easing: "cubic-bezier(0.55, 0, 0.85, 0.35)", fill: "backwards" }
        );
        return;
      }
      if (isOut) {
        el.animate([fromFrame, { transform: to, opacity: isOut ? 0 : 1 }], {
          duration: isOut ? 300 : 380,
          easing: isOut ? "cubic-bezier(0.4, 0, 1, 1)" : "cubic-bezier(0.2, 0.7, 0.2, 1)"
        });
        return;
      }
      const falling = ys[i] < prev.y[i];
      if (!falling) {
        el.animate([fromFrame, { transform: to }], { duration: 360, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)" });
        return;
      }
      // Fall: accelerate down and land, no bounce.
      const stagger = Math.max(0, level[i] - (open === null ? 0 : level[open]));
      el.animate([fromFrame, { transform: to }], {
        duration: 380,
        delay: 150 + stagger * 35,
        easing: "cubic-bezier(0.55, 0, 0.85, 0.35)",
        fill: "backwards"
      });
    });
  });

  // Cover on the right follows `open`, with a short fade-out when it goes back.
  useEffect(() => {
    if (open !== null) {
      setShown({ i: open, leaving: false });
      return;
    }
    setShown((s) => (s ? { ...s, leaving: true } : s));
    const t = setTimeout(() => setShown((s) => (s?.leaving ? null : s)), 260);
    return () => clearTimeout(t);
  }, [open]);

  // Taps outside the pile and cover put the book back; so does Escape.
  useEffect(() => {
    if (open === null) return;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      const target = e.target as Element | null;
      if (target?.closest(".stackBook, .stackCover")) return;
      setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(
    () => () => {
      [enterTimer, leaveTimer].forEach((t) => t.current && clearTimeout(t.current));
    },
    []
  );

  const pull = (i: number | null, at?: { x: number; y: number }) => {
    const prev = openRef.current;
    if (prev !== null && prev !== i) setOrder((o) => [...o.filter((j) => j !== prev), prev]);
    setOpen(i);
    armed.current = false;
    armedAt.current = at ?? null;
  };

  const onBookMove = (i: number, e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    if (!armed.current) {
      const a = armedAt.current;
      if (a && Math.hypot(e.clientX - a.x, e.clientY - a.y) < 8) return;
      armed.current = true;
    }
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    if (open === i) return;
    if (enterTimer.current) clearTimeout(enterTimer.current);
    const at = { x: e.clientX, y: e.clientY };
    enterTimer.current = setTimeout(() => pull(i, at), HOVER_DELAY);
  };

  const onLeaveAll = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    if (enterTimer.current) clearTimeout(enterTimer.current);
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    leaveTimer.current = setTimeout(() => pull(null), LEAVE_DELAY);
  };

  const onEnterAll = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && leaveTimer.current) clearTimeout(leaveTimer.current);
  };

  const coverH = Math.round(196 * scale);

  if (!n) return null;

  return (
    <div
      className={`readingStack${open !== null ? " isOpen" : ""}`}
      style={{ "--stack-h": `${stackH}px`, "--cover-h": `${coverH}px` } as CSSProperties}
      onPointerEnter={onEnterAll}
      onPointerLeave={onLeaveAll}
    >
      <div className="stackPile" role="group" aria-label="Books I'm currently reading">
        {books.map((book, i) => {
          const color = book.color ?? PALETTE[hash(book.title) % PALETTE.length];
          const length = Math.round(BOOK_LEN * scale);
          const isOut = open === i;
          return (
            <button
              key={`${book.title}-${i}`}
              ref={(el) => {
                bookEls.current[i] = el;
              }}
              type="button"
              className={`stackBook${isOut ? " isOut" : ""}`}
              style={
                {
                  "--book-color": color,
                  "--book-ink": isLight(color) ? "#1f2937" : "#f8f5ee",
                  width: `${length}px`,
                  height: `${thick[i]}px`,
                  zIndex: level[i] + 1,
                  opacity: isOut ? 0 : 1,
                  transform: `translate(${isOut ? 70 : 0}px, ${-ys[i]}px)`
                } as CSSProperties
              }
              aria-pressed={isOut}
              aria-label={`${book.title} by ${book.author}`}
              onPointerDown={(e) => {
                lastPointer.current = e.pointerType;
              }}
              onPointerMove={(e) => onBookMove(i, e)}
              onClick={(e) => {
                // Mouse users already get it on hover; taps and keyboard toggle.
                if (e.detail > 0 && lastPointer.current === "mouse") return;
                pull(isOut ? null : i);
              }}
            >
              <span className="stackBookSpine" aria-hidden="true">
                <span className="stackBookTitle">{shortTitle(book.title)}</span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="stackDisplay" aria-live="polite">
        {/* Every cover is rendered (hidden) from the start, so its image is already
            loaded and painted; pulling a book out only flips which one is visible. */}
        {books.map((book, i) => {
          const isShown = shown?.i === i;
          const color = book.color ?? PALETTE[hash(book.title) % PALETTE.length];
          const w = Math.round(coverH * Math.min(0.8, Math.max(0.55, book.aspect ?? 0.66)));
          return (
            <button
              key={`${book.title}-${i}`}
              type="button"
              className={`stackCover${isShown ? " isShown" : ""}${isShown && shown!.leaving ? " isLeaving" : ""}`}
              style={
                {
                  width: `${w}px`,
                  height: `${coverH}px`,
                  "--book-color": color,
                  "--book-ink": isLight(color) ? "#1f2937" : "#f8f5ee"
                } as CSSProperties
              }
              tabIndex={isShown ? 0 : -1}
              aria-hidden={isShown ? undefined : true}
              aria-label={`${book.title} by ${book.author}. Put it back.`}
              onPointerDown={(e) => {
                lastPointer.current = e.pointerType;
              }}
              onClick={(e) => {
                if (e.detail > 0 && lastPointer.current === "mouse") return;
                pull(null);
              }}
            >
              {book.cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={book.cover} alt="" className="bookCoverImg" decoding="sync" loading="eager" />
              ) : (
                <span className="stackCoverText">
                  <span className="bookCoverTitle">{shortTitle(book.title)}</span>
                  <span className="bookCoverAuthor">{book.author}</span>
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
