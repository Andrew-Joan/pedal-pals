"use client";

import {
  Children,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Doodle } from "@/components/shared/Doodle";
import { cn } from "@/lib/utils";

interface CategoryCarouselProps {
  /** One card per child. */
  children: ReactNode;
  /** Name of each card, in order. Read by screen readers on the dots. */
  labels: string[];
}

/**
 * Where the row comes to rest for stroke `index`: that card's own offset, or
 * the end of the row when the card cannot travel that far.
 */
function restingOffset(index: number, step: number, travel: number) {
  return Math.min(index * step, travel);
}

/**
 * Below lg: a swipeable row that starts on the heading's left edge, one card
 * plus a peek of the next, so every card gets its own brush stroke.
 * From lg up: the same row, but several cards show at once, so the last cards
 * all stop at the end of the row and share a single stroke.
 * From 1440 up: a plain 5-column grid, no scrolling.
 */
export function CategoryCarousel({ children, labels }: CategoryCarouselProps) {
  const scrollerRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  // How many distinct places the row can rest. Shorter than `labels` once a
  // few cards fit on screen at once.
  const [stopCount, setStopCount] = useState(labels.length);
  const items = Children.toArray(children);
  const count = items.length;

  // Distance between one card's position and the next.
  const stepOf = useCallback(() => {
    const slides = scrollerRef.current?.children;
    if (!slides || slides.length < 2) return 0;
    return (
      (slides[1] as HTMLElement).offsetLeft -
      (slides[0] as HTMLElement).offsetLeft
    );
  }, []);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    let frame = 0;
    const sync = () => {
      const step = stepOf();
      if (!step) return;
      const travel = Math.max(0, scroller.scrollWidth - scroller.clientWidth);

      // Cards past the point where the row runs out of travel all come to rest
      // on the same offset, so they get one stroke between them.
      let distinct = 0;
      let previous = -Infinity;
      for (let index = 0; index < count; index += 1) {
        const offset = restingOffset(index, step, travel);
        if (offset - previous > 1) {
          distinct += 1;
          previous = offset;
        }
      }

      let nearest = 0;
      let distance = Infinity;
      for (let index = 0; index < distinct; index += 1) {
        const gap = Math.abs(
          restingOffset(index, step, travel) - scroller.scrollLeft,
        );
        if (gap < distance) {
          distance = gap;
          nearest = index;
        }
      }

      setStopCount(distinct);
      setActive(nearest);
    };

    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(sync);
    };

    sync();
    scroller.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      scroller.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [count, stepOf]);

  // Keep the row inside its scroll range, whatever the card size is.
  const scrollToLeft = (left: number) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const max = scroller.scrollWidth - scroller.clientWidth;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    scroller.scrollTo({
      left: Math.max(0, Math.min(left, max)),
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  const goTo = (index: number) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const step = stepOf();
    if (!step) return;
    const travel = scroller.scrollWidth - scroller.clientWidth;
    scrollToLeft(restingOffset(index, step, travel));
  };

  return (
    <div>
      {/* Swipe hint, only where the row scrolls. */}
      <p
        aria-hidden="true"
        className="mb-2 flex items-center justify-end gap-2 font-heading text-sm font-semibold uppercase tracking-widest text-ink/60 lg:hidden"
      >
        Swipe
        <Doodle name="arrow-13" className="w-8 text-brand-amber" />
      </p>

      <ul
        ref={scrollerRef}
        aria-label="Product categories"
        className={cn(
          // Bleed to the screen edges and keep the scrollbar hidden: the brush
          // strokes below do the navigating at every width.
          "-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 py-4 scrollbar-none sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8",
          // The padding is the container's own gutter, so the first card starts
          // on the heading's left edge. scroll-px keeps the snap edges there too,
          // otherwise the browser would pull the first card to the screen edge.
          "scroll-px-4 sm:scroll-px-6 lg:scroll-px-8",
          // From lg several cards show at once, so a hard snap would fight the
          // scroll instead of settling on the nearest card.
          "lg:snap-proximity",
          // Wide screens: a plain 5-column grid, no scrolling.
          "wide:mx-0 wide:grid wide:grid-cols-5 wide:gap-6 wide:overflow-visible wide:px-0 wide:py-0",
        )}
      >
        {items.map((child, index) => (
          <li
            key={labels[index] ?? index}
            className={cn(
              // One card plus a peek of the next. The first card snaps to the
              // left edge, the last one to the right edge, so the row lines up
              // with the heading on both ends. From lg a few fit at once, so the
              // card stops growing at a comfortable size.
              "flex w-[80%] shrink-0 snap-start last:snap-end sm:w-[62%] md:w-[56%] lg:w-[34%] lg:max-w-[22rem] wide:w-auto wide:max-w-none",
              // Cards sit slightly crooked, like prints pinned to a wall.
              "odd:-rotate-1 even:rotate-1 wide:rotate-0 wide:odd:rotate-0 wide:even:rotate-0",
            )}
          >
            {child}
          </li>
        ))}
      </ul>

      {/* One brush stroke per place the row can rest; the current one is
          longer and amber. Cards that share the end of the row share a
          stroke, so the count drops on screens where several fit at once. */}
      <div
        role="group"
        aria-label="Choose a category"
        className="mt-2 flex items-center justify-center gap-1 wide:hidden"
      >
        {labels.slice(0, stopCount).map((label, index) => (
          <button
            key={label}
            type="button"
            onClick={() => goTo(index)}
            aria-label={`Show ${label}`}
            aria-current={index === active}
            className="cursor-pointer p-1.5"
          >
            <Doodle
              name="dash-4"
              className={cn(
                "block transition-all duration-300",
                index === active ? "w-12 text-brand-amber" : "w-7 text-ink/25",
              )}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
