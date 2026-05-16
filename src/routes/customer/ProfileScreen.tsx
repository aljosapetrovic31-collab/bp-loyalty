import { useEffect, useState } from 'react';
import TopBar from '../../components/TopBar';
import BottomNav from '../../components/BottomNav';
import { supabase, Transaction } from '../../lib/supabase';
import { useT, useI18n } from '../../lib/i18n';
import { useSession } from '../../lib/session';
import { formatDateTime, formatPoints, formatRsd, progressToNextReward } from '../../lib/format';

export default function ProfileScreen() {
  const t = useT();
  const { lang } = useI18n();
  const { profile, session, signOut } = useSession();
  const userId = session?.user?.id ?? null;
  const [points, setPoints] = useState<number | null>(null);
  const [txs, setTxs] = useState<Transaction[] | null>(null);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    (async () => {
      const [pointsRes, txRes] = await Promise.all([
        supabase.from('user_points').select('total_points').eq('user_id', userId).maybeSingle(),
        supabase
          .from('transactions')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(50)
      ]);
      if (cancelled) return;
      setPoints(((pointsRes.data?.total_points as number | undefined) ?? 0) | 0);
      setTxs(((txRes.data ?? []) as Transaction[]) ?? []);
    })();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const p = points ?? 0;
  const { toNext, fraction } = progressToNextReward(p);

  return (
    <div className="app">
      <TopBar />
      <main className="app-main">
        <h1 className="screen-title">{t('profile.title')}</h1>
        <p className="screen-sub">
          {t('profile.member')}: {profile?.full_name ?? ''}
        </p>

        <div className="card">
          <div className="points-hero">
            <div className="points-hero__value">{points === null ? '…' : formatPoints(p, lang)}</div>
            <div className="points-hero__label">{t('profile.points')}</div>
          </div>
          <div className="progress" aria-hidden="true">
            <div className="progress__bar" style={{ width: `${Math.min(100, fraction * 100)}%` }} />
          </div>
          <p className="muted center" style={{ marginTop: 10, fontSize: '0.88rem' }}>
            {formatPoints(toNext, lang)} {t('profile.toNextReward')}
          </p>
          <p className="muted" style={{ fontSize: '0.82rem', marginTop: 12 }}>
            {t('profile.rewardInfo')}
          </p>
        </div>

        <div className="spacer-md" />
        <h2>{t('profile.history')}</h2>
        <div className="card">
          {txs === null ? (
            <div className="loader-block">
              <span className="loader" />
            </div>
          ) : txs.length === 0 ? (
            <p className="muted center" style={{ margin: 0 }}>
              {t('profile.noHistory')}
            </p>
          ) : (
            <ul className="tx-list">
              {txs.map((tx) => {
                const isPlus = tx.points >= 0;
                return (
                  <li className="tx-list__item" key={tx.id}>
                    <div>
                      <div>{tx.kind === 'purchase' ? t('profile.purchase') : t('profile.adjust')}</div>
                      <div className="tx-list__date">{formatDateTime(tx.created_at, lang)}</div>
                      {tx.kind === 'purchase' && tx.amount_rsd > 0 && (
                        <div className="tx-list__date">{formatRsd(tx.amount_rsd, lang)}</div>
                      )}
                      {tx.note && <div className="tx-list__date">{tx.note}</div>}
                    </div>
                    <div className={`tx-list__amount ${isPlus ? 'tx-list__amount--plus' : 'tx-list__amount--minus'}`}>
                      {isPlus ? '+' : ''}
                      {formatPoints(tx.points, lang)}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="spacer-md" />
        <button className="btn btn--ghost" onClick={signOut}>
          {t('auth.logout')}
        </button>
      </main>
      <BottomNav />
    </div>
  );
}
