"use client";

import { useRouter } from "next/navigation";
import { Globe, type GlobeCountry } from "./Globe";
import { atlasUi, type AtlasLang } from "./ui";

/** A globe turned to one place; tapping a country opens its page. */
export function RegionGlobe({
  countries,
  focus,
  region,
  selected,
  locale,
  lang,
}: {
  countries: GlobeCountry[];
  focus: { lat: number; lon: number };
  region?: string;
  selected?: string;
  locale: string;
  lang: AtlasLang;
}) {
  const ui = atlasUi(lang);
  const router = useRouter();
  return (
    <Globe
      countries={countries}
      focus={focus}
      highlightRegion={region}
      selected={selected}
      onSelect={(code) => router.push(`/${locale}/atlas/country/${code.toLowerCase()}`)}
      label={ui.globeLabel}
      errorText={ui.globeError}
      zoomInLabel={ui.zoomIn}
      zoomOutLabel={ui.zoomOut}
    />
  );
}
