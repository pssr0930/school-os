import { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowLeft, ArrowRight, BarChart3, Check, CheckCheck, ClipboardCheck, CreditCard,
  GraduationCap, LayoutDashboard, MessageSquareText, ReceiptText, School, Settings, Users,
} from 'lucide-react';
import { amount, attendanceCount, initials, paid, students, termFee, totalFees, type PreviewProps } from './preview';

type Snapshot = Pick<PreviewProps, 'school' | 'attendance'>;

function Overview({ school, attendance }: Snapshot) {
  const present = attendanceCount(attendance);
  const percentage = Math.round(present / students.length * 100);
  return (
    <div className="vs-overview">
      <aside>
        <img alt="" src="/vidyut-wordmark-white.png" />
        {[LayoutDashboard, Users, ClipboardCheck, CreditCard, MessageSquareText, Settings].map((Icon, i) =>
          <div key={i}><Icon />{['Dashboard', 'Students', 'Attendance', 'Payments', 'SMS', 'Settings'][i]}</div>)}
      </aside>
      <div>
        <b><School /><span>{school}</span></b>
        <div className="vs-banner">School <i>overview</i></div>
        <div className="vs-counts">
          <div>Students<strong>{students.length}</strong></div>
          <div>In class<strong>{present}</strong></div>
          <div>Term fees paid<strong>{amount(paid)}</strong></div>
        </div>
        <div className="vs-panels">
          <div><b>Attendance</b>
            <div className="vs-donut" style={{ background: 'conic-gradient(#ffca76 ' + percentage + '%, #284445 0)' }}>
              <span>{percentage}%</span>
            </div>
          </div>
          <div>
            <b>Fee collection</b>
            {students.map(s => <div key={s.registration}>{s.name.split(' ')[0]}
              <span><i style={{ width: s.paid / termFee * 100 + '%' }} /></span>
            </div>)}
          </div>
        </div>
      </div>
    </div>
  );
}

function Register({ school, attendance }: Snapshot) {
  return (
    <div className="vs-register">
      <b><School /><span>{school}</span></b>
      <div className="vs-banner">Staff <i>portal</i></div>
      <b>Class VII B <small>Attendance</small></b>
      {students.map((s, i) => <div className="vs-row" key={s.registration}>
        <span>{initials(s.name)}</span>{s.name}<small data-status={attendance[i]}>{attendance[i]}</small>
      </div>)}
    </div>
  );
}

function Phone({ school }: { school: string }) {
  return (
    <div className="vs-phone-ui">
      <img src="/vidyut-wordmark-white.png" alt="" />
      <b><span>{school}</span></b>
      <div className="vs-banner">Quick <i>access</i></div>
      <div>
        {[BarChart3, GraduationCap, ClipboardCheck, ReceiptText, CreditCard, MessageSquareText].map((Icon, i) =>
          <div key={i}><Icon />{['Analytics', 'Students', 'Attendance', 'Fee details', 'Payments', 'Bulk SMS'][i]}</div>)}
      </div>
    </div>
  );
}

const devices = ['All', 'Laptop', 'Tablet', 'Phone'] as const;

export function Devices({ school, attendance }: Snapshot) {
  const [focus, setFocus] = useState<typeof devices[number]>('All');
  const wide = focus === 'All';
  const stage = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: stage, offset: ['start end', 'end start'] });
  const scale = useTransform(scrollYProgress, [0, .25, .5, .8], [.82, .96, 1, 1.03]);
  const rotateX = useTransform(scrollYProgress, [0, .52, 1], [14, 0, -5]);
  const rotateY = useTransform(scrollYProgress, [.14, .54, .88], [-10, 0, 6]);
  const left = useTransform(scrollYProgress, [.18, .51], ['35%', '0%']);
  const right = useTransform(scrollYProgress, [.18, .51], ['-60%', '0%']);
  return (
    <section className="vs-devices" ref={stage} id="devices" aria-labelledby="vs-device-title">
      <div className="vh-label">Vidyut on every screen</div>
      <h2 id="vs-device-title">Every device. <em>One Vidyut.</em></h2>
      <div className="vs-device-picker" role="group" aria-label="Focus on a device">
        {devices.map(device => (
          <button key={device} aria-pressed={focus === device} onClick={() => setFocus(device)}>{device}</button>
        ))}
      </div>
      <div className="vs-set" data-focus={focus} role="img"
        aria-label={wide ? `Sample dashboard for ${school} on a laptop, staff register on a tablet and quick access on a phone.` : `${school} · ${focus} preview`}>
        <motion.div className="vs-stage" aria-hidden="true" style={reduced || !wide ? undefined : { scale, rotateX, rotateY }}>
          <div className="vs-laptop"><Overview school={school} attendance={attendance} /></div>
          <motion.div className="vs-tablet" style={reduced || !wide ? undefined : { x: left }}>
            <Register school={school} attendance={attendance} />
          </motion.div>
          <motion.div className="vs-phone" style={reduced || !wide ? undefined : { x: right }}>
            <Phone school={school} />
          </motion.div>
        </motion.div>
      </div>
      <p>Sample workspace <span>·</span> <strong title={school}>{school}</strong></p>
    </section>
  );
}

const features = [
  { name: 'Attendance', icon: ClipboardCheck, title: 'Update a register.', copy: 'Change a status here and see the class total update across the preview.' },
  { name: 'Payments', icon: ReceiptText, title: 'Check a receipt.', copy: 'Choose a student to see their term payment and remaining balance.' },
  { name: 'Analytics', icon: BarChart3, title: 'See the numbers.', copy: 'Switch between the attendance and fee breakdowns for Class VII B.' },
  { name: 'Parent SMS', icon: MessageSquareText, title: 'Preview a message.', copy: 'Pick a template to see what a parent would receive. No SMS is sent.' },
];

