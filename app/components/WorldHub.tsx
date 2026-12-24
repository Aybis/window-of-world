"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Database,
  Feather,
  Fish,
  Heart,
  List,
  Moon,
  Orbit,
  PawPrint,
  Search,
  Sparkles,
  Sprout,
  Stars,
  Waves,
  Wheat,
  X,
} from "lucide-react";
import type { RealmOverview } from "@/db/queries";
import "./hub.css";
import { type LocaleConfig } from "../i18n/config";
import {
  getWorldUi,
  localizeGroup,
  localizeRealm,
  localizeSpecimenName,
  localizeSubGroup,
  resolveWorldLang,
  SPECIMEN_ID,
  SUBGROUP_ID,
} from "../i18n/worlds";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  closeDirectory,
  openDirectory as openDirectoryAction,
  setDirectoryQuery as setDirectoryQueryAction,
  setDirectorySubGroup as setDirectorySubGroupAction,
  setHubGroup,
  setHubQuery,
} from "../store/slices/hubSlice";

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

function specimenHref(realm: RealmOverview, localeCode: string, specSlug: string): string {
  if (realm.slug === "anatomy") return `/${localeCode}/anatomy?organ=${specSlug}`;
  if (realm.slug === "seeds") return `/${localeCode}/seeds?seed=${specSlug}`;
  return `/${localeCode}${realm.routePath}?specimen=${specSlug}`;
}

function specimenSearchText(spec: RealmOverview["specimenPreviews"][number]): string {
  const idName = SPECIMEN_ID[spec.slug]?.name ?? "";
  const idSub = SUBGROUP_ID[spec.subGroup] ?? "";
  return `${spec.name} ${idName} ${spec.scientificName} ${spec.systemCategory} ${spec.subGroup} ${idSub}`.toLowerCase();
}

