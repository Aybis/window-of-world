"use client";

import { useEffect, useRef } from "react";
import { Bookmark, ChevronLeft, ChevronRight, Search, X } from "lucide-react";

export type BookPageStripItem = {
  id: string;
  label: string;
  sublabel?: string;
  imageUrl?: string;
  emoji?: string;
  accent?: string;
  saved?: boolean;
  darkImage?: boolean;
};

type Props = {
  items: BookPageStripItem[];
  activeId: string;
  onSelect: (id: string) => void;
  onPrefetch?: (id: string) => void;
  title?: string;
  totalCount?: number;
  pageLabel?: string;
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  filterValue?: string;
  onFilterChange?: (value: string) => void;
  filterOptions?: Array<{ value: string; label: string }>;
  savedOnly?: boolean;
  onToggleSavedOnly?: () => void;
  savedLabel?: string;
  extraControls?: React.ReactNode;
};

/**
 * Unified top content strip for every book category.
 * Lets readers jump straight to any specific page or flip one page at a time.
 */
export function BookPageStrip({
  items,
  activeId,
  onSelect,
  onPrefetch,
  title,
  totalCount,
  pageLabel = "p.",
  searchQuery,
  onSearchChange,
  searchPlaceholder,
  filterValue,
  onFilterChange,
  filterOptions,
  savedOnly,
  onToggleSavedOnly,
  savedLabel,
  extraControls,
}: Props) {
  const railRef = useRef<HTMLDivElement>(null);

  // Smoothly scroll the active page tab into view inside the horizontal rail
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const activeEl = rail.querySelector<HTMLElement>('[aria-current="page"]');
    if (!activeEl) return;
    const targetLeft = activeEl.offsetLeft - rail.clientWidth / 2 + activeEl.clientWidth / 2;
    rail.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
  }, [activeId]);

  const scrollRail = (direction: -1 | 1) => {
    const rail = railRef.current;
    if (!rail) return;
    rail.scrollBy({ left: direction * Math.max(260, rail.clientWidth * 0.65), behavior: "smooth" });
  };

  const hasToolbar =
    Boolean(title) ||
    Boolean(onSearchChange) ||
    Boolean(filterOptions && filterOptions.length > 1) ||
    Boolean(onToggleSavedOnly) ||
    Boolean(extraControls);

  return (
    <section className="book-page-strip" aria-label={title ?? "Book pages"}>
      {hasToolbar && (
        <div className="book-strip-bar">
          <div className="book-strip-heading">
            {title && <strong>{title}</strong>}
            <span className="book-strip-count">
              {items.length}
              {totalCount && totalCount !== items.length ? ` / ${totalCount}` : ""}
            </span>
          </div>

          <div className="book-strip-controls">
            {filterOptions && filterOptions.length > 1 && onFilterChange && (
              <select
                className="book-strip-select"
                aria-label={title ?? "Filter chapters"}
                value={filterValue ?? "ALL"}
                onChange={(e) => onFilterChange(e.target.value)}
              >
                {filterOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            )}

            {onSearchChange && (
              <label className="book-strip-search">
                <Search size={14} aria-hidden />
                <input
                  value={searchQuery ?? ""}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={searchPlaceholder ?? "Find a page…"}
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="book-strip-clear"
                    onClick={() => onSearchChange("")}
                    aria-label="Clear search"
                  >
                    <X size={12} />
                  </button>
                )}
              </label>
            )}

            {onToggleSavedOnly && (
              <button
                type="button"
                className={`book-strip-saved ${savedOnly ? "active" : ""}`}
                onClick={onToggleSavedOnly}
                aria-pressed={savedOnly}
                title={savedLabel ?? "Bookmarks"}
              >
                <Bookmark size={14} fill={savedOnly ? "currentColor" : "none"} aria-hidden />
                <span>{savedLabel ?? "Saved"}</span>
              </button>
            )}

            {extraControls}
          </div>
        </div>
      )}

      <div className="book-strip-rail-wrap">
        <button
          type="button"
          className="book-strip-arrow"
          onClick={() => scrollRail(-1)}
          aria-label="Scroll pages left"
        >
          <ChevronLeft size={16} aria-hidden />
        </button>

        <div className="book-strip-rail" ref={railRef} role="list">
          {items.map((item, index) => {
            const isActive = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                role="listitem"
                aria-current={isActive ? "page" : undefined}
                className={`book-strip-tab ${isActive ? "active" : ""}`}
                style={{ "--tab-accent": item.accent ?? "#245044" } as React.CSSProperties}
                onClick={() => onSelect(item.id)}
                onPointerEnter={() => onPrefetch?.(item.id)}
                onFocus={() => onPrefetch?.(item.id)}
              >
                <span className={`book-strip-thumb ${item.darkImage ? "dark" : ""}`} aria-hidden>
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt=""
                      width={36}
                      height={36}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <span className="book-strip-emoji">{item.emoji ?? "📖"}</span>
                  )}
                </span>
                <span className="book-strip-meta">
                  <small>
                    {pageLabel} {index + 1}
                    {item.saved ? " ♥" : ""}
                  </small>
                  <b>{item.label}</b>
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="book-strip-arrow"
          onClick={() => scrollRail(1)}
          aria-label="Scroll pages right"
        >
          <ChevronRight size={16} aria-hidden />
        </button>
      </div>
    </section>
  );
}
