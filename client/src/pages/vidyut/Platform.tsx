import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Pencil, School, ChevronRight, ClipboardCheck, MessageSquareText, ReceiptText, RotateCcw, Search, UserPlus, X } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

import { amount, attendanceCount, initials, paid, students, termFee, totalFees, type PreviewProps } from './preview';

export const modules = [
  { name: 'Admissions', icon: UserPlus, title: 'Student records', column: 'Registration',
    copy: 'Find a student by name. One registration number connects their class, attendance and payments.' },
  { name: 'Attendance', icon: ClipboardCheck, title: 'Class register', column: 'Attendance',
    copy: 'Try changing a student’s attendance to see the class total update.' },
  { name: 'Fee collection', icon: ReceiptText, title: 'Term fees', column: 'Amount paid',
    copy: 'Check payments against the term fee of ₹12,000 per student and see how much is still due.' },
  { name: 'Parent SMS', icon: MessageSquareText, title: 'Message history', column: 'Last message',
    copy: 'Look up the most recent text sent to each family, from absence alerts to payment receipts.' },
] as const;

function StudentRecord({ student, attendance, onClose }: {
  student: typeof students[number];
  attendance: string;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const element = dialog.current!;
    const opener = document.activeElement;
    element.showModal();
    return () => {
      element.close();
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog ref={dialog} className="vh-record" aria-labelledby="vh-record-title" data-lenis-prevent=""
      onCancel={onClose} onClick={event => { if (event.target === dialog.current) onClose(); }}>
      <div>
        <header>
          <div className="vh-label">Sample record</div>
          <button aria-label="Close student record" onClick={onClose}><X size={20} /></button>
        </header>
        <div className="vh-identity">
          <span aria-hidden="true">{initials(student.name)}</span>
          <div>
            <h3 id="vh-record-title">{student.name}</h3>
            <p>Class VII B · {student.registration}</p>
          </div>
        </div>
        <dl>
          <div><dt>Attendance today</dt><dd>{attendance}</dd></div>
          <div><dt>Term fee</dt><dd>{amount(termFee)}</dd></div>
          <div><dt>Amount paid</dt><dd>{amount(student.paid)}</dd></div>
          <div><dt>Balance due</dt><dd>{amount(termFee - student.paid)}</dd></div>
          <div><dt>Last parent SMS</dt><dd>{student.message}</dd></div>
        </dl>
      </div>
    </dialog>
  );
}

interface PlatformProps extends PreviewProps {
  active: number;
  onSelect: (n: number) => void;
  reset: () => void;
  onEdit: () => void;
}

export function Platform({ active, onSelect, school, attendance, markAttendance, reset, onEdit }: PlatformProps) {
  const stage = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: stage, offset: ['start end', 'start start'] });
  // Ease into full size just as the toolbar reaches the top of the viewport.
  const reveal = useTransform(scrollYProgress, progress => progress * progress * (3 - 2 * progress));
  const rotateX = useTransform(reveal, [0, 1], [9, 0]);
  const scale = useTransform(reveal, [0, 1], [.79, 1]);
  const borderRadius = useTransform(reveal, [.4, 1], [32, 0]);
  const contentY = useTransform(reveal, [0, 1], [48, 0]);
  const ring = useTransform(reveal, [.35, 1], [0, 1]);
  const [selected, setSelected] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const current = modules[active];
  const present = attendanceCount(attendance);
  const fraction = [1, present / students.length, paid / totalFees, 1][active];
  const summary = [
    ['Students enrolled', students.length, 'Class VII B'],
    ['In class', present + ' / ' + students.length, (students.length - present) + ' absent'],
    ['Collected', amount(paid), amount(totalFees - paid) + ' due'],
    ['Messages sent', students.length, 'Class VII B'],
  ][active];
  const query = search.trim().toLowerCase();
  const matches = students.map(student => student.name.toLowerCase().includes(query));

  function openModule(index: number) {
    onSelect(index);
    const element = stage.current;
    if (element && element.getBoundingClientRect().top > 12) {
      element.scrollIntoView({ block: 'start', behavior: reduced ? 'instant' : 'smooth' });
    }
  }

  return (
    <section ref={stage} className="vh-platform" id="platform" tabIndex={-1} aria-label="Interactive platform preview">
      <div className="vh-screen">
        <motion.div className="vh-board" style={reduced ? undefined : { rotateX, scale, borderRadius }}>
          <div className="vh-toolbar">
            <img src="/vidyut-wordmark-white.png" alt="Vidyut" />
            <div className="vh-tools" role="group" aria-label="Preview features">
              {modules.map(({ name, icon: Icon }, i) => (
                <button key={name} aria-pressed={active === i} onClick={() => openModule(i)}>
                  <Icon size={18} strokeWidth={1.6} />{name}
                  {active === i && <motion.span className="vh-indicator" layoutId="vh-indicator"
                    transition={{ type: 'spring', stiffness: 360, damping: 36 }} />}
                </button>
              ))}
            </div>
            <span>Sample data</span>
          </div>
          <div className="vh-school">
            <School size={22} aria-hidden="true" />
            <strong title={school}>{school}</strong>
            <button type="button" onClick={onEdit} aria-label="Edit school name"><Pencil size={14} /> Edit</button>
          </div>
          <motion.div className="vh-workspace" style={reduced ? undefined : { y: contentY }}>
            <div className="vh-insight" key={current.name}>
              <div className="vh-label">Class VII B<span> · Sample</span></div>
              <h2>{current.title.split(' ')[0]} <em>{current.title.split(' ')[1]}.</em></h2>
              <p>{current.copy}</p>
              <div className="vh-total" aria-live="polite">
                <motion.div className="vh-meter" aria-hidden="true" style={reduced ? undefined : { opacity: ring }}>
                  <svg viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="45" />
                    <motion.circle cx="50" cy="50" r="45" pathLength={1} strokeLinecap="round"
                      initial={reduced ? false : { pathLength: 0 }} whileInView={{ pathLength: fraction }}
                      viewport={{ once: true }} transition={{ duration: reduced ? 0 : .75, ease: 'easeOut' }} />
                  </svg>
                  <span>{Math.round(fraction * 100)}%</span>
                </motion.div>
                <div>
                  {summary[0]}
                  <strong>{summary[1]}</strong>
                  <span>{summary[2]}</span>
                </div>
              </div>
            </div>
            <div className="vh-register">
              <div className="vh-filters">
                <label>
                  <Search size={16} />
                  <input type="search" value={search} placeholder="Find a student" aria-label="Find a student"
                    onChange={e => setSearch(e.target.value)} />
                </label>
                <button onClick={() => { reset(); setSearch(''); }}><RotateCcw size={14} /> Reset</button>
              </div>
              <table key={current.name}>
                <thead><tr><th>Student</th><th>{current.column}</th></tr></thead>
                <tbody>
                  {students.map((student, i) => {
                    if (!matches[i]) return null;
                    return (
                      <tr key={student.registration}>
                        <th scope="row">
                            <button className="vh-student" aria-haspopup="dialog" onClick={() => setSelected(i)}>
                              <span aria-hidden="true">{initials(student.name)}</span>
                              {student.name}<ChevronRight size={15} aria-hidden="true" />
                            </button>
                        </th>
                        <td>
                          {current.name === 'Admissions' && student.registration}
                          {current.name === 'Fee collection' && amount(student.paid)}
                          {current.name === 'Parent SMS' && student.message}
                          {current.name === 'Attendance' && (
                            <select aria-label={student.name + ' attendance'} value={attendance[i]} data-status={attendance[i]}
                              onChange={e => markAttendance(i, e.target.value)}>
                              <option>Present</option><option>Absent</option>
                            </select>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {!matches.some(Boolean) && <tr><td colSpan={2}>No students found. Try another name.</td></tr>}
                </tbody>
              </table>
            </div>
          </motion.div>
          <div className="vh-board-links">
            <a href="#book-demo">Book a demo <ArrowUpRight size={17} /></a>
            <a href="#devices">Explore devices <ArrowDown size={16} /></a>
          </div>
        </motion.div>
      </div>
      {selected !== null && <StudentRecord student={students[selected]} attendance={attendance[selected]}
        onClose={() => setSelected(null)} />}
    </section>
  );
}
