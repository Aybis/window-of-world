import { mkdirSync, writeFileSync } from "node:fs";
import { SEED_REALMS, SEED_SPECIMENS } from "../db/seed-data";
import { buildLessons } from "../db/lessons";

const TARGET_REALMS = new Set(["fruits", "vehicles"]);

const EMOJI_MAP: Record<string, string> = {
  // Fruits
  mango: "🥭",
  durian: "🍈",
  mangosteen: "🫐",
  banana: "🍌",
  pineapple: "🍍",
  "dragon-fruit": "🐉",
  apple: "🍎",
  avocado: "🥑",
  orange: "🍊",
  watermelon: "🍉",
  strawberry: "🍓",
  coconut: "🥥",
  // Vehicles
  bicycle: "🚲",
  "electric-car": "🚗",
  "city-bus": "🚌",
  "high-speed-train": "🚄",
  pinisi: "⛵",
  ferry: "⛴️",
  "container-ship": "🚢",
  submarine: "🤿",
  "hot-air-balloon": "🎈",
  "propeller-plane": "🛩️",
  helicopter: "🚁",
  "jet-airliner": "✈️",
  rocket: "🚀",
  "space-shuttle": "🛸",
  "space-station": "🛰️",
  "mars-rover": "🤖",
};

const ILLUSTRATION_SHAPES: Record<string, string> = {
  mango: `
    <ellipse cx="128" cy="136" rx="54" ry="66" transform="rotate(-18 128 136)" fill="url(#fg)" />
    <path d="M138 66 C158 44 188 48 194 64 C172 78 150 82 138 66 Z" fill="#16a34a" />
    <path d="M128 56 C130 68 134 76 134 80" stroke="#78350f" stroke-width="7" stroke-linecap="round" fill="none"/>
    <ellipse cx="108" cy="112" rx="14" ry="26" transform="rotate(-18 108 112)" fill="#ffffff" opacity="0.24"/>
  `,
  durian: `
    <ellipse cx="128" cy="136" rx="62" ry="68" fill="#7c8a36"/>
    <path d="M128 58 L142 78 L166 70 L166 96 L192 104 L180 128 L196 148 L174 164 L178 190 L152 186 L138 208 L118 192 L92 204 L94 178 L66 174 L80 148 L60 130 L80 112 L74 86 L100 88 L110 64 Z" fill="#657327" opacity="0.55"/>
    <ellipse cx="118" cy="140" rx="28" ry="38" fill="#fef3c7"/>
    <ellipse cx="116" cy="126" rx="20" ry="13" fill="#facc15"/>
    <ellipse cx="118" cy="154" rx="20" ry="13" fill="#eab308"/>
    <rect x="122" y="42" width="12" height="24" rx="5" fill="#78350f"/>
  `,
  mangosteen: `
    <circle cx="128" cy="140" r="64" fill="url(#fg)"/>
    <path d="M128 76 C106 60 84 68 80 86 C98 92 114 90 128 84 C142 90 158 92 176 86 C172 68 150 60 128 76 Z" fill="#22c55e"/>
    <rect x="123" y="54" width="10" height="24" rx="4" fill="#15803d"/>
    <circle cx="116" cy="150" r="24" fill="#fafaf9"/>
    <circle cx="136" cy="156" r="18" fill="#f1f5f9"/>
  `,
  banana: `
    <path d="M68 176 C126 196 196 150 184 74 C178 62 164 62 160 74 C156 126 116 154 70 154 C56 156 54 170 68 176 Z" fill="#facc15" stroke="#ca8a04" stroke-width="5"/>
    <path d="M84 196 C142 212 208 164 192 86" stroke="#fde047" stroke-width="20" stroke-linecap="round" fill="none"/>
    <rect x="166" y="56" width="20" height="20" rx="6" fill="#65a30d"/>
  `,
  pineapple: `
    <path d="M128 40 L144 96 L176 62 L156 106 L186 96 L146 122 L110 122 L70 96 L100 106 L80 62 L112 96 Z" fill="#16a34a"/>
    <ellipse cx="128" cy="160" rx="52" ry="60" fill="url(#fg)"/>
    <path d="M90 132 L166 188 M82 158 L150 208 M104 114 L174 164 M166 132 L90 188 M174 158 L106 208 M152 114 L82 164" stroke="#92400e" stroke-width="4" opacity="0.45"/>
  `,
  "dragon-fruit": `
    <ellipse cx="128" cy="138" rx="56" ry="68" fill="url(#fg)"/>
    <path d="M76 110 C60 96 64 78 86 92 M180 110 C196 96 192 78 170 92 M74 156 C54 154 56 134 78 140 M182 156 C202 154 200 134 178 140" stroke="#84cc16" stroke-width="10" stroke-linecap="round" fill="none"/>
    <circle cx="128" cy="144" r="36" fill="#f8fafc"/>
    <g fill="#111827">
      <circle cx="116" cy="132" r="3"/><circle cx="136" cy="128" r="3"/><circle cx="144" cy="148" r="3"/>
      <circle cx="122" cy="158" r="3"/><circle cx="108" cy="148" r="3"/><circle cx="130" cy="144" r="3"/>
    </g>
  `,
  apple: `
    <path d="M128 96 C94 74 62 104 66 146 C70 188 102 208 128 196 C154 208 186 188 190 146 C194 104 162 74 128 96 Z" fill="url(#fg)"/>
    <path d="M128 94 C128 74 134 62 142 54" stroke="#78350f" stroke-width="8" stroke-linecap="round" fill="none"/>
    <path d="M138 66 C160 50 182 58 184 74 C166 84 148 80 138 66 Z" fill="#22c55e"/>
    <ellipse cx="96" cy="128" rx="12" ry="22" transform="rotate(-15 96 128)" fill="#ffffff" opacity="0.28"/>
  `,
  avocado: `
    <path d="M128 54 C156 54 186 118 186 156 C186 192 160 212 128 212 C96 212 70 192 70 156 C70 118 100 54 128 54 Z" fill="#365314"/>
    <path d="M128 66 C150 66 174 120 174 156 C174 184 154 200 128 200 C102 200 82 184 82 156 C82 120 106 66 128 66 Z" fill="#bef264"/>
    <circle cx="128" cy="158" r="30" fill="#92400e"/>
    <ellipse cx="118" cy="148" rx="7" ry="11" transform="rotate(-25 118 148)" fill="#ffffff" opacity="0.28"/>
  `,
  orange: `
    <circle cx="128" cy="138" r="66" fill="url(#fg)"/>
    <circle cx="128" cy="138" r="50" fill="#fff7ed" opacity="0.92"/>
    <circle cx="128" cy="138" r="43" fill="#fb923c"/>
    <path d="M128 92 L128 184 M82 138 L174 138 M96 106 L160 170 M160 106 L96 170" stroke="#fff7ed" stroke-width="5"/>
    <path d="M134 72 C154 54 176 58 180 72 C164 82 146 82 134 72 Z" fill="#16a34a"/>
  `,
  watermelon: `
    <path d="M52 142 A76 76 0 0 0 204 142 Z" fill="#15803d"/>
    <path d="M62 142 A66 66 0 0 0 194 142 Z" fill="#dcfce7"/>
    <path d="M70 142 A58 58 0 0 0 186 142 Z" fill="#ef4444"/>
    <g fill="#111827">
      <ellipse cx="100" cy="160" rx="4" ry="7" transform="rotate(18 100 160)"/>
      <ellipse cx="128" cy="170" rx="4" ry="7"/>
      <ellipse cx="156" cy="160" rx="4" ry="7" transform="rotate(-18 156 160)"/>
      <ellipse cx="114" cy="152" rx="3.5" ry="6"/>
      <ellipse cx="142" cy="152" rx="3.5" ry="6"/>
    </g>
  `,
  strawberry: `
    <path d="M128 84 C172 84 188 118 172 158 C160 188 142 208 128 208 C114 208 96 188 84 158 C68 118 84 84 128 84 Z" fill="url(#fg)"/>
    <path d="M90 88 L112 96 L128 72 L144 96 L166 88 L148 104 L128 96 L108 104 Z" fill="#16a34a"/>
    <g fill="#fde047">
      <circle cx="106" cy="126" r="3.5"/><circle cx="128" cy="120" r="3.5"/><circle cx="150" cy="126" r="3.5"/>
      <circle cx="116" cy="148" r="3.5"/><circle cx="140" cy="148" r="3.5"/><circle cx="128" cy="174" r="3.5"/>
    </g>
  `,
  coconut: `
    <circle cx="142" cy="126" r="56" fill="#7c4a24"/>
    <circle cx="114" cy="150" r="52" fill="#573218"/>
    <circle cx="114" cy="150" r="42" fill="#fafaf9"/>
    <circle cx="114" cy="150" r="28" fill="#bae6fd"/>
  `,
  bicycle: `
    <circle cx="80" cy="164" r="34" fill="none" stroke="#1e293b" stroke-width="9"/>
    <circle cx="176" cy="164" r="34" fill="none" stroke="#1e293b" stroke-width="9"/>
    <path d="M80 164 L118 112 L162 112 L126 164 Z M118 112 L112 96 M162 112 L176 164 M162 112 L166 94 L182 94" stroke="#ea580c" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <rect x="98" y="90" width="28" height="9" rx="4" fill="#1e293b"/>
  `,
  "electric-car": `
    <path d="M46 154 L58 122 C66 106 86 98 114 98 L152 98 C172 98 186 108 198 124 L212 132 L212 162 L46 162 Z" fill="url(#fg)"/>
    <path d="M82 126 L94 108 L150 108 L170 126 Z" fill="#bae6fd"/>
    <circle cx="84" cy="164" r="22" fill="#1e293b"/><circle cx="84" cy="164" r="10" fill="#cbd5e1"/>
    <circle cx="174" cy="164" r="22" fill="#1e293b"/><circle cx="174" cy="164" r="10" fill="#cbd5e1"/>
    <path d="M132 132 L122 146 L132 146 L124 158" stroke="#fde047" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  `,
  "city-bus": `
    <rect x="44" y="88" width="168" height="80" rx="16" fill="url(#fg)"/>
    <rect x="56" y="102" width="144" height="30" rx="6" fill="#e0f2fe"/>
    <rect x="96" y="76" width="64" height="12" rx="6" fill="#cbd5e1"/>
    <circle cx="84" cy="172" r="19" fill="#1e293b"/><circle cx="84" cy="172" r="8" fill="#cbd5e1"/>
    <circle cx="172" cy="172" r="19" fill="#1e293b"/><circle cx="172" cy="172" r="8" fill="#cbd5e1"/>
  `,
  "high-speed-train": `
    <path d="M40 162 L40 112 L162 112 C188 112 214 134 220 156 L220 162 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="3"/>
    <path d="M40 144 L214 144" stroke="#dc2626" stroke-width="10"/>
    <path d="M164 120 L196 136 L164 136 Z" fill="#1e293b"/>
    <rect x="56" y="122" width="90" height="14" rx="5" fill="#1e293b"/>
    <path d="M36 174 L220 174" stroke="#64748b" stroke-width="7" stroke-linecap="round"/>
  `,
  pinisi: `
    <path d="M48 164 L206 164 L184 190 L66 190 Z" fill="#7c4a24"/>
    <line x1="100" y1="68" x2="100" y2="164" stroke="#451a03" stroke-width="6"/>
    <line x1="150" y1="54" x2="150" y2="164" stroke="#451a03" stroke-width="6"/>
    <path d="M104 78 L144 102 L104 150 Z" fill="#fef3c7"/>
    <path d="M154 64 L208 148 L154 150 Z" fill="#fffbeb"/>
    <path d="M62 150 L96 86 L96 150 Z" fill="#fde68a"/>
    <path d="M36 196 Q80 184 128 196 T220 196" stroke="#38bdf8" stroke-width="8" fill="none" stroke-linecap="round"/>
  `,
  ferry: `
    <path d="M44 152 L212 152 L196 184 L58 184 Z" fill="#0369a1"/>
    <rect x="64" y="114" width="124" height="38" rx="8" fill="#f8fafc"/>
    <rect x="78" y="124" width="96" height="14" rx="4" fill="#1e293b"/>
    <rect x="92" y="88" width="24" height="26" rx="4" fill="#ea580c"/>
    <path d="M36 194 Q80 182 128 194 T220 194" stroke="#38bdf8" stroke-width="8" fill="none" stroke-linecap="round"/>
  `,
  "container-ship": `
    <path d="M40 156 L216 156 L202 186 L54 186 Z" fill="#991b1b"/>
    <rect x="62" y="132" width="32" height="24" fill="#0284c7"/>
    <rect x="98" y="132" width="32" height="24" fill="#ea580c"/>
    <rect x="134" y="132" width="32" height="24" fill="#16a34a"/>
    <rect x="80" y="108" width="32" height="24" fill="#eab308"/>
    <rect x="116" y="108" width="32" height="24" fill="#dc2626"/>
    <rect x="172" y="96" width="24" height="60" rx="4" fill="#f8fafc"/>
    <path d="M36 194 Q80 182 128 194 T220 194" stroke="#38bdf8" stroke-width="8" fill="none" stroke-linecap="round"/>
  `,
  submarine: `
    <ellipse cx="130" cy="148" rx="76" ry="30" fill="#1e293b"/>
    <rect x="118" y="98" width="32" height="28" rx="6" fill="#334155"/>
    <path d="M134 98 L134 74 L148 74" stroke="#94a3b8" stroke-width="6" stroke-linecap="round" fill="none"/>
    <circle cx="102" cy="148" r="9" fill="#38bdf8"/>
    <circle cx="132" cy="148" r="9" fill="#38bdf8"/>
    <circle cx="162" cy="148" r="9" fill="#38bdf8"/>
  `,
  "hot-air-balloon": `
    <path d="M128 44 C172 44 190 82 178 122 C170 148 150 162 142 174 L114 174 C106 162 86 148 78 122 C66 82 84 44 128 44 Z" fill="url(#fg)"/>
    <path d="M128 44 C146 80 146 132 136 174 M128 44 C110 80 110 132 120 174" stroke="#fde047" stroke-width="10" fill="none"/>
    <rect x="112" y="186" width="32" height="24" rx="5" fill="#92400e"/>
    <line x1="118" y1="174" x2="116" y2="186" stroke="#475569" stroke-width="3"/>
    <line x1="138" y1="174" x2="140" y2="186" stroke="#475569" stroke-width="3"/>
  `,
  "propeller-plane": `
    <path d="M52 140 L186 124 C202 124 210 132 210 140 C210 148 202 154 186 154 L52 150 Z" fill="#f8fafc" stroke="#0284c7" stroke-width="4"/>
    <path d="M92 124 L146 96 L154 108 L108 134 Z" fill="#0284c7"/>
    <path d="M52 140 L44 96 L62 96 L74 138 Z" fill="#0284c7"/>
    <line x1="214" y1="112" x2="214" y2="168" stroke="#1e293b" stroke-width="6" stroke-linecap="round"/>
  `,
  helicopter: `
    <line x1="56" y1="88" x2="200" y2="88" stroke="#1e293b" stroke-width="7" stroke-linecap="round"/>
    <line x1="128" y1="88" x2="128" y2="112" stroke="#475569" stroke-width="7"/>
    <path d="M98 112 L166 112 C188 112 200 128 200 146 C200 162 186 168 164 168 L104 168 L52 146 L52 134 L98 136 Z" fill="url(#fg)"/>
    <path d="M148 118 L186 122 C194 128 194 142 188 148 L148 148 Z" fill="#bae6fd"/>
    <line x1="98" y1="184" x2="188" y2="184" stroke="#334155" stroke-width="6" stroke-linecap="round"/>
  `,
  "jet-airliner": `
    <path d="M44 146 L186 118 C206 116 216 126 214 136 C210 146 194 152 174 154 L44 156 Z" fill="#f8fafc" stroke="#0284c7" stroke-width="4"/>
    <path d="M108 134 L76 184 L106 184 L148 134 Z" fill="#0ea5e9"/>
    <path d="M44 146 L38 102 L58 102 L72 142 Z" fill="#0284c7"/>
    <ellipse cx="122" cy="162" rx="16" ry="9" fill="#334155"/>
  `,
  rocket: `
    <path d="M128 40 C150 68 156 106 156 156 L100 156 C100 106 106 68 128 40 Z" fill="#f8fafc"/>
    <path d="M100 132 L76 168 L100 164 Z M156 132 L180 168 L156 164 Z" fill="#7c3aed"/>
    <circle cx="128" cy="108" r="14" fill="#38bdf8" stroke="#1e293b" stroke-width="4"/>
    <path d="M110 158 L128 212 L146 158 Z" fill="#f97316"/>
    <path d="M118 158 L128 192 L138 158 Z" fill="#fde047"/>
  `,
  "space-shuttle": `
    <path d="M128 48 C144 68 148 100 148 168 L108 168 C108 100 112 68 128 48 Z" fill="#f8fafc"/>
    <path d="M108 118 L54 176 L108 172 Z M148 118 L202 176 L148 172 Z" fill="#e2e8f0" stroke="#1e293b" stroke-width="4"/>
    <rect x="116" y="168" width="24" height="14" rx="4" fill="#334155"/>
    <path d="M118 82 L138 82 L134 94 L122 94 Z" fill="#1e293b"/>
  `,
  "space-station": `
    <line x1="44" y1="128" x2="212" y2="128" stroke="#cbd5e1" stroke-width="10"/>
    <rect x="108" y="96" width="40" height="64" rx="10" fill="#f8fafc"/>
    <rect x="52" y="72" width="24" height="112" rx="4" fill="#d97706" stroke="#fde047" stroke-width="3"/>
    <rect x="180" y="72" width="24" height="112" rx="4" fill="#d97706" stroke="#fde047" stroke-width="3"/>
  `,
  "mars-rover": `
    <rect x="78" y="114" width="100" height="44" rx="10" fill="#f8fafc"/>
    <line x1="156" y1="114" x2="156" y2="72" stroke="#cbd5e1" stroke-width="8"/>
    <rect x="142" y="60" width="30" height="18" rx="4" fill="#f8fafc"/>
    <circle cx="162" cy="69" r="5" fill="#38bdf8"/>
    <circle cx="82" cy="176" r="16" fill="#475569"/>
    <circle cx="128" cy="176" r="16" fill="#475569"/>
    <circle cx="174" cy="176" r="16" fill="#475569"/>
  `,
};