export function WorldHub({
  locale,
  realms,
  dbSource,
}: {
  locale: LocaleConfig;
  realms: RealmOverview[];
  dbSource: "postgres" | "fallback";
}) {
  const lang = resolveWorldLang(locale.code);
  const ui = getWorldUi(lang);
  const dispatch = useAppDispatch();

  const group = useAppSelector((s) => s.hub.group);
  const query = useAppSelector((s) => s.hub.query);
  const directoryRealmSlug = useAppSelector((s) => s.hub.directoryRealmSlug);
  const directoryQuery = useAppSelector((s) => s.hub.directoryQuery);
  const directorySubGroup = useAppSelector((s) => s.hub.directorySubGroup);

  const setGroup = (value: string) => dispatch(setHubGroup(value));
  const setQuery = (value: string) => dispatch(setHubQuery(value));
  const setDirectoryRealmSlug = (value: string | null) =>
    value ? dispatch(openDirectoryAction(value)) : dispatch(closeDirectory());
  const setDirectoryQuery = (value: string) => dispatch(setDirectoryQueryAction(value));
  const setDirectorySubGroup = (value: string) => dispatch(setDirectorySubGroupAction(value));

  useEffect(() => {
    document.title = ui.metaTitle;
  }, [ui.metaTitle]);

  useEffect(() => {
    if (!directoryRealmSlug) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dispatch(closeDirectory());
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [directoryRealmSlug, dispatch]);

  const totalSpecimens = useMemo(
    () => realms.reduce((sum, realm) => sum + realm.specimenCount, 0),
    [realms],
  );

  const filteredRealms = useMemo(() => {
    const q = query.trim().toLowerCase();
    return realms.filter((realm) => {
      if (group !== "All Worlds" && realm.groupName !== group) return false;
      if (!q) return true;
      const loc = localizeRealm(realm, lang);
      const hay = [
        realm.title,
        realm.subtitle,
        realm.description,
        realm.groupName,
        loc.title,
        loc.subtitle,
        loc.description,
        loc.groupName,
        ...realm.specimenPreviews.map(specimenSearchText),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [realms, group, query, lang]);

  const directoryRealm = useMemo(
    () => realms.find((r) => r.slug === directoryRealmSlug) ?? null,
    [realms, directoryRealmSlug],
  );

  const directorySubGroups = useMemo(() => {
    if (!directoryRealm) return [];
    const counts = new Map<string, number>();
    for (const spec of directoryRealm.specimenPreviews) {
      const key = spec.subGroup || "Featured";
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return Array.from(counts.entries());
  }, [directoryRealm]);

  const directoryItems = useMemo(() => {
    if (!directoryRealm) return [];
    const q = directoryQuery.trim().toLowerCase();
    return directoryRealm.specimenPreviews.filter((spec) => {
      if (directorySubGroup !== "ALL" && (spec.subGroup || "Featured") !== directorySubGroup) {
        return false;
      }
      if (!q) return true;
      return specimenSearchText(spec).includes(q);
    });
  }, [directoryRealm, directoryQuery, directorySubGroup]);

  const openDirectory = (realmSlug: string) => {
    dispatch(openDirectoryAction(realmSlug));
  };

  return (
    <main className="hub-shell">
      <header className="hub-topbar">
        <div className="hub-brand">
          <strong>
            Window of the World<sup>✦</sup>
          </strong>
          <em>{ui.tagline}</em>
        </div>

        <label className="hub-search">
          <Search size={16} aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={ui.searchPlaceholder}
          />
        </label>

        <div className="hub-header-right">
          <span
            className="hub-db-badge"
            title={dbSource === "postgres" ? ui.dbConnected : ui.dbFallback}
          >
            <Database size={13} aria-hidden />
            <span>{dbSource === "postgres" ? ui.dbConnected : ui.dbFallback}</span>
          </span>

          <div className="lang-toggle" role="group" aria-label="Language">
            <Link href="/en" className={lang === "en" ? "active" : ""}>
              EN
            </Link>
            <Link href="/id" className={lang === "id" ? "active" : ""}>
              ID
            </Link>
          </div>
        </div>
      </header>

      <section className="hub-hero">
        <div className="hub-hero-copy">
          <span className="hub-eyebrow">
            <Compass size={13} aria-hidden /> {ui.eyebrow}
          </span>
          <h1>{ui.heroTitle}</h1>
          <p>{ui.heroDesc}</p>
        </div>

        <div className="hub-stats">
          <div>
            <strong>{realms.length}</strong>
            <span>{ui.statWorlds}</span>
          </div>
          <div>
            <strong>{totalSpecimens}</strong>
            <span>{ui.statSpecimens}</span>
          </div>
          <div>
            <strong>EN · ID</strong>
            <span>{ui.statLanguages}</span>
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
            {localizeGroup(item, lang)}
          </button>
        ))}
      </nav>

      <section className="hub-grid" aria-label="Worlds catalog">
        {filteredRealms.map((realm) => {
          const Icon = REALM_ICONS[realm.iconName] ?? Sparkles;
          const loc = localizeRealm(realm, lang);
          const q = query.trim().toLowerCase();
          const matchedSpecs = q
            ? realm.specimenPreviews.filter((s) => specimenSearchText(s).includes(q))
            : realm.specimenPreviews;
          const visibleSpecs = matchedSpecs.length > 0 ? matchedSpecs : realm.specimenPreviews;
          const previewSpecs = visibleSpecs.slice(0, 4);
          const extraCount = Math.max(0, visibleSpecs.length - previewSpecs.length);

          return (
            <article
              key={realm.slug}
              className="hub-card"
              style={{ "--realm-accent": realm.accentColor, "--realm-tint": realm.bgTint } as React.CSSProperties}
            >
              <div className="hub-card-top">
                <span className="hub-card-icon">
                  <Icon size={20} aria-hidden />
                </span>
                <div className="hub-card-meta">
                  <span className="hub-card-group">{loc.groupName}</span>
                  <span className="hub-card-count">
                    {realm.specimenCount} {ui.specimensUnit}
                  </span>
                </div>
              </div>

              <h2>{loc.title}</h2>
              <em className="hub-card-sub">{loc.subtitle}</em>
              <p className="hub-card-desc">{loc.description}</p>

              <div className="hub-specimen-chips">
                {previewSpecs.map((spec) => (
                  <Link
                    key={spec.slug}
                    href={specimenHref(realm, locale.code, spec.slug)}
                    className="hub-chip"
                  >
                    {localizeSpecimenName(spec.slug, spec.name, lang)}
                  </Link>
                ))}
                {extraCount > 0 && (
                  <button
                    type="button"
                    className="hub-chip hub-chip-more"
                    onClick={() => openDirectory(realm.slug)}
                  >
                    +{extraCount}
                  </button>
                )}
              </div>

              <div className="hub-card-actions">
                <Link href={`/${locale.code}${realm.routePath}`} className="hub-card-cta">
                  <span>{ui.enterAtlas}</span>
                  <ArrowRight size={15} aria-hidden />
                </Link>
                <button
                  type="button"
                  className="hub-card-list-btn"
                  onClick={() => openDirectory(realm.slug)}
                  title={`${ui.browseList} (${realm.specimenCount})`}
                >
                  <List size={14} aria-hidden />
                  <span>
                    {ui.browseList} ({realm.specimenCount})
                  </span>
                </button>
              </div>
            </article>
          );
        })}

        {group === "All Worlds" &&
          (!query.trim() ||
            "animals wildlife dunia hewan fauna panda lion whale".includes(query.trim().toLowerCase()) ||
            "hewan dunia benua samudra".includes(query.trim().toLowerCase())) && (
          <article
            className="hub-card"
            style={{ "--realm-accent": "#b4632f", "--realm-tint": "#eef3f8" } as React.CSSProperties}
          >
            <div className="hub-card-top">
              <span className="hub-card-icon">
                <PawPrint size={20} aria-hidden />
              </span>
              <div className="hub-card-meta">
                <span className="hub-card-group">{lang === "id" ? "Satwa Global" : "Global Wildlife"}</span>
                <span className="hub-card-count">94 {lang === "id" ? "spesies" : "species"}</span>
              </div>
            </div>
            <h2>{lang === "id" ? "Hewan Dunia" : "Animals of the World"}</h2>
            <em className="hub-card-sub">{lang === "id" ? "Menurut benua dan samudra" : "By continent and ocean"}</em>
            <p className="hub-card-desc">
              {lang === "id"
                ? "Temukan hewan dari setiap benua dan samudra, termasuk yang terancam punah."
                : "Find animals from every continent and ocean, including the ones at risk."}
            </p>
            <div className="hub-specimen-chips">
              <Link href={`/${locale.code}/animals`} className="hub-chip">🐼 {lang === "id" ? "Asia" : "Asia"}</Link>
              <Link href={`/${locale.code}/animals`} className="hub-chip">🦁 {lang === "id" ? "Afrika" : "Africa"}</Link>
              <Link href={`/${locale.code}/animals`} className="hub-chip">🐋 {lang === "id" ? "Samudra" : "Oceans"}</Link>
              <Link href={`/${locale.code}/animals`} className="hub-chip">🦜 {lang === "id" ? "Amerika" : "Americas"}</Link>
            </div>
            <div className="hub-card-actions">
              <Link href={`/${locale.code}/animals`} className="hub-card-cta">
                <span>{ui.enterAtlas}</span>
                <ArrowRight size={15} aria-hidden />
              </Link>
            </div>
          </article>
        )}

        {group === "All Worlds" &&
          (!query.trim() ||
            "geography atlas globe country countries continents oceans geografi negara benua samudra peta".includes(query.trim().toLowerCase())) && (
          <article
            className="hub-card"
            style={{ "--realm-accent": "#2c7964", "--realm-tint": "#eef3f8" } as React.CSSProperties}
          >
            <div className="hub-card-top">
              <span className="hub-card-icon">
                <Compass size={20} aria-hidden />
              </span>
              <div className="hub-card-meta">
                <span className="hub-card-group">{lang === "id" ? "Atlas Dunia" : "World Atlas"}</span>
                <span className="hub-card-count">250 {lang === "id" ? "negara" : "countries"}</span>
              </div>
            </div>
            <h2>{lang === "id" ? "Geografi" : "Geography"}</h2>
            <em className="hub-card-sub">{lang === "id" ? "Benua, samudra, negara" : "Continents, oceans, countries"}</em>
            <p className="hub-card-desc">
              {lang === "id"
                ? "Putar globe 3D, ketuk sebuah negara, dan pelajari 7 benua, 5 samudra, serta 250 negara."
                : "Spin a 3D globe, tap a country, and explore 7 continents, 5 oceans, and 250 countries."}
            </p>
            <div className="hub-specimen-chips">
              <Link href={`/${locale.code}/atlas/asia`} className="hub-chip">🏔️ Asia</Link>
              <Link href={`/${locale.code}/atlas/africa`} className="hub-chip">🦁 {lang === "id" ? "Afrika" : "Africa"}</Link>
              <Link href={`/${locale.code}/atlas/europe`} className="hub-chip">🏰 {lang === "id" ? "Eropa" : "Europe"}</Link>
              <Link href={`/${locale.code}/atlas/pacific`} className="hub-chip">🌊 {lang === "id" ? "Samudra" : "Oceans"}</Link>
            </div>
            <div className="hub-card-actions">
              <Link href={`/${locale.code}/atlas`} className="hub-card-cta">
                <span>{ui.enterAtlas}</span>
                <ArrowRight size={15} aria-hidden />
              </Link>
            </div>
          </article>
        )}
      </section>

      {directoryRealm && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={() => setDirectoryRealmSlug(null)}
        >
          <section
            className="learning-modal directory-modal"
            role="dialog"
            aria-modal="true"
            aria-label={localizeRealm(directoryRealm, lang).title}
            style={{ "--realm-accent": directoryRealm.accentColor } as React.CSSProperties}
            onMouseDown={(e) => e.stopPropagation()}
          >
            {(() => {
              const DirIcon = REALM_ICONS[directoryRealm.iconName] ?? Sparkles;
              const loc = localizeRealm(directoryRealm, lang);
              return (
                <>
                  <header className="directory-header">
                    <div className="directory-title-group">
                      <span className="directory-icon" style={{ background: directoryRealm.accentColor }}>
                        <DirIcon size={20} aria-hidden />
                      </span>
                      <div>
                        <span className="directory-kicker">
                          {loc.groupName} · {directoryRealm.specimenCount} {ui.specimensUnit}
                        </span>
                        <h2>{loc.title}</h2>
                      </div>
                    </div>

                    <div className="directory-header-actions">
                      <Link
                        href={`/${locale.code}${directoryRealm.routePath}`}
                        className="directory-enter-link"
                        style={{ background: directoryRealm.accentColor }}
                      >
                        <span>{ui.enterAtlas}</span>
                        <ArrowRight size={14} aria-hidden />
                      </Link>
                      <button
                        type="button"
                        className="directory-close-btn"
                        onClick={() => setDirectoryRealmSlug(null)}
                        aria-label={ui.close}
                      >
                        <X size={17} />
                      </button>
                    </div>
                  </header>

                  <div className="directory-controls">
                    <label className="directory-search">
                      <Search size={15} aria-hidden />
                      <input
                        value={directoryQuery}
                        onChange={(e) => setDirectoryQuery(e.target.value)}
                        placeholder={ui.directorySearchPlaceholder}
                        autoFocus
                      />
                    </label>

                    {directorySubGroups.length > 1 && (
                      <div className="directory-pills" role="tablist" aria-label="Subcategories">
                        <button
                          type="button"
                          className={`directory-pill ${directorySubGroup === "ALL" ? "active" : ""}`}
                          onClick={() => setDirectorySubGroup("ALL")}
                        >
                          {ui.allGroups} ({directoryRealm.specimenCount})
                        </button>
                        {directorySubGroups.map(([sg, count]) => (
                          <button
                            key={sg}
                            type="button"
                            className={`directory-pill ${directorySubGroup === sg ? "active" : ""}`}
                            onClick={() => setDirectorySubGroup(sg)}
                          >
                            {localizeSubGroup(sg, lang)} ({count})
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {directoryItems.length === 0 ? (
                    <p className="directory-empty">{ui.noResults}</p>
                  ) : (
                    <div className="directory-grid">
                      {directoryItems.map((spec) => (
                        <Link
                          key={spec.slug}
                          href={specimenHref(directoryRealm, locale.code, spec.slug)}
                          className="directory-item"
                          onClick={() => setDirectoryRealmSlug(null)}
                        >
                          <strong>{localizeSpecimenName(spec.slug, spec.name, lang)}</strong>
                          <small>{spec.scientificName}</small>
                          {directorySubGroups.length > 1 && (
                            <span className="directory-item-tag">
                              {localizeSubGroup(spec.subGroup || "Featured", lang)}
                            </span>
                          )}
                        </Link>
                      ))}
                    </div>
                  )}
                </>
              );
            })()}
          </section>
        </div>
      )}
    </main>
  );
}