function Breakdown({ attendance }: Pick<Snapshot, 'attendance'>) {
  const [fees, setFees] = useState(false);
  const present = attendanceCount(attendance);
  const total = fees ? totalFees : students.length;
  const current = fees ? paid : present;
  const percentage = Math.round(current / total * 100);
  const format = (n: number) => fees ? amount(n) : n;
  return (
    <>
      <div className="vs-toggle">
        <button aria-pressed={!fees} onClick={() => setFees(false)}>Attendance</button>
        <button aria-pressed={fees} onClick={() => setFees(true)}>Fees</button>
      </div>
      <div className="vs-breakdown" aria-live="polite">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="42" />
          <circle cx="50" cy="50" r="42" pathLength="100" strokeDasharray="100" strokeDashoffset={100 - percentage} />
        </svg>
        <strong>{percentage}%</strong>
        <dl>
          <dt>{fees ? 'Collected' : 'In class'}</dt><dd>{format(current)}</dd>
          <dt>{fees ? 'Due' : 'Absent'}</dt><dd>{format(total - current)}</dd>
        </dl>
      </div>
    </>
  );
}

function Receipt() {
  const [index, setIndex] = useState(1);
  const student = students[index];
  return (
    <div className="vs-receipt">
      <select aria-label="Receipt for student" value={index} onChange={e => setIndex(Number(e.target.value))}>
        {students.map((s, i) => <option key={s.registration} value={i}>{s.name}</option>)}
      </select>
      <div key={index} aria-live="polite">
        <p>Term fee <b>{amount(termFee)}</b></p>
        <p>Payment received <b>{amount(student.paid)}</b></p>
        <p>Balance <b>{amount(termFee - student.paid)}</b></p>
        <small><Check size={14} /> Receipt · {student.registration}</small>
      </div>
    </div>
  );
}

function Message({ school }: Pick<Snapshot, 'school'>) {
  const [fees, setFees] = useState(true);
  return (
    <>
      <div className="vs-toggle">
        <button aria-pressed={fees} onClick={() => setFees(true)}>Payment</button>
        <button aria-pressed={!fees} onClick={() => setFees(false)}>Meeting</button>
      </div>
      <div className="vs-bubble" key={String(fees)} aria-live="polite">
        <b>{school}</b>
        {fees ? 'We received ₹6,000 towards Kabir’s term fee. The remaining balance is ₹6,000.'
          : 'Dear parent, please join us for the Class VII B parent meeting on Friday at 3 pm.'}
        <small>SMS preview <CheckCheck size={15} /></small>
      </div>
    </>
  );
}

export function FeatureGallery({ school, attendance, markAttendance }: PreviewProps) {
  const track = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: track, offset: ['start end', 'center center'] });
  const zoom = useTransform(scrollYProgress, [0, .94], [.9, 1]);
  const tilt = useTransform(scrollYProgress, [0, .94], [8, 0]);
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  function move(index: number) {
    const row = track.current;
    if (!row || !row.children[index]) return;
    const item = row.children[index] as HTMLElement;
    row.scrollTo({ left: item.offsetLeft - (row.clientWidth - item.clientWidth) / 2, behavior: reduced ? 'instant' : 'smooth' });
  }
  function sync() {
    const row = track.current!;
    const width = (row.children[1] as HTMLElement).offsetLeft - (row.children[0] as HTMLElement).offsetLeft;
    if (!width) return;
    setActive(Math.min(features.length - 1, Math.max(0, Math.round(row.scrollLeft / width))));
  }
  return (
    <section className="vs-gallery" id="features" aria-labelledby="vs-gallery-title">
      <div className="vs-heading">
        <div>
          <div className="vh-label">Feature gallery</div>
          <h2 id="vs-gallery-title">Explore <em>features.</em></h2>
        </div>
        <div className="vs-directions">
          <button onClick={() => move(active - 1)} disabled={active === 0} aria-label="Previous feature"><ArrowLeft /></button>
          <button onClick={() => move(active + 1)} disabled={active === features.length - 1} aria-label="Next feature"><ArrowRight /></button>
        </div>
      </div>
      <div className="vs-tabs" role="group" aria-label="Spotlight a feature">
        {features.map(({ name }, i) => <button key={name} aria-pressed={active === i} onClick={() => move(i)}>{name}</button>)}
      </div>
      <motion.div ref={track} className="vs-track" onScroll={sync} data-lenis-prevent-horizontal=""
        style={reduced ? undefined : { scale: zoom, rotateX: tilt }}>
        {features.map(({ name, title, copy, icon: Icon }, index) => (
          <article key={name} data-active={active === index} aria-label={name}
            onFocus={() => { if (active !== index) move(index); }}>
            <div className="vs-slide">
              <div className="vs-info">
                <div><Icon size={21} /> {name}</div>
                <h3>{title}</h3>
                <p>{copy}</p>
                <small>Sample data · Class VII B</small>
              </div>
              <div className="vs-example">
                <div className="vs-example-brand"><School size={18} /><strong title={school}>{school}</strong></div>
                {index === 0 && students.map((s, i) =>
                  <div className="vs-row" key={s.registration}>
                    <span>{initials(s.name)}</span>{s.name}
                    <select aria-label={s.name + ' sample status'} data-status={attendance[i]} value={attendance[i]}
                      onChange={event => markAttendance(i, event.target.value)}>
                      <option>Present</option><option>Absent</option>
                    </select>
                  </div>)}
                {index === 1 && <Receipt />}
                {index === 2 && <Breakdown attendance={attendance} />}
                {index === 3 && <Message school={school} />}
              </div>
            </div>
          </article>
        ))}
      </motion.div>
    </section>
  );
}
