import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Btn } from '../components/ui';
import { EMAIL_RE } from '../../lib/utils';
import { isSupabaseConfigured } from '../../lib/supabase';
import { PageLoader } from '../../components/common/States';

export default function Login() {
  const { session, isAdmin, loading, signIn, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state ?? {}) as { from?: string; denied?: boolean };

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(state.denied ? 'This account does not have access to the admin dashboard.' : '');
  const [busy, setBusy] = useState(false);

  if (loading) return <PageLoader />;
  if (session && isAdmin) return <Navigate to={state.from?.startsWith('/admin') ? state.from : '/admin'} replace />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (!EMAIL_RE.test(email.trim())) return setError('Please enter a valid email address.');
    if (!password) return setError('Please enter your password.');
    setBusy(true);
    try {
      await signIn(email.trim(), password);
      navigate(state.from?.startsWith('/admin') ? state.from : '/admin', { replace: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setError(/invalid login/i.test(msg) ? 'Incorrect email or password.' : msg || 'Sign-in failed. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2">
      <div className="dark-surface relative hidden flex-col justify-between overflow-hidden bg-ink p-12 text-white lg:flex">
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:96px_100%]" />
        <div className="relative">
          <span className="font-display text-2xl font-bold">M.F.B LLC</span>
          <span className="ml-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/45">Business Solution</span>
        </div>
        <div className="relative max-w-md">
          <p className="text-[11px] font-semibold uppercase tracking-eyebrow text-white/45">Admin dashboard</p>
          <p className="mt-5 font-display text-4xl leading-tight">Manage leads and website content in one place.</p>
        </div>
        <p className="relative text-[12.5px] text-white/40">Authorized personnel only.</p>
      </div>

      <div className="flex flex-col justify-center px-6 py-12 sm:px-12">
        <div className="mx-auto w-full max-w-sm">
          <Link to="/" className="mb-12 inline-flex items-center gap-1.5 text-[13px] text-steel transition hover:text-ink">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to website
          </Link>
          <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-ink text-white">
            <Lock className="h-5 w-5" strokeWidth={1.8} />
          </span>
          <h1 className="mt-6 text-2xl font-semibold tracking-tight text-ink">Sign in</h1>
          <p className="mt-1.5 text-sm text-steel">Use your administrator email and password.</p>

          {!isSupabaseConfigured && (
            <div className="mt-6 rounded-lg border border-amber-700/20 bg-amber-50 p-3 text-[13px] text-amber-900">
              Supabase is not configured. Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to your environment.
            </div>
          )}

          {error && (
            <div role="alert" className="mt-6 rounded-lg border border-red-700/20 bg-red-50 p-3 text-[13px] text-red-800">
              {error}
              {session && !isAdmin && (
                <button onClick={() => void signOut()} className="ml-1 font-medium underline underline-offset-2">
                  Sign out
                </button>
              )}
            </div>
          )}

          <form onSubmit={onSubmit} className="mt-8 space-y-4" noValidate>
            <div>
              <label htmlFor="email" className="adm-label">
                Email
              </label>
              <input id="email" type="email" autoComplete="username" className="adm-input h-11" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div>
              <label htmlFor="password" className="adm-label">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                className="adm-input h-11"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Btn type="submit" loading={busy} className="h-11 w-full">
              Sign in
            </Btn>
          </form>
          <p className="mt-8 text-[12.5px] leading-relaxed text-steel">
            Accounts are created by the site owner. Forgot your password? Ask an administrator to send a reset link from Supabase.
          </p>
        </div>
      </div>
    </div>
  );
}
