import { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader, IScannerControls } from '@zxing/browser';
import { supabase } from '../../lib/supabase';
import { useT, useI18n } from '../../lib/i18n';
import { formatPoints, formatRsd } from '../../lib/format';

type ScannedCustomer = {
  id: string;
  full_name: string;
};

export default function ScannerScreen() {
  const t = useT();
  const { lang } = useI18n();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [customer, setCustomer] = useState<ScannedCustomer | null>(null);
  const [amount, setAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  const stopScanning = () => {
    controlsRef.current?.stop();
    controlsRef.current = null;
    setScanning(false);
  };

  useEffect(() => {
    return () => {
      controlsRef.current?.stop();
      controlsRef.current = null;
    };
  }, []);

  const startScanning = async () => {
    setError(null);
    setSuccess(null);
    setCustomer(null);
    setAmount('');
    try {
      const reader = new BrowserMultiFormatReader();
      const video = videoRef.current;
      if (!video) return;
      const controls = await reader.decodeFromVideoDevice(undefined, video, async (result, err, ctrl) => {
        if (result) {
          const text = result.getText().trim();
          ctrl.stop();
          controlsRef.current = null;
          setScanning(false);
          await handleScanned(text);
        }
      });
      controlsRef.current = controls;
      setScanning(true);
    } catch (e) {
      console.error(e);
      setError(t('admin.cameraDenied'));
      setScanning(false);
    }
  };

  const handleScanned = async (text: string) => {
    const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRe.test(text)) {
      setError(t('common.error'));
      return;
    }
    const { data, error: e } = await supabase
      .from('profiles')
      .select('id, full_name')
      .eq('id', text)
      .maybeSingle();
    if (e || !data) {
      setError(t('common.error'));
      return;
    }
    setCustomer({ id: data.id, full_name: data.full_name });
  };

  const submit = async () => {
    if (!customer) return;
    const amt = Math.round(Number(amount));
    if (!Number.isFinite(amt) || amt <= 0) {
      setError(t('common.error'));
      return;
    }
    setSubmitting(true);
    setError(null);
    const { data, error: rpcErr } = await supabase.rpc('credit_points', {
      target_user: customer.id,
      amount_rsd: amt
    });
    setSubmitting(false);
    if (rpcErr) {
      console.error(rpcErr);
      setError(t('admin.scanError'));
      return;
    }
    const points = (data as number | null) ?? amt;
    setSuccess(t('admin.scanSuccess', { points: formatPoints(points, lang) }));
    setCustomer(null);
    setAmount('');
  };

  const reset = () => {
    setCustomer(null);
    setAmount('');
    setError(null);
    setSuccess(null);
  };

  return (
    <>
      <h1 className="screen-title">{t('admin.scan')}</h1>
      <p className="screen-sub">{t('admin.scanInstr')}</p>

      {error && <div className="error-banner">{error}</div>}
      {success && <div className="success-banner">{success}</div>}

      <div className="scanner">
        <video ref={videoRef} playsInline muted />
        {scanning && <div className="scanner__overlay" />}
      </div>

      {!customer && (
        <>
          {scanning ? (
            <button className="btn btn--ghost" onClick={stopScanning}>
              {t('admin.cameraStop')}
            </button>
          ) : (
            <button className="btn" onClick={startScanning}>
              {t('admin.cameraStart')}
            </button>
          )}
        </>
      )}

      {customer && (
        <div className="card" style={{ marginTop: 14 }}>
          <div className="field__label">{t('admin.scanCustomer')}</div>
          <h3 style={{ margin: '0 0 12px' }}>{customer.full_name}</h3>

          <label className="field">
            <span className="field__label">{t('admin.scanAmount')}</span>
            <input
              className="field__input"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              autoFocus
            />
            {amount && Number(amount) > 0 && (
              <span className="field__hint">
                {formatRsd(Number(amount), lang)} = {formatPoints(Number(amount), lang)} {t('common.points')}
              </span>
            )}
          </label>

          <div className="row">
            <button className="btn btn--ghost" onClick={reset} disabled={submitting}>
              {t('admin.cancel')}
            </button>
            <button className="btn" onClick={submit} disabled={submitting || !amount}>
              {submitting ? <span className="loader" /> : t('admin.scanCredit')}
            </button>
          </div>
        </div>
      )}

      {success && !customer && !scanning && (
        <button className="btn" style={{ marginTop: 14 }} onClick={startScanning}>
          {t('admin.scanAgain')}
        </button>
      )}
    </>
  );
}
