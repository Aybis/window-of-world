import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowLeft, Globe } from 'lucide-react';
import { locales, type LocaleConfig } from '@/app/i18n/config';
import { useAtlas } from '@/app/plants/state/useAtlas';
import {
  Logo, IconExplore, IconSeeds, IconAnatomy, IconLessons, IconLibrary, IconNotes,
  IconSearch, IconMenu, IconClose, IconChevronDown,
} from './icons';

type SectionId = 'explore' | 'seeds' | 'anatomy' | 'lessons' | 'library' | 'notes';

const NAV: Array<{ id: SectionId; label: string; Icon: typeof IconExplore }> = [
  { id: 'explore', label: 'Explore', Icon: IconExplore },
  { id: 'seeds', label: 'Seeds', Icon: IconSeeds },
  { id: 'anatomy', label: 'Anatomy', Icon: IconAnatomy },
  { id: 'lessons', label: 'Lessons', Icon: IconLessons },
  { id: 'library', label: 'Library', Icon: IconLibrary },
  { id: 'notes', label: 'Notes', Icon: IconNotes },
];

/**
 * Maps the header's sections onto what the application can actually do, so no
 * navigation item is decorative. Anything that scrolls uses the anchor ids set
 * on the shell in App.tsx.
 */
function useNavigate() {
  const setLessonOpen = useAtlas((s) => s.setLessonOpen);
  const setQuizOpen = useAtlas((s) => s.setQuizOpen);
  const setLibraryOpen = useAtlas((s) => s.setLibraryOpen);
  const setMenuOpen = useAtlas((s) => s.setMenuOpen);

  return (id: SectionId) => {
    setMenuOpen(false);
    switch (id) {
      case 'lessons':
        setLessonOpen(true);
        break;
      case 'notes':
        setQuizOpen(true);
        break;
      case 'library':
        setLibraryOpen(true);
        break;
      case 'seeds':
        setLibraryOpen(true);
        document.getElementById('seed-library')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        break;
      case 'anatomy':
        document.getElementById('educational-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        break;
      case 'explore':
        window.scrollTo({ top: 0, behavior: 'smooth' });
        break;
    }
  };
}

export function Header({ locale, active = 'explore' as SectionId }: { locale: LocaleConfig; active?: SectionId }) {
  const isSearchOpen = useAtlas((s) => s.isSearchOpen);
  const setSearchOpen = useAtlas((s) => s.setSearchOpen);
  const isMenuOpen = useAtlas((s) => s.isMenuOpen);
  const setMenuOpen = useAtlas((s) => s.setMenuOpen);
  const setLibraryOpen = useAtlas((s) => s.setLibraryOpen);
  const navigate = useNavigate();
  const menuRef = useRef<HTMLDivElement>(null);

  // Close the mobile drawer on Escape, and return focus where it came from.
  useEffect(() => {
    if (!isMenuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    menuRef.current?.querySelector<HTMLElement>('button')?.focus();
    return () => window.removeEventListener('keydown', onKey);
  }, [isMenuOpen, setMenuOpen]);

  return (
    <header className="relative z-40 shrink-0">
      <div className="flex items-center gap-2 px-3 py-2.5 sm:gap-2.5 sm:px-4 lg:h-[var(--header-h)] lg:py-0">
        {/* ---- Brand + Subject Switcher ---- */}
        <div className="flex min-w-0 shrink-0 items-center gap-1.5 sm:gap-2">
          <Link
            href={`/${locale.code}`}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[var(--r-pill)] border border-line bg-paper-raised px-2.5 text-[12px] font-semibold text-ink shadow-[var(--shadow-sm)] transition-colors hover:border-line-strong hover:bg-paper-sunk"
            title="Bookshelf"
          >
            <ArrowLeft size={13} aria-hidden="true" />
            <span className="hidden xl:inline">{locale.code === 'id' ? 'Rak Buku' : 'Bookshelf'}</span>
          </Link>

          <a
            href="#viewer"
            className="flex min-w-0 shrink-0 items-center gap-1.5 rounded-lg"
            onClick={(e) => { e.preventDefault(); navigate('explore'); }}
          >
            <Logo size={26} className="shrink-0 sm:h-[28px] sm:w-[28px]" />
            <span className="display truncate text-[16px] text-seed-green sm:text-[18px]">
              Seeds &amp; Crops
            </span>
          </a>

          <div
            role="group"
            aria-label="Lesson subject"
            className="hidden items-center gap-0.5 rounded-[var(--r-pill)] border border-line bg-paper-raised p-0.5 shadow-[var(--shadow-sm)] md:inline-flex"
          >
            <Link
              href={`/${locale.code}/anatomy`}
              className="rounded-[var(--r-pill)] px-2 py-1 text-[11.5px] font-medium text-muted transition-colors hover:bg-paper-sunk hover:text-ink"
            >
              Human
            </Link>
            <span
              aria-current="page"
              className="rounded-[var(--r-pill)] bg-seed-green px-2 py-1 text-[11.5px] font-medium text-[#f6f2e8]"
            >
              Seeds
            </span>
            <Link
              href={`/${locale.code}/plants`}
              className="rounded-[var(--r-pill)] px-2 py-1 text-[11.5px] font-medium text-muted transition-colors hover:bg-paper-sunk hover:text-ink"
            >
              Plants
            </Link>
          </div>
        </div>

        {/* ---- Desktop navigation ---- */}
        <nav aria-label="Sections" className="mx-auto hidden min-w-0 lg:block">
          <ul className="flex items-center gap-0.5">
            {NAV.map(({ id, label, Icon }) => {
              const isActive = id === active;
              return (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => navigate(id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={[
                      'group flex items-center gap-1.5 rounded-[var(--r-pill)] px-2.5 py-1.5 text-[12.5px] font-medium transition-all duration-200 xl:px-3',
                      isActive
                        ? 'border border-line bg-paper-raised text-seed-green shadow-[var(--shadow-sm)]'
                        : 'border border-transparent text-ink/72 hover:bg-paper-soft hover:text-seed-green',
                    ].join(' ')}
                  >
                    <Icon
                      size={15}
                      className={isActive ? 'text-seed-green-mid' : 'text-muted transition-colors group-hover:text-seed-green-mid'}
                    />
                    {label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* ---- Search + language + account ---- */}
        <div className="ml-auto flex shrink-0 items-center gap-1.5 lg:ml-0 lg:gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-expanded={isSearchOpen}
            aria-haspopup="dialog"
            className="flex h-9 items-center gap-2 rounded-[var(--r-pill)] border border-line bg-paper-raised px-2.5 text-muted-soft shadow-[var(--shadow-sm)] transition-colors hover:border-line-strong hover:text-muted xl:w-[178px] xl:px-3"
          >
            <IconSearch size={15} className="shrink-0 text-muted" />
            <span className="hidden truncate text-[12.5px] xl:inline">Search seeds…</span>
            <span className="sr-only xl:hidden">Search</span>
          </button>

          <div
            title="Language"
            className="relative hidden h-10 items-center gap-1.5 rounded-[var(--r-pill)] border border-line bg-paper-raised px-3 text-[12.5px] font-medium text-ink shadow-[var(--shadow-sm)] transition-colors hover:border-line-strong sm:flex"
          >
            <Globe size={14} className="shrink-0 text-seed-green-mid" aria-hidden="true" />
            <span>{locale.nativeName}</span>
            <IconChevronDown size={13} className="text-muted" aria-hidden="true" />
            <select
              aria-label="Choose language"
              value={locale.code}
              onChange={(event) => {
                window.location.pathname = `/${event.target.value}/seeds`;
              }}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            >
              {locales.map((entry) => (
                <option key={entry.code} value={entry.code} lang={entry.code}>
                  {entry.nativeName}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setLibraryOpen(true)}
            className="hidden items-center gap-1 rounded-[var(--r-pill)] p-0.5 pr-1.5 transition-colors hover:bg-paper-soft sm:flex"
            aria-label="Open seed library"
            title="Open seed library"
          >
            <span
              aria-hidden="true"
              className="grid h-9 w-9 place-items-center overflow-hidden rounded-full border border-line-strong bg-seed-green-wash"
            >
              <IconSeeds size={18} className="text-seed-green" />
            </span>
            <IconChevronDown size={14} className="text-muted" />
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen(!isMenuOpen)}
            aria-expanded={isMenuOpen}
            aria-controls="header-menu"
            className="grid h-10 w-10 place-items-center rounded-[var(--r-md)] border border-line bg-paper-raised text-ink shadow-[var(--shadow-sm)] lg:hidden"
          >
            {isMenuOpen ? <IconClose size={18} /> : <IconMenu size={18} />}
            <span className="sr-only">{isMenuOpen ? 'Close menu' : 'Open menu'}</span>
          </button>
        </div>
      </div>

      {/* ---- Mobile drawer ---- */}
      {/* A real drawer rather than a squeezed row of desktop items. */}
      <div
        id="header-menu"
        ref={menuRef}
        hidden={!isMenuOpen}
        className="mx-3 mb-2 overflow-hidden rounded-[var(--r-lg)] border border-line bg-paper-soft shadow-[var(--shadow-raised)] lg:hidden"
      >
        <div className="flex items-center justify-between border-b border-line-hair px-4 py-2.5">
          <p className="eyebrow">Sections</p>
          <div className="flex items-center gap-1 rounded-[var(--r-pill)] border border-line bg-paper-raised p-0.5">
            <Link
              href={`/${locale.code}`}
              className="rounded-[var(--r-pill)] px-2 py-0.5 text-[11px] font-medium text-muted"
            >
              All
            </Link>
            <Link
              href={`/${locale.code}/anatomy`}
              className="rounded-[var(--r-pill)] px-2 py-0.5 text-[11px] font-medium text-muted"
            >
              Human
            </Link>
            <span className="rounded-[var(--r-pill)] bg-seed-green px-2 py-0.5 text-[11px] font-medium text-[#f6f2e8]">
              Seeds
            </span>
            <Link
              href={`/${locale.code}/plants`}
              className="rounded-[var(--r-pill)] px-2 py-0.5 text-[11px] font-medium text-muted"
            >
              Plants
            </Link>
          </div>
        </div>
        <ul className="p-1.5">
          {NAV.map(({ id, label, Icon }) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => navigate(id)}
                aria-current={id === active ? 'page' : undefined}
                className={[
                  'flex w-full items-center gap-3 rounded-[var(--r-md)] px-3 py-2.5 text-left text-[14px] transition-colors',
                  id === active ? 'bg-seed-green-wash text-seed-green' : 'text-ink hover:bg-paper-sunk',
                ].join(' ')}
              >
                <Icon size={17} className={id === active ? 'text-seed-green-mid' : 'text-muted'} />
                {label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="mx-3 h-px bg-line-hair sm:mx-4 lg:mx-4" />
    </header>
  );
}
