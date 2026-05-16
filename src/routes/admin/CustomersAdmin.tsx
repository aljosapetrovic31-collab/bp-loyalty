import { useEffect, useMemo, useState } from 'react';
import { supabase, AdminCustomerRow, Transaction } from '../../lib/supabase';
import { useT, useI18n } from '../../lib/i18n';
import { formatDateTime, formatPoints, formatRsd } from '../../lib/format';

export default function CustomersAdmin() {
  const t = useT();
  const { lang } = useI18n();
  const [rows, setRows] = useState<AdminCustomerRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<AdminCustomerRow | null>(null);
  const [history, setHistory] = useState<Transaction[] | null>(null);
  const [delta, setDelta] = useState('');
  const [note, setNote] = useState('');
  const [adjusting, setAdjusting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase.rpc('list_customers');
    setLoading(false);
    if (error) {
      console.error(error);
      setError(t('common.error'));
      return;
    }
    setRows((data ?? []) as AdminCustomerRow[]);
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) => r.full_name.toLowerCase().includes(q) || r.email.toLowerCase().includes(q)
    );
  }, [rows, query]);

  const open = async (r: AdminCustomerRow) => {
    setSelected(r);
    setHistory(null);
    setDelta('');
    setNote('');
    const { data } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', r.id)
      .order('created_at', { ascending: false })
      .limit(100);
    setHistory(((data ?? []) as Transaction[]) ?? []);
  };

  const back = () => {
    setSelected(null);
    setHistory(null);
  };

  const applyAdjust = async () => {
    if (!selected) return;
    const d = Math.round(Number(delta));
    if (!Number.isFinite(d) || d === 0) {
      setError(t('common.error'));
      return;
    }
    setAdjusting(true);
    setError(null);
    const { error: rpcErr } = await supabase.rpc('adjust_points', {
      target_user: selected.id,
      delta: d,
      note: note.trim() || null
    });
    setAdjusting(false);
    if (rpcErr) {
      console.error(rpcErr);
      setError(t('common.error'));
      return;
    }
    setDelta('');
    setNote('');
    await Promise.all([load(), open({ ...selected })]);
  };

  if (selected) {
    const current = rows.find((r) => r.id === selected.id) ?? selected;
    return (
      <>
        <button className="btn btn--ghost btn--inline" onClick={back} style={{ marginBottom: 12 }}>
          ← {t('admin.back')}
        </button>
        <h1 className="screen-title">{current.full_name}</h1>
        <p className="screen-sub">{current.email}</p>

        {error && <div className="error-banner">{error}</div>}

        <div className="card">
          <div className="points-hero">
            <div className="points-hero__value">{formatPoints(current.total_points, lang)}</div>
            <div className="points-hero__label">{t('admin.totalPoints')}</div>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>{t('admin.adjustPoints')}</h3>
          <label className="field">
            <span className="field__label">{t('admin.adjustDelta')}</span>
            <input
              className="field__input"
              type="number"
              inputMode="numeric"
              step={1}
              value={delta}
              onChange={(e) => setDelta(e.target.value)}
              placeholder="+100 / -50"
            />
          </label>
          <label className="field">
            <span className="field__label">
              {t('admin.adjustNote')} <span className="muted">({t('common.optional')})</span>
            </span>
            <input
              className="field__input"
              type="text"
              maxLength={200}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </label>
          <button className="btn" onClick={applyAdjust} disabled={adjusting || !delta}>
            {adjusting ? <span className="loader" /> : t('admin.applyAdjust')}
          </button>
        </div>

        <div className="spacer-md" />
        <h2>{t('admin.customerHistory')}</h2>
        <div className="card">
          {history === null ? (
            <div className="loader-block">
              <span className="loader" />
            </div>
          ) : history.length === 0 ? (
            <p className="muted center" style={{ margin: 0 }}>
              {t('profile.noHistory')}
            </p>
          ) : (
            <ul className="tx-list">
              {history.map((tx) => {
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
      </>
    );
  }

  return (
    <>
      <h1 className="screen-title">{t('admin.customersTitle')}</h1>

      {error && <div className="error-banner">{error}</div>}

      <label className="field">
        <input
          className="field__input"
          type="search"
          placeholder={t('admin.searchCustomers')}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>

      {loading ? (
        <div className="loader-block">
          <span className="loader" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty">
          <div className="empty__title">{t('admin.noCustomers')}</div>
        </div>
      ) : (
        <div className="card" style={{ padding: 0 }}>
          <ul className="tx-list" style={{ padding: '0 16px' }}>
            {filtered.map((r) => (
              <li className="tx-list__item" key={r.id} style={{ cursor: 'pointer' }} onClick={() => open(r)}>
                <div>
                  <div style={{ fontWeight: 500 }}>{r.full_name || '—'}</div>
                  <div className="tx-list__date">{r.email}</div>
                </div>
                <div className="tx-list__amount tx-list__amount--plus">
                  {formatPoints(r.total_points, lang)}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
