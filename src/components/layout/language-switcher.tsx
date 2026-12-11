import { setLocale } from "@/app/actions/preferences";
import { getI18n } from "@/lib/i18n/server";
import { LanguageButton } from "./language-button";

/** Server-action form: sets the language cookie, then the whole layout re-renders in the new language/direction. */
export async function LanguageSwitcher() {
  const { locale, t } = await getI18n();
  const next = locale === "ar" ? "en" : "ar";

  return (
    <form action={setLocale.bind(null, next)}>
      <LanguageButton label={t.nav.switchLanguage} ariaLabel={t.nav.switchLanguageLabel} lang={next} />
    </form>
  );
}
