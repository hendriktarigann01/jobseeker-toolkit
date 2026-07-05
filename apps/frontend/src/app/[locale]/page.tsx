import { useTranslations } from "next-intl";

export default function HomePage() {
  const t = useTranslations("home");

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <h1 className="font-display text-4xl font-bold sm:text-6xl">{t("title")}</h1>
      <p className="mt-4 max-w-xl text-lg text-neutral-400">{t("subtitle")}</p>
    </main>
  );
}
