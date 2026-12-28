/** English hub headings that read better than the bundled realm titles. */
export const HUB_TITLES: Record<string, { bundled: string; hub: string }> = {
  seeds: { bundled: "Seeds & Crop Science", hub: "Seeds & Vegetables" },
  planets: { bundled: "Planets & Solar System", hub: "Astronomy & Planets" },
};

/** The override applies only until an admin renames the realm. */
export function hubRealmTitle(realm: { slug: string; title: string }, localized: string, lang: string): string {
  const override = HUB_TITLES[realm.slug];
  return lang === "en" && override?.bundled === realm.title ? override.hub : localized;
}
