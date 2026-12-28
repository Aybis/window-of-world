/** Seeding keeps rows already in the database (admin edits) unless asked to overwrite them. */
export function seedMode(argv: string[]): "insert" | "overwrite" {
  return argv.includes("--overwrite") ? "overwrite" : "insert";
}
