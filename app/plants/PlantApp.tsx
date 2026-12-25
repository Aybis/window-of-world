"use client";

import { useEffect, useMemo, useState } from 'react';
import { LessonDock } from '@/app/learn/LessonDock';
import { localizeSpecimenName } from '@/app/i18n/worlds';
import type { LocaleConfig } from '@/app/i18n/config';
import { SEEDS, SEED_BY_ID } from '@/app/plants/data';
import { localizeSeed, SEEDS_UI_ID } from '@/app/plants/data/seeds-id';
import type { SeedId } from '@/app/plants/data/types';
import { getWorldUi } from '@/app/i18n/worlds';
import { chapterCssVars } from '@/app/lib/storybookTheme';
import { BookPageNav } from '@/app/components/BookPageNav';
import { BookPageStrip, type BookPageStripItem } from '@/app/components/BookPageStrip';
import { useAtlas, useSeed } from '@/app/plants/state/useAtlas';
import { Header } from '@/app/plants/components/Header';
import { SeedViewer } from '@/app/plants/components/SeedViewer';
import { ErrorBoundary } from '@/app/plants/components/ErrorBoundary';
import { InformationPanel } from '@/app/plants/components/InformationPanel';
import { EducationalGrid } from '@/app/plants/components/EducationalGrid';
import { Search } from '@/app/plants/components/Search';
import { Lesson } from '@/app/plants/components/Lesson';
import { Quiz } from '@/app/plants/components/Quiz';
import { CardDetail } from '@/app/plants/components/CardDetail';

/**
 * Application shell.
 *
 * The layout is a stacking flex column at every size. Desktop places library,
 * viewer and panel in a row; below that the row unwinds into the reading order
 * the content actually has — specimen, then information, then the seed-science
 * cards. Nothing is ever laid out wider than its container, so horizontal scroll
 * is structurally impossible rather than clipped away.
 */
