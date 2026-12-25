"use client";

import { ArrowRight, Box, Sparkles } from "lucide-react";
import type { EvolutionStoryData } from "../lib/kidStoryData";

type Props = {
  data: EvolutionStoryData;
  lang: "en" | "id";
  activeVariant3d?: string;
  onTriggerVariant?: (variant: string) => void;
};

/**
 * Rich, warm storybook-illustrated era art for historical evolution panels
 * (cars, rockets, trains) with soft sky gradients, sunlit hills, and metallic
 * highlights — paired with live interactive 3D inspection buttons.
 */
function StageIllustrationSvg({ artKind, color }: { artKind: string; color: string }) {
  const idPrefix = `evo-${artKind}`;
  return (
    <svg viewBox="0 0 240 140" className="evo-svg" aria-hidden="true">
      <defs>
        <linearGradient id={`${idPrefix}-sky`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={color} stopOpacity="0.26" />
          <stop offset="55%" stopColor="#fff7eb" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-space`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0e1a42" />
          <stop offset="58%" stopColor="#1d448f" />
          <stop offset="100%" stopColor="#65b9f2" />
        </linearGradient>
        <radialGradient id={`${idPrefix}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff6b8" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#ff9a2e" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ff5400" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${idPrefix}-body`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.35" />
          <stop offset="45%" stopColor={color} />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0.35" />
        </linearGradient>
      </defs>

      {/* Car Evolution Scenes */}
      {artKind === "benz-1886" && (
        <g>
          <rect width="240" height="140" rx="18" fill={`url(#${idPrefix}-sky)`} />
          <circle cx="192" cy="34" r="22" fill="#fde68a" opacity="0.6" />
          <path d="M0 98 Q60 80 128 96 Q190 82 240 94 L240 140 L0 140 Z" fill="#d8c39b" opacity="0.55" />
          <rect x="0" y="108" width="240" height="32" rx="10" fill="#c8ab7c" />
          <ellipse cx="122" cy="112" rx="74" ry="7" fill="#5c421d" opacity="0.28" />
          {/* Spoked wire wheels */}
          <g stroke="#3d2712" strokeWidth="3.5" fill="none">
            <circle cx="76" cy="86" r="26" />
            <circle cx="170" cy="94" r="18" />
          </g>
          <g stroke="#78522b" strokeWidth="1.2" opacity="0.7">
            {[0, 45, 90, 135].map((deg) => (
              <line
                key={deg}
                x1={76 + Math.cos((deg * Math.PI) / 180) * 24}
                y1={86 + Math.sin((deg * Math.PI) / 180) * 24}
                x2={76 - Math.cos((deg * Math.PI) / 180) * 24}
                y2={86 - Math.sin((deg * Math.PI) / 180) * 24}
              />
            ))}
          </g>
          {/* Vintage steel chassis & wooden bench */}
          <path d="M62 84 L152 84 L168 92 M88 84 L88 60 L122 60 L126 84" stroke="#1e4637" strokeWidth="5.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="86" y="46" width="34" height="16" rx="6" fill="#8b4d21" />
          <circle cx="72" cy="70" r="11" fill="none" stroke="#b45309" strokeWidth="4" />
          <circle cx="72" cy="70" r="4" fill="#d97706" />
          <path d="M168 76 L142 60" stroke="#92400e" strokeWidth="4" strokeLinecap="round" />
          <circle cx="140" cy="59" r="5" fill="#d97706" />
          <circle cx="76" cy="86" r="5" fill="#d97706" />
          <circle cx="170" cy="94" r="4" fill="#d97706" />
        </g>
      )}

      {artKind === "classic-petrol" && (
        <g>
          <rect width="240" height="140" rx="18" fill={`url(#${idPrefix}-sky)`} />
          <ellipse cx="64" cy="30" rx="34" ry="12" fill="#ffffff" opacity="0.82" />
          <ellipse cx="182" cy="24" rx="28" ry="10" fill="#ffffff" opacity="0.72" />
          <path d="M0 98 Q80 82 150 96 Q200 84 240 94 L240 140 L0 140 Z" fill="#86efac" opacity="0.48" />
          <rect x="0" y="106" width="240" height="34" rx="10" fill="#475569" />
          <line x1="16" y1="122" x2="64" y2="122" stroke="#fde047" strokeWidth="3.5" strokeDasharray="18 14" />
          <line x1="112" y1="122" x2="224" y2="122" stroke="#fde047" strokeWidth="3.5" strokeDasharray="18 14" />
          <ellipse cx="122" cy="110" rx="80" ry="7" fill="#0f172a" opacity="0.34" />
          {/* Gentle exhaust puff */}
          <circle cx="32" cy="94" r="8" fill="#e2e8f0" opacity="0.78" />
          <circle cx="18" cy="86" r="6" fill="#e2e8f0" opacity="0.52" />
          {/* Sleek red petrol sports coupe silhouette */}
          <path d="M44 96 C46 80 58 70 78 68 L104 49 C116 44 142 44 158 54 L182 70 C198 73 206 82 204 96 L44 96 Z" fill="#e11d48" />
          <path d="M44 96 C46 80 58 70 78 68 L104 49 C116 44 142 44 158 54 L182 70 C198 73 206 82 204 96 L44 96 Z" fill={`url(#${idPrefix}-body)`} />
          <path d="M88 67 L108 53 C118 49 138 49 151 56 L166 67 Z" fill="#bae6fd" opacity="0.92" />
          <rect x="192" y="76" width="12" height="5" rx="2" fill="#fef08a" />
          <rect x="44" y="76" width="8" height="5" rx="2" fill="#fca5a5" />
          <circle cx="78" cy="96" r="18" fill="#1e293b" />
          <circle cx="78" cy="96" r="10" fill="#cbd5e1" />
          <circle cx="78" cy="96" r="4" fill="#334155" />
          <circle cx="170" cy="96" r="18" fill="#1e293b" />
          <circle cx="170" cy="96" r="10" fill="#cbd5e1" />
          <circle cx="170" cy="96" r="4" fill="#334155" />
        </g>
      )}

      {artKind === "hybrid-car" && (
        <g>
          <rect width="240" height="140" rx="18" fill={`url(#${idPrefix}-sky)`} />
          <path d="M0 98 Q64 80 132 94 Q194 82 240 94 L240 140 L0 140 Z" fill="#99f6e4" opacity="0.52" />
          <rect x="0" y="106" width="240" height="34" rx="10" fill="#475569" />
          <ellipse cx="122" cy="110" rx="76" ry="7" fill="#0f172a" opacity="0.28" />
          <path d="M44 96 C46 78 62 66 84 62 L108 46 C124 41 150 43 166 56 L192 70 C204 75 206 86 204 96 Z" fill="#0d9488" />
          <path d="M88 64 L110 50 C124 46 146 48 160 58 L168 64 Z" fill="#e0f2fe" />
          <circle cx="78" cy="96" r="17" fill="#1e293b" />
          <circle cx="78" cy="96" r="9" fill="#94a3b8" />
          <circle cx="170" cy="96" r="17" fill="#1e293b" />
          <circle cx="170" cy="96" r="9" fill="#94a3b8" />
          {/* Leaf + Bolt emblem */}
          <path d="M126 74 L118 86 L126 86 L120 96" stroke="#fde047" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M174 34 Q194 12 204 34 Q188 46 174 34 Z" fill="#22c55e" />
        </g>
      )}

      {artKind === "modern-ev" && (
        <g>
          <rect width="240" height="140" rx="18" fill={`url(#${idPrefix}-sky)`} />
          <ellipse cx="120" cy="108" rx="92" ry="12" fill="#38bdf8" opacity="0.24" />
          <rect x="0" y="106" width="240" height="34" rx="10" fill="#334155" />
          <line x1="20" y1="122" x2="220" y2="122" stroke="#38bdf8" strokeWidth="3" strokeDasharray="24 16" opacity="0.8" />
          {/* Sleek futuristic EV concept silhouette */}
          <path d="M36 96 C40 76 58 62 86 56 C116 44 152 44 176 58 L206 74 C212 79 212 89 208 96 Z" fill="#5b46e8" />
          <path d="M36 96 C40 76 58 62 86 56 C116 44 152 44 176 58 L206 74 C212 79 212 89 208 96 Z" fill={`url(#${idPrefix}-body)`} />
          <path d="M78 60 C106 49 144 49 168 60 L152 68 L82 68 Z" fill="#bae6fd" opacity="0.92" />
          <rect x="64" y="88" width="114" height="4" rx="2" fill="#38bdf8" />
          <rect x="196" y="76" width="13" height="4" rx="2" fill="#e0f2fe" />
          <circle cx="74" cy="96" r="18" fill="#0f172a" />
          <circle cx="74" cy="96" r="11" fill="#6366f1" />
          <circle cx="74" cy="96" r="5" fill="#e0f2fe" />
          <circle cx="172" cy="96" r="18" fill="#0f172a" />
          <circle cx="172" cy="96" r="11" fill="#6366f1" />
          <circle cx="172" cy="96" r="5" fill="#e0f2fe" />
          {/* Clean charging bolt */}
          <circle cx="122" cy="24" r="16" fill="#ffffff" opacity="0.92" />
          <path d="M126 12 L115 26 L124 26 L118 37" stroke="#f59e0b" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {/* Rocket Evolution Scenes */}
      {(artKind === "fire-arrow" || artKind === "sputnik-rocket" || artKind === "saturn-v-1969" || artKind === "reusable-rocket") && (
        <g>
          <rect width="240" height="140" rx="18" fill={`url(#${idPrefix}-space)`} />
          <circle cx="38" cy="26" r="2.2" fill="#fef08a" />
          <circle cx="196" cy="22" r="2.6" fill="#ffffff" />
          <circle cx="178" cy="48" r="1.8" fill="#fde68a" />
          <circle cx="62" cy="56" r="1.6" fill="#dbeafe" />
          <circle cx="120" cy="96" r="34" fill={`url(#${idPrefix}-glow)`} />
          {/* Soft exhaust glow & plumes */}
          <polygon points="108,96 132,96 120,132" fill="#ff9a2e" opacity="0.92" />
          <polygon points="113,96 127,96 120,118" fill="#fff6b8" />
          {/* Layered rocket body styled per era */}
          {artKind === "saturn-v-1969" ? (
            <g>
              <polygon points="120,12 126,28 114,28" fill="#e2e8f0" />
              <rect x="111" y="28" width="18" height="22" rx="3" fill="#f8fafc" />
              <rect x="108" y="50" width="24" height="46" rx="2" fill="#f8fafc" />
              <rect x="108" y="60" width="24" height="10" fill="#111827" />
              <rect x="108" y="80" width="12" height="16" fill="#111827" />
              <polygon points="108,84 96,96 108,96" fill="#1f2937" />
              <polygon points="132,84 144,96 132,96" fill="#1f2937" />
            </g>
          ) : (
            <g>
              <path d="M120,16 Q135,34 134,54 L106,54 Q105,34 120,16 Z" fill={color} />
              <rect x="106" y="54" width="28" height="42" rx="3" fill="#f8fafc" />
              <rect x="106" y="64" width="28" height="8" fill={color} />
              <circle cx="120" cy="44" r="6" fill="#38bdf8" stroke="#ffffff" strokeWidth="2" />
              <polygon points="106,78 90,96 106,94" fill={color} />
              <polygon points="134,78 150,96 134,94" fill={color} />
            </g>
          )}
          <ellipse cx="120" cy="134" rx="52" ry="10" fill="#ffffff" opacity="0.28" />
        </g>
      )}

      {/* Trains */}
      {(artKind === "steam-1804" || artKind === "diesel-train" || artKind === "shinkansen-1964" || artKind === "whoosh-2023") && (
        <g>
          <rect width="240" height="140" rx="18" fill={`url(#${idPrefix}-sky)`} />
          <rect x="0" y="108" width="240" height="32" rx="10" fill="#64748b" />
          <rect x="0" y="104" width="240" height="5" fill="#cbd5e1" />
          {artKind === "steam-1804" ? (
            <g>
              <circle cx="158" cy="28" r="14" fill="#f1f5f9" opacity="0.9" />
              <circle cx="132" cy="20" r="16" fill="#e2e8f0" opacity="0.72" />
              <rect x="58" y="56" width="110" height="36" rx="8" fill="#1e293b" />
              <rect x="50" y="38" width="48" height="46" rx="5" fill="#dc2626" />
              <rect x="142" y="34" width="18" height="28" fill="#334155" />
              <circle cx="80" cy="96" r="14" fill="#dc2626" stroke="#f8fafc" strokeWidth="2.5" />
              <circle cx="122" cy="96" r="14" fill="#dc2626" stroke="#f8fafc" strokeWidth="2.5" />
              <circle cx="156" cy="98" r="11" fill="#dc2626" stroke="#f8fafc" strokeWidth="2.5" />
            </g>
          ) : (
            <g>
              <path d="M24 62 L152 62 Q196 62 216 92 L216 98 L24 98 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
              <rect x="24" y="82" width="190" height="8" fill={color} />
              <rect x="38" y="69" width="112" height="9" rx="4" fill="#0f172a" />
              <circle cx="68" cy="100" r="8" fill="#334155" />
              <circle cx="158" cy="100" r="8" fill="#334155" />
            </g>
          )}
        </g>
      )}

      {/* Other stories */}
      {!["benz-1886", "classic-petrol", "hybrid-car", "modern-ev", "fire-arrow", "sputnik-rocket", "saturn-v-1969", "reusable-rocket", "steam-1804", "diesel-train", "shinkansen-1964", "whoosh-2023"].includes(artKind) && (
        <g>
          <rect width="240" height="140" rx="18" fill={`url(#${idPrefix}-sky)`} />
          <circle cx="120" cy="70" r="42" fill={color} opacity="0.2" />
          <text x="120" y="86" textAnchor="middle" fontSize="52">
            {artKind.includes("bike") || artKind.includes("draisine") || artKind.includes("penny")
              ? "🚲"
              : artKind.includes("bus") || artKind.includes("omnibus")
                ? "🚌"
                : artKind.includes("ship") || artKind.includes("pinisi") || artKind.includes("canoe")
                  ? "⛵"
                  : artKind.includes("sub") || artKind.includes("turtle")
                    ? "🤿"
                    : artKind.includes("montgolfier")
                      ? "🎈"
                      : artKind.includes("wright") || artKind.includes("plane") || artKind.includes("jet") || artKind.includes("turboprop")
                        ? "✈️"
                        : artKind.includes("shuttle") || artKind.includes("iss")
                          ? "🛰️"
                          : artKind.includes("sojourner") || artKind.includes("perseverance")
                            ? "🤖"
                            : artKind.includes("nebula") || artKind.includes("stars")
                              ? "✨"
                              : artKind.includes("orbit") || artKind.includes("planet")
                                ? "🪐"
                                : artKind.includes("constellation")
                                  ? "⭐"
                                  : artKind.includes("telescope")
                                    ? "🔭"
                                    : artKind.includes("seed")
                                      ? "🌰"
                                      : artKind.includes("sprout")
                                        ? "🌱"
                                        : artKind.includes("bee")
                                          ? "🐝"
                                          : artKind.includes("fruit")
                                            ? "🍎"
                                            : artKind.includes("ocean")
                                              ? "🌊"
                                              : artKind.includes("coral")
                                                ? "🪸"
                                                : artKind.includes("whale")
                                                  ? "🐋"
                                                  : artKind.includes("moon")
                                                    ? "🌙"
                                                    : artKind.includes("glow")
                                                      ? "✨"
                                                      : artKind.includes("paw")
                                                        ? "🐾"
                                                        : "🌍"}
          </text>
        </g>
      )}
    </svg>
  );
}

export function EvolutionTimeline({ data, lang, activeVariant3d, onTriggerVariant }: Props) {
  return (
    <section className="evo-section" aria-label={data.heading}>
      <header className="evo-header">
        <div>
          <span className="evo-kicker">
            <Sparkles size={14} aria-hidden />
            {data.kind === "evolution"
              ? lang === "id"
                ? "Komik Evolusi & Sejarah"
                : "History & Evolution Comic"
              : lang === "id"
                ? "Cerita Bergambar"
                : "Picture Story"}
          </span>
          <h2>{data.heading}</h2>
          <p>{data.subtitle}</p>
        </div>
      </header>

      <div className="evo-grid">
        {data.stages.map((stage, idx) => {
          const isCurrent = Boolean(stage.variant3d && stage.variant3d === activeVariant3d);
          return (
            <article
              key={stage.id}
              className={`evo-card ${isCurrent ? "is-active-era" : ""}`}
              style={{ "--stage-color": stage.color } as React.CSSProperties}
            >
              <div className="evo-badge-row">
                <span className="evo-badge">{stage.eraBadge}</span>
                {isCurrent ? (
                  <span className="evo-active-pill">
                    {lang === "id" ? "Sedang tampil" : "Active 3D"}
                  </span>
                ) : (
                  idx < data.stages.length - 1 && (
                    <span className="evo-arrow" aria-hidden>
                      <ArrowRight size={15} />
                    </span>
                  )
                )}
              </div>

              <div className="evo-art-frame">
                <StageIllustrationSvg artKind={stage.artKind} color={stage.color} />
              </div>

              <h3>{stage.title}</h3>
              <p>{stage.caption}</p>

              {stage.variant3d && onTriggerVariant && (
                <button
                  type="button"
                  className="evo-try-3d-btn"
                  onClick={() => onTriggerVariant(stage.variant3d!)}
                >
                  <Box size={14} aria-hidden />
                  <span>
                    {stage.variant3d === "launch"
                      ? lang === "id"
                        ? "Luncurkan di 3D!"
                        : "Launch in 3D!"
                      : lang === "id"
                        ? "Lihat 3D Era Ini"
                        : "See in 3D"}
                  </span>
                </button>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
