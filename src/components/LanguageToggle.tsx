import { useI18n } from '../lib/i18n';

export default function LanguageToggle() {
  const { lang, setLang, t } = useI18n();
  return (
    <div className="lang-toggle" role="group" aria-label="Language">
      <button
        type="button"
        className={`lang-toggle__btn ${lang === 'sr' ? 'lang-toggle__btn--active' : ''}`}
        onClick={() => setLang('sr')}
      >
        {t('lang.sr')}
      </button>
      <button
        type="button"
        className={`lang-toggle__btn ${lang === 'en' ? 'lang-toggle__btn--active' : ''}`}
        onClick={() => setLang('en')}
      >
        {t('lang.en')}
      </button>
    </div>
  );
}