export default function PlantApp({
  locale,
  initialSeedId,
}: {
  locale: LocaleConfig;
  initialSeedId?: string;
}) {
  const rawSeed = useSeed();
  const seed = useMemo(() => localizeSeed(rawSeed, locale.code), [rawSeed, locale.code]);
  const isId = locale.code === 'id';
  const setSearchOpen = useAtlas((s) => s.setSearchOpen);
  const selectSeed = useAtlas((s) => s.selectSeed);
  const bookUi = getWorldUi(locale.code);
  const [stripQuery, setStripQuery] = useState('');
  const [turnDir, setTurnDir] = useState<'next' | 'prev'>('next');
  const currentIndex = Math.max(0, SEEDS.findIndex((item) => item.id === seed.id));
  const prevSeed = currentIndex > 0 ? SEEDS[currentIndex - 1] : undefined;
  const nextSeed = currentIndex < SEEDS.length - 1 ? SEEDS[currentIndex + 1] : undefined;

  const goToSeed = (id: SeedId, explicitDir?: 'next' | 'prev') => {
    const nextIdx = SEEDS.findIndex((item) => item.id === id);
    setTurnDir(explicitDir ?? (nextIdx >= 0 && nextIdx < currentIndex ? 'prev' : 'next'));
    selectSeed(id);
  };

  const stripItems = useMemo<BookPageStripItem[]>(() => {
    const q = stripQuery.trim().toLowerCase();
    return SEEDS.filter((item) => {
      if (!q) return true;
      return `${item.commonName} ${item.scientificName} ${item.family}`.toLowerCase().includes(q);
    }).map((item) => ({
      id: item.id,
      label: localizeSpecimenName(item.id, item.commonName, locale.code),
      sublabel: item.scientificName,
      imageUrl: item.hero,
      accent: '#1f5b34',
    }));
  }, [stripQuery, locale.code]);

  useEffect(() => {
    if (initialSeedId && initialSeedId in SEED_BY_ID) {
      useAtlas.getState().selectSeed(initialSeedId as SeedId);
    }
  }, [initialSeedId]);

  // ⌘K / Ctrl-K opens search; / does too, unless the user is already typing.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target?.matches('input, textarea, [contenteditable="true"]');
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(true);
      } else if (event.key === '/' && !typing) {
        event.preventDefault();
        setSearchOpen(true);
      } else if (event.key === 'ArrowLeft' && !typing && prevSeed) {
        goToSeed(prevSeed.id, 'prev');
      } else if (event.key === 'ArrowRight' && !typing && nextSeed) {
        goToSeed(nextSeed.id, 'next');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // Keep the document title in step with what is being studied.
  useEffect(() => {
    document.title = `${seed.commonName} · Window of the World`;
  }, [seed.commonName]);

  return (
    <div
      className="plant-atlas-root storybook-chapter-shell flex min-h-dvh w-full flex-col overflow-x-hidden"
      style={chapterCssVars('seeds')}
    >
      <a
        href="#viewer"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[80] focus:rounded-[var(--r-md)] focus:bg-seed-green focus:px-4 focus:py-2.5 focus:text-[13px] focus:text-[#f6f2e8]"
      >
        Skip to the 3D viewer
      </a>

      <Header locale={locale} seedId={seed.id} />

      <main className="flex w-full flex-1 flex-col gap-[var(--gutter)] px-3 pt-3 pb-4 sm:px-4 sm:pt-4 sm:pb-6">
        {/* ---- Study row ----
          * xl and up: library | viewer | panel, matching the reference.
          * Below xl: the viewer takes the full width and the panel drops under
          * it — a 3D specimen needs height more than a sidebar needs presence. */}
        <div
          className="book-workspace-frame book-workspace-seeds"
          style={{ '--book-cover': '#1f5b34' } as React.CSSProperties}
        >
          <BookPageStrip
            items={stripItems}
            activeId={seed.id}
            onSelect={(id) => goToSeed(id as SeedId)}
            title={bookUi.allPagesInChapter}
            totalCount={SEEDS.length}
            pageLabel={bookUi.pageLabel}
            searchQuery={stripQuery}
            onSearchChange={setStripQuery}
            searchPlaceholder={locale.code === 'id' ? 'Cari biji & sayuran…' : 'Find a seed or vegetable…'}
          />

          <div className="book-spread-2col book-spread-seeds">
            <div className="book-left-page p-0 flex-1 min-h-0">
              <ErrorBoundary>
                <SeedViewer seed={seed} />
              </ErrorBoundary>
            </div>
            <div className="book-right-page p-0 min-h-0" key={seed.id} data-turn={turnDir}>
              <InformationPanel
                seed={seed}
                localeCode={locale.code}
                pageNumber={currentIndex + 1}
                totalPages={SEEDS.length}
              />
            </div>
          </div>

          <BookPageNav
            currentIndex={currentIndex}
            total={SEEDS.length}
            prevName={prevSeed ? localizeSpecimenName(prevSeed.id, prevSeed.commonName, locale.code) : undefined}
            nextName={nextSeed ? localizeSpecimenName(nextSeed.id, nextSeed.commonName, locale.code) : undefined}
            pageLabel={bookUi.pageLabel}
            ofLabel={bookUi.pageOf}
            prevLabel={bookUi.prevPage}
            nextLabel={bookUi.nextPage}
            onPrev={() => prevSeed && goToSeed(prevSeed.id, 'prev')}
            onNext={() => nextSeed && goToSeed(nextSeed.id, 'next')}
          />
        </div>

        {/* ---- Seed science ---- */}
        <section aria-labelledby="seed-science-heading" className="min-w-0">
          <h2 id="seed-science-heading" className="sr-only">
            {seed.commonName} {isId ? 'sains biji' : 'seed science'}
          </h2>
          <EducationalGrid seed={seed} localeCode={locale.code} />
        </section>

        <footer className="mt-2 flex flex-col gap-1 border-t border-line-hair pt-4 text-[11.5px] text-muted-soft sm:flex-row sm:items-center sm:justify-between">
          <p>
            <span className="binomial text-muted">Window of the World</span> —{' '}
            {isId ? SEEDS_UI_ID.footerLead : 'an interactive crop-science & plant atlas.'}
          </p>
          <p>
            {isId
              ? SEEDS_UI_ID.footerMeta(seed.views.length, seed.commonName)
              : `Eight staple crops · 24 specimen models · ${seed.views.length} states of ${seed.commonName.toLowerCase()}`}
          </p>
        </footer>
      </main>

      <LessonDock realm="seeds" slug={seed.id} name={localizeSpecimenName(seed.id, seed.commonName, locale.code)} locale={locale.code} />
      <Search />
      <CardDetail seed={seed} />
      <Lesson seed={seed} />
      <Quiz seed={seed} />
    </div>
  );
}
