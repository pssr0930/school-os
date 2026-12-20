import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronRight, GraduationCap, IndianRupee, MessageSquare, UserCheck, UserPlus, Users } from 'lucide-react';
import { AttendanceSession, type Session } from '../../components/AttendanceSession';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { AiInsightsWidget } from '../../components/AiInsightsWidget';
import './admin-dashboard.css';

interface Summary {
  totalStudents: number;
  totalTeachers: number;
  todayCollection: { total: number; cash: number; upi: number; other: number };
}

interface Register {
  classId: string;
  className: string;
  totalStudents: number;
  present: number;
  absent: number;
}

function useReport<T>(url: string) {
  const [data, setData] = useState<T>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setData(undefined);
    setFailed(false);
    api.get(url, { signal: controller.signal }).then(response => {
      if (!response.data.success || response.data.data == null) setFailed(true);
      else setData(response.data.data);
    }).catch(() => {
      if (!controller.signal.aborted) setFailed(true);
    });
    return () => controller.abort();
  }, [url, attempt]);

  const status = failed
    ? <div className="day-status" role="alert">Couldn’t load this report. <button onClick={() => setAttempt(n => n + 1)}>Try again</button></div>
    : <p className="day-status" role="status">Loading…</p>;
  return { data, status };
}

const actions = [
  { label: 'Mark attendance', icon: UserCheck, to: '/admin/attendance' },
  { label: 'Record payment', icon: IndianRupee, to: '/admin/payments?record=1' },
  { label: 'Add student', icon: UserPlus, to: '/admin/students/new' },
  { label: 'Message parents', icon: MessageSquare, to: '/admin/sms' },
];

const amount = (value: number) => '₹' + value.toLocaleString('en-IN');
const rate = (present: number, marked: number) => marked ? Math.round(present * 100 / marked) + '%' : '—';
const pending = (row: Register) => Math.max(0, row.totalStudents - row.present - row.absent);

function Registers({ rows, date, session }: { rows: Register[]; date: string; session: Session }) {
  const [expanded, setExpanded] = useState(false);
  const enrolled = rows.filter(row => row.totalStudents > 0)
    .sort((a, b) => Number(pending(b) > 0) - Number(pending(a) > 0));
  if (!enrolled.length) return <p className="day-status">No students enrolled in classes yet.</p>;

  const present = enrolled.reduce((n, row) => n + row.present, 0);
  const absent = enrolled.reduce((n, row) => n + row.absent, 0);
  const unmarked = enrolled.reduce((n, row) => n + pending(row), 0);
  const marked = present + absent;
  const progress = marked ? 100 * present / marked : 0;

  return (
    <>
      <div className="day-attendance">
        <div className="day-ring" style={{
          background: marked ? `conic-gradient(var(--present) ${progress}%, var(--absent) 0)` : 'var(--pending)',
        }}>
          <div>
            <strong>{rate(present, marked)}</strong>
            <span>{!marked ? 'Not marked' : unmarked ? `of ${marked} marked` : 'Present'}</span>
          </div>
        </div>
        <dl className="day-key">
          <div><dt><i style={{ background: 'var(--present)' }} />Present</dt><dd>{present}</dd></div>
          <div><dt><i style={{ background: 'var(--absent)' }} />Absent</dt><dd>{absent}</dd></div>
          <div><dt><i style={{ background: 'var(--pending)' }} />Unmarked</dt><dd>{unmarked}</dd></div>
        </dl>
      </div>
      <div className="day-registers" data-expanded={expanded}>
        <div className="day-row day-columns">
          <span>Class</span><span>Present</span><span>Absent</span><span>Pending</span><span>Rate</span>
        </div>
        {enrolled.map(row => (
          <Link key={row.classId} className="day-row"
            aria-label={`${row.className}, ${row.present} present, ${row.absent} absent, ${pending(row)} unmarked. Open register`}
            to={`/admin/attendance?${new URLSearchParams({ classId: row.classId, date, session })}`}>
            <strong>{row.className}</strong>
            <span>{row.present}</span>
            <span>{row.absent}</span>
            <span className={pending(row) ? 'day-pending' : ''}>{pending(row)}</span>
            <span>{rate(row.present, row.present + row.absent)}</span>
            <ChevronRight size={15} />
          </Link>
        ))}
        {enrolled.length > 3 && (
          <button className="day-more" aria-expanded={expanded} onClick={() => setExpanded(value => !value)}>
            {expanded ? 'Show fewer classes' : `View all ${enrolled.length} classes`}
          </button>
        )}
      </div>
    </>
  );
}

function Collections({ values }: { values: Summary['todayCollection'] }) {
  const methods = [
    { label: 'UPI', value: values.upi, color: 'var(--present)' },
    { label: 'Cash', value: values.cash, color: 'var(--cash)' },
    { label: 'Bank & other', value: values.other, color: 'var(--other)' },
  ];
  return (
    <>
      <strong className="day-money">{amount(values.total)}</strong>
      {values.total > 0 ? (
        <>
          <div className="day-bar" aria-hidden="true">
            {methods.map(item => item.value > 0 && <i key={item.label} style={{ flex: item.value, background: item.color }} />)}
          </div>
          <dl className="day-key">
            {methods.map(item => (
              <div key={item.label}><dt><i style={{ background: item.color }} />{item.label}</dt><dd>{amount(item.value)}</dd></div>
            ))}
          </dl>
        </>
      ) : <p className="day-empty">No payments recorded today.</p>}
    </>
  );
}

export function AdminDashboardPage() {
  const { user } = useAuth();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const today = new Date().toISOString().slice(0, 10);
  const [session, setSession] = useState<Session>('morning');
  const [date, setDate] = useState(today);
  const { data: summary, status } = useReport<Summary>('/dashboard/summary');
  const attendance = useReport<Register[]>('/dashboard/attendance?date=' + date + '&session=' + session);

  return (
    <div className="admin-day">
      <header className="campus-header">
        <div>
          <h1>{greeting}, <em>{user?.fullName?.trim() || 'Admin'}</em></h1>
          <p>{new Date().toLocaleDateString('en-IN', { dateStyle: 'full' })}</p>
        </div>
        {summary && (
          <nav aria-label="School directories">
            <Link to="/admin/students"><GraduationCap size={17} />{summary.totalStudents} {summary.totalStudents === 1 ? 'student' : 'students'}</Link>
            <Link to="/admin/staff"><Users size={16} />{summary.totalTeachers} staff</Link>
          </nav>
        )}
      </header>

      <section className="day-panel day-roll">
        <div className="day-heading">
          <h2>Attendance</h2>
          <input aria-label="Attendance date" type="date" value={date} max={today}
            onChange={e => setDate(e.currentTarget.value || today)} />
        </div>
        <AttendanceSession value={session} onChange={setSession} />
        {attendance.data ? <Registers rows={attendance.data} date={date} session={session} /> : attendance.status}
      </section>

      <section className="day-panel day-revenue">
        <div className="day-heading">
          <h2>Today’s collection</h2>
          <Link to="/admin/payments">Payments <ArrowUpRight size={15} /></Link>
        </div>
        {summary ? <Collections values={summary.todayCollection} /> : status}
      </section>

      <nav className="day-panel day-actions" aria-label="Quick actions">
        <h2>Quick actions</h2>
        {actions.map(({ label, icon: Icon, to }) => (
          <Link key={to} to={to === '/admin/attendance' ? to + '?session=' + session + '&date=' + date : to}><Icon size={17} />{label}<ChevronRight size={15} /></Link>
        ))}
      </nav>
      <AiInsightsWidget />
    </div>
  );
}

export default AdminDashboardPage;
