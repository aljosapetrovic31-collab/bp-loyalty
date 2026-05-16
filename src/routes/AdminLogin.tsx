import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useT } from '../lib/i18n';
import Field from '../components/Field';
import LogoSlot from '../components/LogoSlot';
import LanguageToggle from '../components/LanguageToggle';

export default function AdminLogin() {
  const t = useT();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { data, error: signInErr } = await supabase.auth.signInWithPassword({ email, password });
    if (signInErr || !data.user) {
      setLoading(false);
      setError(t('auth.invalidCredentials'));
      return;
    }
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .maybeSingle();
    setLoading(false);
    if (profile?.role !== 'admin') {
      await supabase.auth.signOut();
      setError(t('auth.notAdmin'));
      return;
    }
    navigate('/admin/scan', { replace: true });
  };

  return (
    <div className="app">
      <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '14px 20px 0' }}>
        <LanguageToggle />
      </div>
      <main className="app-main">
        <LogoSlot />
        <h1 className="center">{t('auth.adminLogin')}</h1>
        <p className="muted center">{t('auth.adminOnly')}</p>
        <div className="spacer-md" />
        <form onSubmit={onSubmit} className="card">
          {error && <div className="error-banner">{error}</div>}
          <Field
            label={t('auth.email')}
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Field
            label={t('auth.password')}
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button className="btn" type="submit" disabled={loading}>
            {loading ? <span className="loader" /> : t('auth.login')}
          </button>
        </form>
        <div className="spacer-md" />
        <p className="center" style={{ fontSize: '0.82rem' }}>
          <Link to="/login">← {t('auth.login')}</Link>
        </p>
      </main>
    </div>
  );
}
