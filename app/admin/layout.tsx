import type { Metadata, Viewport } from "next";
import { getLocale } from "../i18n/config";
import { fontClassName } from "../i18n/fonts";
import "../globals.css";
import "./admin.css";

// A second root layout beside app/[locale]: the admin has its own <html>.
export const metadata: Metadata = {
  title: "Admin · Window of the World",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body className={fontClassName(getLocale("id").script)}>{children}</body>
    </html>
  );
}
