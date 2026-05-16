import { useEffect, useState } from 'react';
import { useT } from '../lib/i18n';

/*
 * LOGO SLOT — drop the real logo PNG at /public/logo.png.
 * Do NOT generate or substitute a logo. If /logo.png is missing,
 * an empty bordered slot is shown intentionally.
 */
export default function LogoSlot({ size = 140 }: { size?: number }) {
  const t = useT();
  const [hasLogo, setHasLogo] = useState<boolean | null>(null);

  useEffect(() => {
    const img = new Image();
    img.onload = () => setHasLogo(true);
    img.onerror = () => setHasLogo(false);
    img.src = '/logo.png';
  }, []);

  return (
    <div className="logoslot" style={{ width: size, height: size }} aria-label="Logo">
      {hasLogo ? <img src="/logo.png" alt="BP Lov i Ribolov" /> : <span>{t('logo.placeholder')}</span>}
    </div>
  );
}
