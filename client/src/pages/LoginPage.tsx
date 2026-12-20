import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, CircleHelp, UserRound, LockKeyhole, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ThemeToggle } from '../components/ThemeToggle';
import './login.css';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      const portal = await login(String(fields.get('email')), String(fields.get('password')));
      if (portal) {
        navigate('/' + portal + '/dashboard', { replace: true });
        return;
      }
      setError('Check your login ID and password.');
    } catch (err: any) {
      setError(err.response?.status === 401 ? 'Check your login ID and password.'
        : err.response?.status === 429 ? 'Too many attempts. Please try again later.'
        : 'Couldn’t connect to Vidyut. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="direct-login">
      <header><ThemeToggle compact /></header>
      <section aria-label="Vidyut sign in">
        <div className="login-brand">
          <svg viewBox="0 0 120 96" aria-hidden="true">
            <defs>
              <g id="vidyut-laurel">
                <path d="M63 87Q14 78 20 34" fill="none" stroke="currentColor" />
                <path d="M20 40Q11 30 24 17Q26 29 20 40M20 50Q8 47 7 31Q18 38 20 50
                  M21 52Q18 41 31 32Q30 45 21 52M25 62Q12 61 6 46Q19 50 25 62
                  M27 63Q21 52 34 44Q34 55 27 63M34 74Q19 74 12 61Q26 62 34 74
                  M35 73Q25 64 37 56Q40 66 35 73M47 82Q32 88 22 76Q36 73 47 82
                  M47 81Q36 77 41 65Q49 71 47 81M58 86Q51 94 36 89Q45 82 58 86" />
              </g>
            </defs>
            <use href="#vidyut-laurel" />
            <use href="#vidyut-laurel" transform="translate(120) scale(-1 1)" />
            <path d="M60 3Q61 13 69 14Q61 15 60 25Q59 15 51 14Q59 13 60 3M44 11l2 4-2 4-2-4zM76 11l2 4-2 4-2-4z" />
            <path d="M32 26C42 26 46 30 50 39L62 64L77 31H82L61 77H59L40 37Q36 28 32 26" />
          </svg>
          <img src="/vidyut-wordmark-white.png" alt="Vidyut" />
        </div>
        <form onSubmit={submit}>
          <h1><span>School portal</span></h1>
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
            {error && <p role="alert">{error}</p>}
            <button type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} <ArrowRight size={18} /></button>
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