function makeThumbnailSvg(slug: string, name: string, primary: string, secondary: string, darkStage?: boolean): string {
  const bgA = darkStage ? "#111827" : "#fffbf5";
  const bgB = darkStage ? "#1e1b4b" : "#fef3e7";
  const shape =
    ILLUSTRATION_SHAPES[slug] ??
    `<text x="128" y="152" text-anchor="middle" font-size="96">${EMOJI_MAP[slug] ?? "✦"}</text>`;
  const stars = darkStage
    ? `<g fill="#ffffff" opacity="0.65"><circle cx="38" cy="46" r="2.2"/><circle cx="212" cy="54" r="2.6"/><circle cx="194" cy="198" r="2"/><circle cx="54" cy="194" r="1.8"/><circle cx="88" cy="34" r="1.5"/></g>`
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-label="${name}">
  <defs>
    <radialGradient id="bg" cx="50%" cy="42%" r="65%">
      <stop offset="0%" stop-color="${bgA}"/>
      <stop offset="100%" stop-color="${bgB}"/>
    </radialGradient>
    <linearGradient id="fg" x1="15%" y1="10%" x2="85%" y2="90%">
      <stop offset="0%" stop-color="${primary}"/>
      <stop offset="100%" stop-color="${secondary}"/>
    </linearGradient>
  </defs>
  <rect width="256" height="256" rx="44" fill="url(#bg)"/>
  <circle cx="128" cy="134" r="88" fill="${primary}" opacity="${darkStage ? "0.2" : "0.12"}"/>
  ${stars}
  ${shape}
</svg>
`;
}

function sqlString(value: string): string {
  return `'${value.replaceAll("'", "''")}'`;
}

