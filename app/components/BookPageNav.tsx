"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

type Props = {
  currentIndex: number;
  total: number;
  prevName?: string;
  nextName?: string;
  pageLabel: string;
  ofLabel: string;
  prevLabel: string;
  nextLabel: string;
  onPrev: () => void;
  onNext: () => void;
};

/**
 * Tactile bottom page-turn bar for digital book spreads.
 */
export function BookPageNav({
  currentIndex,
  total,
  prevName,
  nextName,
  pageLabel,
  ofLabel,
  prevLabel,
  nextLabel,
  onPrev,
  onNext,
}: Props) {
  if (total <= 1) return null;

  return (
    <nav className="book-page-nav" aria-label="Page navigation">
      <button
        type="button"
        className="book-turn-btn"
        onClick={onPrev}
        disabled={currentIndex <= 0}
        aria-label={prevName ? `${prevLabel}: ${prevName}` : prevLabel}
      >
        <ChevronLeft size={17} aria-hidden />
        <span>
          <small>{prevLabel}</small>
          {prevName && <b>{prevName}</b>}
        </span>
      </button>

      <div className="book-page-counter" aria-live="polite">
        <span className="book-page-pill">
          {pageLabel} <strong>{currentIndex + 1}</strong> {ofLabel} {total}
        </span>
      </div>

      <button
        type="button"
        className="book-turn-btn book-turn-next"
        onClick={onNext}
        disabled={currentIndex >= total - 1}
        aria-label={nextName ? `${nextLabel}: ${nextName}` : nextLabel}
      >
        <span>
          <small>{nextLabel}</small>
          {nextName && <b>{nextName}</b>}
        </span>
        <ChevronRight size={17} aria-hidden />
      </button>
    </nav>
  );
}
