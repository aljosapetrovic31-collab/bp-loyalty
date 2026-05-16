import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useT } from '../lib/i18n';
import Field from '../components/Field';
import LogoSlot from '../components/LogoSlot';
import LanguageToggle from '../components/LanguageToggle';

export default function Register() {
  const t = useT();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } }
    });
    if (error || !data.user) {
      setLoading(false);
      setError(t('auth.registerError'));
      return;
    }
    // Profile row is created by a database trigger (handle_new_user). Just ensure name is saved.
    await supabase.from('profiles').upsert({ id: data.user.id, full_name: fullName });

    if (!data.session) {
      // Email confirmation may be required depending on Supabase settings;
      // attempt direct sign-in for the common case where confirmations are off.
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) {
        setLoading(false);
        navigate('/login', { replace: true });
        return;
      }
    }
    setLoading(false);
    navigate('/qr', { replace: true });
  };

  return (
    <div className="app">
      <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '14px 20px 0' }}>
        <LanguageToggle />
      </div>
      <main className="app-main">
        <LogoSlot />
        <h1 className="center">{t('auth.register')}</h1>
        <p className="muted center">{t('auth.registerSub')}</p>
        <div className="spacer-md" />
        <form onSubmit={onSubmit} className="card">
          {error && <div className="error-banner">{error}</div>}
          <Field
            label={t('auth.fullName')}
            type="text"
            autoComplete="name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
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
            autoComplete="new-password"
            minLength={6}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button className="btn" type="submit" disabled={loading}>
            {loading ? <span className="loader" /> : t('auth.createAccount')}
          </button>
        </form>
        <div className="spacer-md" />
        <p className="center muted">
          {t('auth.hasAccount')} <Link to="/login">{t('auth.goToLogin')}</Link>
        </p>
      </main>
    </div>
  );
}
