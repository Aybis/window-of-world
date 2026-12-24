import { useEffect, useRef } from 'react';
import type { FactIcon, Seed } from '@/app/plants/data/types';
import { useAtlas } from '@/app/plants/state/useAtlas';
import { gsap, dur, EASE, prefersReducedMotion } from '@/app/plants/lib/motion';
import { ReadAloudButton } from '@/app/components/ReadAloudButton';
import { getWorldUi } from '@/app/i18n/worlds';
import { SEEDS_UI_ID } from '@/app/plants/data/seeds-id';
import {
  IconMore, IconArrowRight, IconCube, IconHelp,
  IconFactType, IconFactStorage, IconFactGermination, IconFactImportance,
  IconFactFamily, IconFactSize,
} from './icons';

const FACT_ICONS: Record<FactIcon, typeof IconFactType> = {
  type: IconFactType,
  storage: IconFactStorage,
  germination: IconFactGermination,
  importance: IconFactImportance,
  family: IconFactFamily,
  size: IconFactSize,
};

function KeyFacts({ seed, isId }: { seed: Seed; isId: boolean }) {
  // The measured seed length is appended to the crop's own curated facts, so
  // the panel always reports real dimensions alongside the teaching points.
  const facts = [
    ...seed.facts,
    { icon: 'size' as FactIcon, label: isId ? SEEDS_UI_ID.seedLength : 'Seed length', value: `≈ ${seed.lengthMm} mm` },
  ];

  return (
    <section aria-labelledby="key-facts-heading">
      <h3 id="key-facts-heading" className="eyebrow mb-2">
        {isId ? SEEDS_UI_ID.keyFacts : 'Key Facts'}
      </h3>
      <dl className="space-y-[7px]">
        {facts.map((fact) => {
          const Icon = FACT_ICONS[fact.icon];
          return (
            <div key={fact.label} className="flex items-center gap-2.5">
              <Icon size={15} className="shrink-0 text-seed-green-mid/85" />
              <dt className="min-w-0 flex-1 truncate text-[12.5px] text-ink/72">{fact.label}</dt>
              <dd className="shrink-0 text-right text-[12.5px] font-medium text-ink-strong">
                {fact.value}
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}

/**
 * The right-hand information panel.
 *
 * Every string here belongs to the selected seed. On a seed change the whole
 * block cross-fades and lifts rather than swapping instantly, so the panel reads
 * as part of the same continuous transition as the specimen on stage.
 */
export function InformationPanel({
  seed,
  localeCode = 'en',
  pageNumber,
  totalPages,
}: {
  seed: Seed;
  localeCode?: string;
  pageNumber?: number;
  totalPages?: number;
}) {
  const setLessonOpen = useAtlas((s) => s.setLessonOpen);
  const setQuizOpen = useAtlas((s) => s.setQuizOpen);
  const setLibraryOpen = useAtlas((s) => s.setLibraryOpen);
  const ref = useRef<HTMLDivElement>(null);
  const arrowRef = useRef<SVGSVGElement>(null);
  const bookUi = getWorldUi(localeCode);
  const isId = localeCode === 'id';

  useEffect(() => {
    const element = ref.current;
    if (!element || prefersReducedMotion()) return;
    gsap.fromTo(
      element.querySelectorAll('[data-stagger]'),
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: dur(0.5), ease: EASE.out, stagger: 0.045 },
    );
  }, [seed.id]);

  return (
    <aside
      ref={ref}
      aria-label={`${seed.commonName} information`}
      className="panel flex w-full shrink-0 flex-col overflow-hidden lg:w-[var(--panel-w)]"
    >
      <div className="flex items-center justify-between px-4 pt-3.5 pb-1">
        <p className="eyebrow" data-stagger>{seed.commonName}</p>
        <div className="flex items-center gap-2">
          {pageNumber && totalPages && (
            <span className="book-page-tag">
              {bookUi.pageLabel} {pageNumber}/{totalPages}
            </span>
          )}
          <button
            type="button"
            onClick={() => setLibraryOpen(true)}
            className="-mr-1 rounded-[var(--r-sm)] p-1 text-muted-soft transition-colors hover:bg-paper-sunk hover:text-ink"
          >
            <IconMore size={16} />
            <span className="sr-only">Browse other seeds</span>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-4 scroll-thin">
        {/* ---- Title ---- */}
        <div className="pt-1" data-stagger>
          <h2 className="display text-[clamp(30px,4.2vw,42px)]">{seed.commonName}</h2>
          <p className="binomial mt-0.5 text-[clamp(15px,2vw,19px)] text-muted">
            {seed.scientificName}
          </p>
        </div>

        <div className="mt-2" data-stagger>
          <ReadAloudButton
            text={`${seed.commonName}. ${seed.description.join(' ')}`}
            localeCode={localeCode}
            labelRead={bookUi.readAloud}
            labelStop={bookUi.stopReading}
          />
        </div>

        {/* ---- Description ---- */}
        <div className="mt-3 space-y-2.5" data-stagger>
          {seed.description.map((paragraph) => (
            <p key={paragraph.slice(0, 24)} className="text-[13px] leading-relaxed text-ink/80">
              {paragraph}
            </p>
          ))}
        </div>

        <div className="my-4 h-px bg-line-hair" data-stagger />

        <div data-stagger><KeyFacts seed={seed} isId={isId} /></div>

        {/* ---- Calls to action ---- */}
        <div className="mt-4 space-y-2" data-stagger>
          <button
            type="button"
            onClick={() => setLessonOpen(true)}
            onPointerEnter={() => gsap.to(arrowRef.current, { x: 3, duration: dur(0.24), ease: EASE.out })}
            onPointerLeave={() => gsap.to(arrowRef.current, { x: 0, duration: dur(0.3), ease: EASE.out })}
            className="flex w-full items-center justify-between rounded-[var(--r-md)] bg-seed-green px-4 py-3 text-[13.5px] font-medium text-[#f6f2e8] transition-colors duration-200 hover:bg-seed-green-dark active:scale-[0.995]"
          >
            {isId ? SEEDS_UI_ID.viewLesson : 'View Lesson'}
            <IconArrowRight ref={arrowRef} size={16} />
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => document.getElementById('viewer')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
              className="flex items-center justify-center gap-2 rounded-[var(--r-md)] border border-line bg-paper-raised px-3 py-2.5 text-[12.5px] text-ink transition-colors duration-200 hover:border-line-strong hover:bg-paper-sunk"
            >
              <IconCube size={15} className="text-seed-green-mid" />
              {isId ? SEEDS_UI_ID.models : 'Models'}
            </button>
            <button
              type="button"
              onClick={() => setQuizOpen(true)}
              className="flex items-center justify-center gap-2 rounded-[var(--r-md)] border border-line bg-paper-raised px-3 py-2.5 text-[12.5px] text-ink transition-colors duration-200 hover:border-line-strong hover:bg-paper-sunk"
            >
              <IconHelp size={15} className="text-seed-green-mid" />
              {isId ? SEEDS_UI_ID.quiz : 'Quiz'}
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
