import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import type { LocaleConfig } from '@/app/i18n/config';
import { Logo } from './icons';

/**
 * Clean minimal book header matching every other category book:
 * Back to Bookshelf + Book Title on the left, EN | ID toggle on the right.
 */
export function Header({ locale, seedId }: { locale: LocaleConfig; seedId?: string }) {
  const isId = locale.code === 'id';
  const query = seedId ? `?seed=${seedId}` : '';

  return (
    <header className="relative z-40 shrink-0">
      <div className="flex items-center justify-between gap-3 px-3 py-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link
            href={`/${locale.code}?open=1`}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[var(--r-pill)] border border-line bg-paper-raised px-3 text-[12.5px] font-semibold text-ink shadow-[var(--shadow-sm)] transition-colors hover:border-line-strong hover:bg-paper-sunk"
            title={isId ? 'Rak Buku' : 'Bookshelf'}
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>{isId ? 'Rak Buku' : 'Bookshelf'}</span>
          </Link>

          <span className="flex min-w-0 items-center gap-2">
            <Logo size={26} className="shrink-0" />
            <span className="display truncate text-[18px] text-seed-green sm:text-[21px]">
              {isId ? 'Biji & Sayuran' : 'Seeds & Vegetables'}
            </span>
          </span>
        </div>

        <div className="lang-toggle" role="group" aria-label={isId ? 'Bahasa' : 'Language'}>
          <Link href={`/en/seeds${query}`} className={!isId ? 'active' : ''}>
            EN
          </Link>
          <Link href={`/id/seeds${query}`} className={isId ? 'active' : ''}>
            ID
          </Link>
        </div>
      </div>
    </header>
  );
}
