import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import TopBar from '../../components/TopBar';
import BottomNav from '../../components/BottomNav';
import LogoSlot from '../../components/LogoSlot';
import { useSession } from '../../lib/session';
import { useT } from '../../lib/i18n';

const CACHE_KEY = 'bp.qrcache';

type Cached = { userId: string; dataUrl: string };

export default function QrScreen() {
  const t = useT();
  const { session, profile } = useSession();
  const userId = session?.user?.id ?? null;
  const [qr, setQr] = useState<string | null>(() => {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Cached;
      if (userId && parsed.userId === userId) return parsed.dataUrl;
      return null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    QRCode.toDataURL(userId, {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: 480,
      color: { dark: '#1f2a20', light: '#f3eedf' }
    })
      .then((dataUrl) => {
        if (cancelled) return;
        setQr(dataUrl);
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify({ userId, dataUrl } satisfies Cached));
        } catch {
          /* storage full or unavailable, ignore */
        }
      })
      .catch((e) => console.error('qr generate', e));
    return () => {
      cancelled = true;
    };
  }, [userId]);

  return (
    <div className="app">
      <TopBar />
      <main className="app-main">
        <h1 className="screen-title">{t('qr.title')}</h1>
        <p className="screen-sub">{t('qr.subtitle')}</p>

        <div className="qrcard">
          <LogoSlot size={88} />
          <div className="qrcard__header">{t('brand.full')}</div>
          <div className="qrcard__name">
            {t('qr.cardName')}: {profile?.full_name ?? ''}
          </div>
          {qr ? (
            <img src={qr} alt="QR" className="qrcard__image" />
          ) : (
            <div className="qrcard__image" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span className="loader" />
            </div>
          )}
          <div className="qrcard__id">{userId}</div>
        </div>
        <p className="muted center" style={{ marginTop: 16, fontSize: '0.85rem' }}>
          {t('qr.offline')}
        </p>
      </main>
      <BottomNav />
    </div>
  );
}
