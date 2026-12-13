import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnatomyApp } from "../../components/AnatomyApp";
import { getDictionary } from "../../i18n/dictionaries";
import { getLocale, isLocale } from "../../i18n/config";

export const metadata: Metadata = {
  title: "Window of the World — Human Anatomy",
  description: "Explore 9 human organs in interactive 3D with cross-sections, key facts, and labelling quizzes.",
};

export default async function AnatomyPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ organ?: string; specimen?: string }>;
}) {
  const [{ locale }, { organ, specimen }] = await Promise.all([params, searchParams]);
  if (!isLocale(locale)) notFound();
  const dictionary = await getDictionary(locale);
  return (
    <AnatomyApp
      locale={getLocale(locale)}
      dictionary={dictionary}
      initialOrganId={organ ?? specimen}
    />
  );
}
