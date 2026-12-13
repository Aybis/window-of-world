"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  Compass,
  Database,
  Feather,
  Fish,
  Globe,
  Heart,
  Moon,
  Orbit,
  PawPrint,
  Search,
  Sparkles,
  Sprout,
  Stars,
  Waves,
  Wheat,
} from "lucide-react";
import type { RealmOverview } from "@/db/queries";
import { locales, type LocaleConfig } from "../i18n/config";

const REALM_ICONS: Record<string, typeof Heart> = {
  Heart,
  Wheat,
  Sprout,
  Orbit,
  Sparkles,
  Feather,
  PawPrint,
  Fish,
  Waves,
  Moon,
  Stars,
};

const GROUPS = ["All Worlds", "Human & Botany", "Cosmos", "Land & Wildlife", "Ocean", "Nocturnal"] as const;

export function WorldHub({
  locale,
  realms,
  dbSource,
}: {
  locale: LocaleConfig;
  realms: RealmOverview[];
  dbSource: "postgres" | "fallback";
}) {
  const [group, setGroup] = useState<string>("All Worlds");
  const [query, setQuery] = useState("");

  const totalSpecimens = useMemo(
    () => realms.reduce((sum, realm) => sum + realm.specimenCount, 0),
    [realms],
  );

  const filteredRealms = useMemo(() => {
    const q = query.trim().toLowerCase();
    return realms.filter((realm) => {
      if (group !== "All Worlds" && realm.groupName !== group) return false;
      if (!q) return true;
      const hay = [
        realm.title,
        realm.subtitle,
        realm.description,
        realm.groupName,
        ...realm.specimenPreviews.map((s) => `${s.name} ${s.scientificName}`),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [realms, group, query]);

  return (
    <main className="hub-shell">
      <header className="hub-topbar">
        <div className="hub-brand">
          <strong>
            Window of the World<sup>✦</sup>
          </strong>
          <em>Interactive 3D Natural Science &amp; Cosmos Atlas</em>
        </div>

        <label className="hub-search">
          <Search size={16} aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search worlds or specimens (Heart, Cotton, Saturn, Whale, Owl…)"
          />
        </label>

        <div className="hub-header-right">
          <span className="hub-db-badge" title={dbSource === "postgres" ? "Connected to local PostgreSQL (Supabase-ready)" : "Using local fallback catalog"}>
            <Database size={13} aria-hidden />
            <span>{dbSource === "postgres" ? "PostgreSQL Connected" : "Local Catalog"}</span>
          </span>

          <div className="language-switcher" title="Language">
            <Globe size={16} aria-hidden />
            <span className="language-current">{locale.nativeName}</span>
            <ChevronDown size={14} aria-hidden />
            <select
              aria-label="Choose language"
              value={locale.code}
              onChange={(e) => {
                window.location.pathname = `/${e.target.value}`;
              }}
            >
              {locales.map((entry) => (
                <option key={entry.code} value={entry.code} lang={entry.code}>
                  {entry.nativeName}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      <section className="hub-hero">
        <div className="hub-hero-copy">
          <span className="hub-eyebrow">
            <Compass size={13} aria-hidden /> Choose a World to Explore in 3D
          </span>
          <h1>Every living system, seed, star, and creature — open to inspect.</h1>
          <p>
            Start from human organs and staple crop seeds, or step into botany, planets, zodiac constellations,
            land wildlife, ocean ecosystems, and nocturnal life.
          </p>
        </div>

        <div className="hub-stats">
          <div>
            <strong>{realms.length}</strong>
            <span>3D Worlds</span>
          </div>
          <div>
            <strong>{totalSpecimens}</strong>
            <span>Specimens</span>
          </div>
          <div>
            <strong>12</strong>
            <span>Languages</span>
          </div>
        </div>
      </section>

      <nav className="hub-filters" aria-label="World categories">
        {GROUPS.map((item) => (
          <button
            key={item}
            type="button"
            className={`hub-filter-pill ${group === item ? "active" : ""}`}
            onClick={() => setGroup(item)}
          >
            {item}
          </button>
        ))}
      </nav>

      <section className="hub-grid" aria-label="Worlds catalog">
        {filteredRealms.map((realm) => {
          const Icon = REALM_ICONS[realm.iconName] ?? Sparkles;
          const q = query.trim().toLowerCase();
          const matchingSpecs = q
            ? realm.specimenPreviews.filter((s) =>
                `${s.name} ${s.scientificName}`.toLowerCase().includes(q),
              )
            : realm.specimenPreviews.slice(0, 4);

          return (
            <article
              key={realm.slug}
              className="hub-card"
              style={{ "--realm-accent": realm.accentColor, "--realm-tint": realm.bgTint } as React.CSSProperties}
            >
              <div className="hub-card-top">
                <span className="hub-card-icon">
                  <Icon size={22} aria-hidden />
                </span>
                <div className="hub-card-meta">
                  <span className="hub-card-group">{realm.groupName}</span>
                  <span className="hub-card-count">{realm.specimenCount} specimens</span>
                </div>
              </div>

              <h2>{realm.title}</h2>
              <em className="hub-card-sub">{realm.subtitle}</em>
              <p>{realm.description}</p>

              <div className="hub-specimen-chips">
                {matchingSpecs.slice(0, 4).map((spec) => {
                  const href =
                    realm.renderMode === "procedural"
                      ? `/${locale.code}${realm.routePath}?specimen=${spec.slug}`
                      : `/${locale.code}${realm.routePath}`;
                  return (
                    <Link key={spec.slug} href={href} className="hub-chip">
                      {spec.name}
                    </Link>
                  );
                })}
                {realm.specimenCount > 4 && !q && (
                  <span className="hub-chip muted">+{realm.specimenCount - 4} more</span>
                )}
              </div>

              <Link href={`/${locale.code}${realm.routePath}`} className="hub-card-cta">
                <span>Enter 3D Atlas</span>
                <ArrowRight size={15} aria-hidden />
              </Link>
            </article>
          );
        })}
      </section>
    </main>
  );
}