function sqlJsonb(value: unknown): string {
  return `${sqlString(JSON.stringify(value))}::jsonb`;
}

function main() {
  mkdirSync("public/worlds/fruits", { recursive: true });
  mkdirSync("public/worlds/vehicles", { recursive: true });
  mkdirSync("db/sql", { recursive: true });

  const realms = SEED_REALMS.filter((r) => TARGET_REALMS.has(r.slug));
  const specimens = SEED_SPECIMENS.filter((s) => TARGET_REALMS.has(s.realmSlug));
  const lessons = buildLessons().filter((l) => TARGET_REALMS.has(l.realmSlug));

  // 1. Write crisp SVG thumbnails for every fruit and vehicle
  for (const s of specimens) {
    const svg = makeThumbnailSvg(
      s.slug,
      s.name,
      s.modelConfig.primaryColor,
      s.modelConfig.secondaryColor ?? s.accentColor,
      s.modelConfig.darkStage,
    );
    writeFileSync(`public/worlds/${s.realmSlug}/${s.slug}.svg`, svg, "utf8");
  }

  // 2. Build idempotent, transaction-wrapped PostgreSQL / Supabase SQL seed script
  const lines: string[] = [
    "-- =============================================================================",
    "-- Window of the World — Fruits & Vehicles (Land, Water, Air, Aerospace) Seed",
    "-- Generated from db/seed-data.ts, db/fruits-data.ts, db/vehicles-data.ts",
    "-- Safe to re-run (idempotent UPSERT via ON CONFLICT DO UPDATE).",
    "-- Execute directly in Supabase SQL Editor or via psql.",
    "-- =============================================================================",
    "",
    "BEGIN;",
    "",
    "-- 1) Upsert Realms (fruits, vehicles)",
    "INSERT INTO public.realms (",
    "  slug, title, subtitle, description, group_name, icon_name,",
    "  accent_color, bg_tint, route_path, render_mode, sort_order",
    ") VALUES",
    realms
      .map(
        (r, i) =>
          `  (${[
            sqlString(r.slug),
            sqlString(r.title),
            sqlString(r.subtitle),
            sqlString(r.description),
            sqlString(r.groupName),
            sqlString(r.iconName),
            sqlString(r.accentColor),
            sqlString(r.bgTint),
            sqlString(r.routePath),
            sqlString(r.renderMode),
            String(r.sortOrder),
          ].join(", ")})${i === realms.length - 1 ? "" : ","}`,
      )
      .join("\n"),
    "ON CONFLICT (slug) DO UPDATE SET",
    "  title = EXCLUDED.title,",
    "  subtitle = EXCLUDED.subtitle,",
    "  description = EXCLUDED.description,",
    "  group_name = EXCLUDED.group_name,",
    "  icon_name = EXCLUDED.icon_name,",
    "  accent_color = EXCLUDED.accent_color,",
    "  bg_tint = EXCLUDED.bg_tint,",
    "  route_path = EXCLUDED.route_path,",
    "  render_mode = EXCLUDED.render_mode,",
    "  sort_order = EXCLUDED.sort_order;",
    "",
    `-- 2) Upsert Specimens (${specimens.length} total: 12 fruits + 16 vehicles)`,
    "INSERT INTO public.specimens (",
    "  realm_slug, slug, name, scientific_name, subtitle, system_category, sub_group,",
    "  description, accent_color, archetype, model_config, facts, hotspots, traits,",
    "  deep_note, fun_fact, sort_order",
    ") VALUES",
    specimens
      .map(
        (s, i) =>
          `  (${[
            sqlString(s.realmSlug),
            sqlString(s.slug),
            sqlString(s.name),
            sqlString(s.scientificName),
            sqlString(s.subtitle),
            sqlString(s.systemCategory),
            sqlString(s.subGroup),
            sqlString(s.description),
            sqlString(s.accentColor),
            sqlString(s.archetype),
            sqlJsonb(s.modelConfig),
            sqlJsonb(s.facts),
            sqlJsonb(s.hotspots),
            sqlJsonb(s.traits),
            sqlString(s.deepNote),
            sqlString(s.funFact),
            String(s.sortOrder),
          ].join(", ")})${i === specimens.length - 1 ? "" : ","}`,
      )
      .join("\n"),
    "ON CONFLICT (realm_slug, slug) DO UPDATE SET",
    "  name = EXCLUDED.name,",
    "  scientific_name = EXCLUDED.scientific_name,",
    "  subtitle = EXCLUDED.subtitle,",
    "  system_category = EXCLUDED.system_category,",
    "  sub_group = EXCLUDED.sub_group,",
    "  description = EXCLUDED.description,",
    "  accent_color = EXCLUDED.accent_color,",
    "  archetype = EXCLUDED.archetype,",
    "  model_config = EXCLUDED.model_config,",
    "  facts = EXCLUDED.facts,",
    "  hotspots = EXCLUDED.hotspots,",
    "  traits = EXCLUDED.traits,",
    "  deep_note = EXCLUDED.deep_note,",
    "  fun_fact = EXCLUDED.fun_fact,",
    "  sort_order = EXCLUDED.sort_order;",
    "",
    `-- 3) Upsert 3-Level Specimen Lessons (${lessons.length} total)`,
    "INSERT INTO public.specimen_lessons (realm_slug, slug, data) VALUES",
    lessons
      .map(
        (l, i) =>
          `  (${sqlString(l.realmSlug)}, ${sqlString(l.slug)}, ${sqlJsonb(l.data)})${i === lessons.length - 1 ? "" : ","}`,
      )
      .join("\n"),
    "ON CONFLICT (realm_slug, slug) DO UPDATE SET",
    "  data = EXCLUDED.data;",
    "",
    "COMMIT;",
    "",
    "-- 4) Verification query",
    "SELECT",
    "  r.slug AS realm_slug,",
    "  r.title,",
    "  COUNT(DISTINCT s.slug) AS specimen_count,",
    "  COUNT(DISTINCT l.slug) AS lesson_count",
    "FROM public.realms r",
    "LEFT JOIN public.specimens s ON s.realm_slug = r.slug",
    "LEFT JOIN public.specimen_lessons l ON l.realm_slug = r.slug",
    "WHERE r.slug IN ('fruits', 'vehicles')",
    "GROUP BY r.slug, r.title, r.sort_order",
    "ORDER BY r.sort_order;",
    "",
  ];

  writeFileSync("db/sql/seed-fruits-and-vehicles.sql", lines.join("\n"), "utf8");
  console.log(
    `Generated ${specimens.length} SVG thumbnails and db/sql/seed-fruits-and-vehicles.sql (${realms.length} realms, ${specimens.length} specimens, ${lessons.length} lessons).`,
  );
}

main();
