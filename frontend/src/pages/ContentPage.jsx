import { useTranslation } from "react-i18next";

export default function ContentPage({ pageKey }) {
  const { t } = useTranslation();

  return (
    <main className="min-h-[32rem] bg-surface px-5 py-16 sm:px-8 lg:px-12">
      <h2 className="font-heading text-h2 font-bold text-brand-primary">{t(`navigation.${pageKey}`)}</h2>
      <p className="mt-6 text-muted">{t("preparing")}</p>
    </main>
  );
}
