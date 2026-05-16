import { useT } from '../lib/i18n';
import BrandMark from './BrandMark';
import LanguageToggle from './LanguageToggle';

export default function TopBar({ subtitle }: { subtitle?: string }) {
  const t = useT();
  return (
    <header className="topbar">
      <div className="topbar__brand">
        <BrandMark size={26} />
        <span>
          {t('brand.name')}
          <small>{subtitle ?? t('brand.tagline')}</small>
        </span>
      </div>
      <LanguageToggle />
    </header>
  );
}
