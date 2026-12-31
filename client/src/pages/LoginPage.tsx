import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, CircleHelp, UserRound, LockKeyhole, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { prepareLogin } from '../services/loginReady';
import { ThemeToggle } from '../components/ThemeToggle';
import './login.css';

export function LoginPage() {
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [waiting, setWaiting] = useState(false);

  useEffect(() => {
    // Start loading while the user types. Submit will recheck on failure.
    void prepareLogin().catch(() => {});
  }, []);

  useEffect(() => {
    if (!busy) return;
    const timer = window.setTimeout(() => setWaiting(true), 3500);
    return () => window.clearTimeout(timer);
  }, [busy]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || isLoading) return;
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      const portal = await login(String(fields.get('email')), String(fields.get('password')), fields.has('remember'));
      if (portal) {
        navigate('/' + portal + '/dashboard', { replace: true });
        return;
      }
      setError('Check your login ID and password.');
    } catch (err: any) {
      setError(err.response?.status === 401 ? 'Check your login ID and password. If you use a shared phone number, enter your assigned Login ID.'
        : err.response?.status === 429 ? 'Too many attempts. Please try again later.'
        : 'Vidyut is temporarily unavailable. Try again shortly with the same password.');
    } finally {
      setBusy(false);
      setWaiting(false);
    }
  }

  return (
    <main className="direct-login">
      <header><ThemeToggle compact /></header>
      <div className="login-brand">
        <img src="/vidyut-wordmark-white.png" alt="Vidyut" />
        <p>Schools,<br /><em>made simpler.</em></p>
        <small>Built by PSSR Technologies</small>
      </div>
      <section aria-label="Vidyut sign in">
        <form onSubmit={submit}>
          <div className="login-intro">
            <span>School portal</span>
            <h1>Welcome back</h1>
            <p>Sign in with your Vidyut account.</p>
          </div>
          <div className="login-fields">
            <label htmlFor="login-id">Login ID</label>
            <div className="login-field">
              <UserRound size={18} />
              <input id="login-id" name="email" autoComplete="username" autoCapitalize="none" spellCheck={false}
                placeholder="Username, email or phone" required />
            </div>
            <label htmlFor="login-password">Password</label>
            <div className="login-field">
              <LockKeyhole size={17} />
              <input id="login-password" name="password" type={show ? 'text' : 'password'}
                autoComplete="current-password" required placeholder="Enter your password" />
              <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <label className="login-remember">
              <input type="checkbox" name="remember" />
              Remember me for 1 month
            </label>
            {error && <p role="alert">{error}</p>}
            <button type="submit" disabled={busy || isLoading} aria-live="polite">
              {isLoading ? 'Checking your session…' : waiting ? 'Connecting to Vidyut…' : busy ? 'Signing in…' : 'Sign in to Vidyut'} <ArrowRight size={18} />
            </button>
            <details>
              <summary><CircleHelp size={16} />Need help signing in?<ChevronDown size={15} /></summary>
              <p>Use the ID assigned to your account. Staff can also use an employee ID. If you’ve forgotten your password, contact your administrator.</p>
            </details>
          </div>
        </form>
      </section>
    </main>
  );
}

export default LoginPage;
