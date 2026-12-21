import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, ChevronDown, GraduationCap, Landmark,
  Menu, Plus, ReceiptText, School, X,
} from 'lucide-react';
import { motion, useMotionValue, useSpring, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { modules, Platform } from './Platform';
import { DemoRequest } from './DemoRequest';
import { CampusLine } from './CampusLine';
import { Testimonials } from './Testimonials';
import { openPreview, previewSchoolName } from '../../demo/session';
import { original, sampleSchool } from './preview';
import { Devices, FeatureGallery } from './Showcase';
import './vidyut.css';
import './showcase.css';
import './viewport.css';

const roles = [
  [Landmark, 'Principals', 'Compare attendance across classes and review daily collections before the first staff meeting.'],
  [GraduationCap, 'Teachers', 'Mark the whole class in a few taps and let families know when a student is absent.'],
  [ReceiptText, 'Office staff', 'Find a student’s balance, record a payment and print a receipt while the parent is at your desk.'],
] as const;

const questions = [
  ['How do we get started with Vidyut?', 'Book a demo to walk through your school’s daily routine with our team. During setup, your school gets its own institution code for signing in.'],
  ['Can we choose what each staff member sees?', 'Yes. Administrators can give teachers, office staff and accounts teams access to the parts of Vidyut they use.'],
  ['Do parents need to install an app?', 'No. Parents receive updates by SMS on their registered mobile number. School logins are for administrators and staff.'],
  ['Which payments can we record?', 'Your team can record cash, UPI, cheque and bank transfer payments, track outstanding balances and print numbered receipts.'],
  ['How much does Vidyut cost?', 'Pricing is quoted for your school. Share your school details when you book a demo to get a quote from the team.'],
];

function DemoLink() {
  const reduced = useReducedMotion();
  const dx = useMotionValue(0);
  const dy = useMotionValue(0);
  const x = useSpring(dx, { stiffness: 280, damping: 22 });
  const y = useSpring(dy, { stiffness: 280, damping: 22 });
  return (
    <motion.a href="#book-demo" className="vh-demo" style={reduced ? undefined : { x, y }}
      onPointerMove={event => {
        if (reduced || event.pointerType !== 'mouse') return;
        const box = event.currentTarget.getBoundingClientRect();
        dx.set((event.clientX - box.left - box.width / 2) * .09);
        dy.set((event.clientY - box.top - box.height / 2) * .16);
      }}
      onPointerLeave={() => { dx.set(0); dy.set(0); }}>
      Book a demo <ArrowRight size={19} />
    </motion.a>
  );
}

function Wordmark({ darkInk = false }: { darkInk?: boolean }) {
  return <a href="#home" aria-label="Vidyut home"><img className="vh-logo" src={darkInk ? '/vidyut-wordmark.png' : '/vidyut-wordmark-white.png'} alt="Vidyut" /></a>;
}

function Header({ selectModule }: { selectModule: (index: number) => void }) {
  const [menu, setMenu] = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const platform = useRef<HTMLButtonElement>(null);
  const close = () => { setMenu(false); setDropdown(false); };

  useEffect(() => {
    if (!menu && !dropdown) return;
    if (menu && document.activeElement === toggle.current) {
      header.current?.querySelector<HTMLAnchorElement>('nav a')?.focus();
    }
    const outside = (event: Event) => {
      if (!header.current?.contains(event.target as Node)) close();
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (dropdown) {
        setDropdown(false);
        platform.current?.focus();
      } else {
        setMenu(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [dropdown, menu]);

  return (
    <header ref={header} className="vh-header" data-open={menu}
      onClick={event => { if ((event.target as Element).closest('a')) close(); }}>
      <Wordmark darkInk />
      <nav className="vh-nav" id="vh-nav" aria-label="Main" data-lenis-prevent={menu ? '' : undefined}>
        <a href="#platform" className="vh-current">Live preview</a>
        <div className="vh-dropdown">
          <button ref={platform} aria-expanded={dropdown} aria-controls="vh-features" onClick={() => setDropdown(!dropdown)}>
            Platform <ChevronDown size={15} />
          </button>
          <div id="vh-features" hidden={!dropdown}>
            <a href="#devices"><School size={17} />Device previews</a>
            <a href="#features"><Landmark size={17} />Feature gallery</a>
            {modules.map(({ name, icon: Icon }, index) => (
              <a key={name} href="#platform" onClick={() => selectModule(index)}><Icon size={17} />{name}</a>
            ))}
          </div>
        </div>
        <a href="#people">Who it’s for</a>
        <a href="#testimonials">Testimonials</a>
        <a href="#faq">FAQs</a>
        <Link className="vh-mobile-login" to="/login" target="_blank" rel="noopener noreferrer">Login <ArrowUpRight size={16} /></Link>
      </nav>
      <div className="vh-access">
        <Link to="/login" target="_blank" rel="noopener noreferrer">Login <ArrowUpRight size={16} /></Link>
        <DemoLink />
        <button ref={toggle} className="vh-menu" aria-expanded={menu} aria-controls="vh-nav"
          aria-label={menu ? 'Close menu' : 'Open menu'} onClick={() => { setMenu(!menu); setDropdown(false); }}>
          {menu ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}

function Hero({ selectModule, onPreview }: {
  selectModule: (index: number) => void;
  onPreview: (school: string) => void;
}) {
  const [draft, setDraft] = useState(previewSchoolName);
  const hero = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '4%']);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.09]);
  const opacity = useTransform(scrollYProgress, [0, .75], [1, .24]);

  return (
    <section className="vh-hero" id="home" ref={hero} aria-labelledby="vh-title">
      <div className="vh-arch">
        <svg className="vh-sun" viewBox="0 0 120 120" aria-hidden="true" fill="none" stroke="currentColor">
          {Array.from({ length: 48 }, (_, i) => (
            <path key={i} transform={`rotate(${i * 7.5} 60 60)`} d={i % 2 ? 'M60 18V32' : 'M60 4V32'} />
          ))}
          <circle cx="60" cy="60" r="23" />
          <circle cx="60" cy="60" r="19" />
        </svg>
        <div className="vh-scenes">
          <motion.img src="/images/arrival.jpg" alt="A student walks through the school gates in the morning light."
            className="vh-scene" fetchPriority="high" style={reduced ? undefined : { y, scale, opacity }} />
          {!reduced && (
            <motion.div className="vh-sunlight" aria-hidden="true" style={{ opacity, y }}>
              {Array.from({ length: 22 }, (_, i) => (
                <i key={i} style={{
                  left: `${(i * 37) % 100}%`, top: `${(i * 23) % 100}%`,
                  animationDelay: `-${i * 1.37}s`, animationDuration: `${8 + i % 7}s`,
                }} />
              ))}
            </motion.div>
          )}
        </div>
      </div>
      <Header selectModule={selectModule} />
      <div className="vh-intro">
        <div className="vh-label">School operating system</div>
        <div className="vh-copy">
          <h1 id="vh-title">Schools,<br /><em>made simpler.
            <svg className="vh-stroke" viewBox="0 0 270 26" fill="currentColor" aria-hidden="true">
              <path d="M2 22Q115 -9 267 10Q135 1 9 25Z" />
            </svg>
          </em></h1>
          <p>Attendance, fees and parent updates in one place. Give your team more time for students.</p>
        </div>
        <div className="vh-experience">
          <form onSubmit={event => {
            event.preventDefault();
            onPreview(draft.trim());
          }}>
            <label htmlFor="vh-school-name"><School size={20} /><span className="sr-only">Your school name</span></label>
            <input id="vh-school-name" value={draft} placeholder="Enter your school name" autoComplete="organization"
              maxLength={160} onChange={e => setDraft(e.target.value)} />
            <button type="submit" title="Explore the admin dashboard with sample data">Preview <ArrowRight size={18} /></button>
          </form>
          <div className="vh-actions">
            <a href="#platform" className="vh-explore">Quick tour <ArrowDown size={16} /></a>
            <a href="#book-demo">Book a demo <ArrowUpRight size={16} /></a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Daylight({ photo }: { photo: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: frame, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);
  const scale = useTransform(scrollYProgress, [0, .65, 1], [1.23, 1.08, 1.17]);

  return (
    <div className="vh-daylight" ref={frame} aria-hidden="true">
      <motion.img src={`/images/${photo}.jpg`} alt="" loading="lazy" style={reduced ? undefined : { y, scale }} />
    </div>
  );
}

function People() {
  const reduced = useReducedMotion();
  return (
    <section className="vh-people" id="people">
      <Daylight photo="classroom" />
      <div className="vh-label">Who it’s for</div>
      <h2>For every role<br /><em>in your school.</em></h2>
      <dl>
        {roles.map(([Icon, name, copy]) => (
          <motion.div key={name} initial={reduced ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .15 }}
            transition={{ duration: .7, ease: [0.2, 0.7, 0.25, 1] }}>
            <dt><Icon size={19} strokeWidth={1.5} aria-hidden="true" />{name}</dt>
            <dd>{copy}</dd>
          </motion.div>
        ))}
      </dl>
    </section>
  );
}

export function VidyutHome() {
  const [moduleIndex, selectModule] = useState(1);
  const [school] = useState(previewSchoolName);
  const [attendance, setAttendance] = useState(original);
  const preview = {
    school: school || sampleSchool,
    attendance,
    markAttendance: (index: number, status: string) => {
      setAttendance(current => current.map((value, i) => i === index ? status : value));
    },
  };
  const reduced = useReducedMotion();

  useEffect(() => {
    // Let native anchor navigation run normally after the initial route mount.
    const anchor = window.location.hash.slice(1);
    if (anchor) document.getElementById(anchor)?.scrollIntoView({ behavior: 'instant' });
  }, []);

  useEffect(() => {
    const wheel = window.matchMedia('(any-pointer: fine) and (prefers-reduced-motion: no-preference)');
    let scroll: Lenis | undefined;
    function configure() {
      scroll?.destroy();
      scroll = wheel.matches ? new Lenis({
        autoRaf: true,
        lerp: .11,
        syncTouch: false,
        stopInertiaOnNavigate: true,
      }) : undefined;
    }
    function interrupt() {
      if (scroll?.isScrolling === 'smooth') scroll.reset();
    }
    configure();
    wheel.addEventListener('change', configure);
    window.addEventListener('pointerdown', interrupt);
    window.addEventListener('keydown', interrupt);
    return () => {
      wheel.removeEventListener('change', configure);
      window.removeEventListener('pointerdown', interrupt);
      window.removeEventListener('keydown', interrupt);
      scroll?.destroy();
    };
  }, []);

  return (
    <div className="vh">
      <main>
        <Hero selectModule={selectModule} onPreview={openPreview} />
        <Platform {...preview} active={moduleIndex} onSelect={selectModule} reset={() => setAttendance(original)}
          onEdit={() => {
            const field = document.getElementById('vh-school-name') as HTMLInputElement;
            field.focus({ preventScroll: true });
            field.select();
            field.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'center' });
          }} />
        <Devices {...preview} />
        <FeatureGallery {...preview} />
        <People />
        <Testimonials />
        <section className="vh-faq" id="faq">
          <div>
            <div className="vh-label">FAQs</div>
            <h2>Good to <em>know.</em></h2>
          </div>
          <div>
            {questions.map(([question, answer]) => (
              <motion.details key={question} initial={reduced ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ duration: .55, ease: 'easeOut' }}>
                <summary>{question}<Plus size={20} /></summary>
                <p>{answer}</p>
              </motion.details>
            ))}
          </div>
        </section>
        <section className="vh-end" id="book-demo" tabIndex={-1} aria-labelledby="vh-demo-title">
          <Daylight photo="home-time" />
          <DemoRequest school={school} />
        </section>
      </main>
      <div className="vh-signature">
        <motion.svg viewBox="0 0 1240 280" fill="currentColor" role="img" aria-label="Vidyut"
          initial={reduced ? false : { opacity: 0, y: 25, clipPath: 'inset(0 100% 0 0)' }}
          whileInView={{ opacity: 1, y: 0, clipPath: 'inset(0 0% 0 0)' }}
          transition={{ duration: 1.15, ease: [.2,.68,.18,1] }} viewport={{ once: true }}>
          <path d="M0 0Q73 0 106 80L180 249L263 44H280L187 274H157L66 72Q39 11 0 10Z" />
          <path d="M306 44H346V274H306Z" />
          <path fillRule="evenodd" d="M390 44H460Q596 44 596 159Q596 274 460 274H390ZM430 58V260H459Q553 260 553 159Q553 58 459 58Z" />
          <path d="M577 44H623L703 170L778 44H796L717 183V274H677V183Z" />
          <path d="M820 44H860V178Q860 263 931 263Q999 263 999 180V44H1015V180Q1015 278 925 278Q820 278 820 180Z" />
          <path d="M1041 44H1240V90Q1227 58 1187 58H1161V274H1121V58H1094Q1053 58 1041 90Z" />
        </motion.svg>
        <CampusLine />
      </div>
      <footer className="vh-footer">
        <small>© {new Date().getFullYear()} PSSR Technologies</small>
        <Link to="/login" target="_blank" rel="noopener noreferrer">Login <ArrowUpRight size={16} /></Link>
        <a href="#home">Back to top <ArrowUp size={16} /></a>
      </footer>
    </div>
  );
}
