export interface EcosystemModule {
  id: string;
  code: string;
  name: string;
  roleOwner: string;
  whatItDoes: string;
  howItSimplifies: string;
  benefit: string;
  previewRoute: string;
  previewTitle: string;
  previewItems: { label: string; value: string; highlight?: boolean }[];
}

export interface WalkthroughChapter {
  id: string;
  chapter: string;
  title: string;
  subtitle: string;
  narrative: string;
  screenLabel: string;
  screenTitle: string;
  statusTag: string;
  details: { key: string; val: string; emphasize?: boolean }[];
}

export interface InterfaceScreenSpec {
  id: string;
  label: string;
  route: string;
  headline: string;
  explanation: string;
  annotations: { num: string; title: string; detail: string }[];
  rows: { col1: string; col2: string; col3: string; col4: string; accent?: boolean }[];
  columns: [string, string, string, string];
}

export interface StakeholderSpec {
  id: string;
  role: string;
  tagline: string;
  summary: string;
  liveCapabilities: string[];
  upcomingNote?: string;
}

export const CINEMATIC_NAV_LINKS = [
  { id: 'overview', label: 'Overview' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'features', label: 'Features' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'contact', label: 'Contact' }
] as const;

export const FRAGMENTED_PAPERS = [
  {
    id: 'registers',
    tag: 'PAPER REGISTERS',
    title: 'Admission Books',
    problem: 'Handwritten student entries repeated across class lists',
    resolvedTo: 'Single Student Record · DEMO-014',
    initialRotate: -6,
    initialX: -28,
    initialY: 18
  },
  {
    id: 'spreadsheets',
    tag: 'DISCONNECTED SHEETS',
    title: 'Separate Spreadsheets',
    problem: 'Outdated parent phone numbers & fee files on office PCs',
    resolvedTo: 'Unified School Directory & Fee Ledger',
    initialRotate: 4,
    initialX: 24,
    initialY: -12
  },
  {
    id: 'fees',
    tag: 'MANUAL FEE RECORDS',
    title: 'Handwritten Fee Cards',
    problem: 'Manual concession math and uncertain pending balances',
    resolvedTo: 'Auto-Synced 7-Head Fee Balance',
    initialRotate: -4,
    initialX: -18,
    initialY: 22
  },
  {
    id: 'attendance',
    tag: 'ATTENDANCE ENTRIES',
    title: 'Daily Class Sheets',
    problem: 'Re-typing absence messages into parent chat groups',
    resolvedTo: 'Bulk Class Roll Call + Absentee SMS',
    initialRotate: 5,
    initialX: 28,
    initialY: 14
  },
  {
    id: 'admin',
    tag: 'ADMIN WORKFLOWS',
    title: 'Desk-to-Desk Follow-ups',
    problem: 'Waiting on registers & receipt books for daily totals',
    resolvedTo: 'Live Principal Overview & Dual-Copy Receipts',
    initialRotate: -3,
    initialX: -12,
    initialY: -16
  }
] as const;

export const ECOSYSTEM_MODULES: EcosystemModule[] = [
  {
    id: 'students',
    code: '01',
    name: 'Student Management',
    roleOwner: 'Office Administration',
    whatItDoes:
      'Stores every student profile, sequential registration ID, parent contact details, academic year, and class/section assignment in one structured directory.',
    howItSimplifies:
      'Admitting a student once automatically initializes their guardian contacts and assigns the matching class fee ledger—eliminating duplicate entry.',
    benefit:
      'Office teams search, filter by pending dues, promote entire classes in bulk, or archive outgoing records in moments.',
    previewRoute: 'app.vidyut.school/admin/students',
    previewTitle: 'Demo Student Profile · Aarav Sharma (Demo Data)',
    previewItems: [
      { label: 'Registration ID', value: 'REG-0104 (Auto-sequenced)', highlight: true },
      { label: 'Class & Section', value: 'Class 6 · Section A' },
      { label: 'Guardian Contact', value: 'Raghav Sharma · Parent SMS Enabled' },
      { label: 'Fee Ledger Status', value: 'Synced with Class 6 Annual Fee Structure' }
    ]
  },
  {
    id: 'attendance',
    code: '02',
    name: 'Attendance',
    roleOwner: 'Teachers & Staff',
    whatItDoes:
      'Enables teachers to mark daily Present, Absent, or Late status by class, section, and date from any supported web browser.',
    howItSimplifies:
      'Teachers mark an entire class in bulk with one click and send personalised absentee SMS alerts to parents directly from the same attendance screen.',
    benefit:
      'Replaces morning paper roll-call sheets and eliminates manual follow-up messages across informal group chats.',
    previewRoute: 'app.vidyut.school/admin/attendance',
    previewTitle: 'Daily Class Roll Call · Class 4 · Section B',
    previewItems: [
      { label: 'Attendance Date', value: 'Current Academic Session Day', highlight: true },
      { label: 'Bulk Controls', value: 'Mark All Present / Individual Toggle' },
      { label: 'Recorded Status', value: 'Present · Absent · Late saved per student' },
      { label: 'Parent Notification', value: 'One-click Absentee SMS trigger' }
    ]
  },
  {
    id: 'fees',
    code: '03',
    name: 'Fee Management',
    roleOwner: 'Accounts & Admin',
    whatItDoes:
      'Configures 7 fee heads per class and academic year, manages previous-year dues, applies approved concessions with reasons, and lists pending balances.',
    howItSimplifies:
      'Updating a class fee structure syncs across enrolled students while preserving prior concessions and recorded payments.',
    benefit:
      'Accountants see exact collected totals, outstanding dues, and defaulter lists by class without manual ledger tallying.',
    previewRoute: 'app.vidyut.school/admin/fee-dashboard',
    previewTitle: 'Fee Package & Concession Breakdown (Demo)',
    previewItems: [
      { label: 'Configured Heads', value: 'Tuition · Admission · Exam · Books · Transport', highlight: true },
      { label: 'Concession Audit', value: 'Approved discount amount + logged reason' },
      { label: 'Balance Formula', value: 'Previous Due + Base Fee − Concession − Paid' },
      { label: 'Class Breakdown', value: 'Live defaulter list sorted by balance' }
    ]
  },
  {
    id: 'payments',
    code: '04',
    name: 'Payment Tracking',
    roleOwner: 'Accounts Counter',
    whatItDoes:
      'Logs fee payments across Cash, UPI, Cheque, and Bank Transfer with duplicate-prevention idempotency keys and sequential receipt numbering.',
    howItSimplifies:
      'Recording one payment immediately updates the student fee balance, triggers a confirmation SMS, and formats a printable two-copy A4 PDF receipt.',
    benefit:
      'Removes handwritten receipt books, stops duplicate entries on network retries, and keeps School Copy & Parent Copy aligned.',
    previewRoute: 'app.vidyut.school/admin/payments',
    previewTitle: 'Receipt Register · REC-00042 (Demo)',
    previewItems: [
      { label: 'Receipt Number', value: 'REC-00042 (Sequential per school)', highlight: true },
      { label: 'Payment Modes', value: 'Cash · UPI · Bank Transfer · Cheque · Other' },
      { label: 'Safeguard', value: 'Idempotency key prevents duplicate posting' },
      { label: 'Receipt Print', value: 'Dual-copy A4 PDF (School & Parent Copy)' }
    ]
  },
  {
    id: 'staff',
    code: '05',
    name: 'Staff Management',
    roleOwner: 'School Administrators',
    whatItDoes:
      'Creates individual teacher and office staff accounts with dedicated login credentials, active/inactive status toggles, and 15 granular permissions.',
    howItSimplifies:
      'Separates Admin oversight from Teacher and Accounts portals so every staff member sees only the modules assigned to their role.',
    benefit:
      'Admins can update staff permissions, reset passwords, or deactivate access cleanly without sharing master admin credentials.',
    previewRoute: 'app.vidyut.school/admin/staff',
    previewTitle: 'Role & 15-Key Permission Control',
    previewItems: [
      { label: 'Portal Routing', value: 'Dedicated Teacher/Staff login vs Admin Portal', highlight: true },
      { label: 'Permission Scope', value: '15 keys covering Students, Attendance, Fees, SMS' },
      { label: 'Account Control', value: 'Instant Active / Inactive toggle enforced on API' },
      { label: 'Tenant Isolation', value: 'Accounts bound strictly to one school code' }
    ]
  },
  {
    id: 'reports',
    code: '06',
    name: 'Reports & Overviews',
    roleOwner: 'Principal & Management',
    whatItDoes:
      'Consolidates live active student count, teaching faculty count, daily Cash/UPI/Bank collections, and class-wise attendance completion.',
    howItSimplifies:
      'Surfaces unmarked attendance registers and pending fee summaries directly on the administration dashboard without asking individual desks.',
    benefit:
      'Principals review daily institutional operations in one place rather than waiting for end-of-day paper reports.',
    previewRoute: 'app.vidyut.school/admin/dashboard',
    previewTitle: 'Executive Overview · Daily Operations',
    previewItems: [
      { label: 'Enrolment Count', value: 'Active students & staff across classes', highlight: true },
      { label: 'Today Collection', value: 'Cash vs UPI vs Bank / Other breakdown' },
      { label: 'Attendance Summary', value: 'Present, Absent & Unmarked counts per class' },
      { label: 'Attention Queue', value: 'Flags unmarked registers for quick action' }
    ]
  },
  {
    id: 'communication',
    code: '07',
    name: 'SMS Communication',
    roleOwner: 'Teachers & Office',
    whatItDoes:
      'Dispatches parent SMS alerts for absences, payment confirmations, fee reminders, holidays, and PTM notices using dynamic student templates.',
    howItSimplifies:
      '10 ready-to-use presets plus custom templates populate student names, class names, and balances automatically with full SMS delivery logs.',
    benefit:
      'Keeps parent communication consistent and traceable inside the school system instead of scattered personal messaging apps.',
    previewRoute: 'app.vidyut.school/admin/sms',
    previewTitle: 'Parent SMS Presets & Campaign Log',
    previewItems: [
      { label: 'Template Tags', value: '{student_name} · {class_name} · {due_amount}', highlight: true },
      { label: 'Broadcast Scope', value: 'All school, class-wise, section-wise or custom' },
      { label: 'AI Assistance', value: 'Gemini-drafted notice composer with fallback' },
      { label: 'Delivery Logs', value: 'Per-message status tracking & payment SMS retry' }
    ]
  }
];

export const WALKTHROUGH_CHAPTERS: WalkthroughChapter[] = [
  {
    id: 'ch-students',
    chapter: 'Chapter 01 — Student Management',
    title: 'Admissions recorded once, carried across every desk.',
    subtitle: 'Organising student information & academic records',
    narrative:
      'When an office administrator admits a student, VIDYUT assigns the school’s next registration ID, links guardian phone numbers, places the student into a class and section, and attaches the matching academic year fee ledger.',
    screenLabel: 'ADMISSIONS / STUDENT RECORD',
    screenTitle: 'Ananya Rao · Class 5 · Section A (Demo)',
    statusTag: 'Active Student Record',
    details: [
      { key: 'Registration ID', val: 'REG-0142 · Auto-generated', emphasize: true },
      { key: 'Academic Placement', val: '2026–2027 · Class 5 · Section A' },
      { key: 'Parent Directory', val: 'Father / Mother & Emergency Contact linked' },
      { key: 'Class Fee Setup', val: 'Annual Fee Package linked automatically' }
    ]
  },
  {
    id: 'ch-attendance',
    chapter: 'Chapter 02 — Attendance',
    title: 'Morning roll call without chasing paper sheets.',
    subtitle: 'Structured daily digital attendance workflow',
    narrative:
      'At the start of the school day, teachers select their class and section, mark Present, Absent, or Late in bulk, save once, and trigger optional absentee SMS alerts to parents from the exact same screen.',
    screenLabel: 'DAILY ROLL CALL / CLASS 5-A',
    screenTitle: 'Section Attendance Marked & Saved (Demo)',
    statusTag: 'Absentee SMS Ready',
    details: [
      { key: 'Class & Section', val: 'Class 5 · Section A · Today', emphasize: true },
      { key: 'Quick Actions', val: 'Mark All Present + individual row toggles' },
      { key: 'Status Options', val: 'Present · Absent · Late recorded per student' },
      { key: 'Parent Alert', val: 'One-click SMS alert sent to absent guardians' }
    ]
  },
  {
    id: 'ch-fees',
    chapter: 'Chapter 03 — Fee Management',
    title: 'Clear fee structures, concessions, and balances.',
    subtitle: 'Tracking fee heads, concessions & pending dues',
    narrative:
      'Administrators define up to 7 fee heads per class—tuition, admission, exam, transport, books, uniform, and other fees—log approved concessions with reasons, and review pending balances without spreadsheet formulas.',
    screenLabel: 'FEE LEDGER / CLASS 5 PACKAGE',
    screenTitle: 'Student Fee Breakdown & Concession (Demo)',
    statusTag: 'Balance Auto-Updated',
    details: [
      { key: 'Fee Heads', val: 'Tuition + Admission + Exam + Books', emphasize: true },
      { key: 'Previous Year Due', val: 'Carried clearly in student fee ledger' },
      { key: 'Approved Concession', val: 'Logged with amount, reason & approver' },
      { key: 'Defaulter Tracking', val: 'Filtered by class and pending balance' }
    ]
  },
  {
    id: 'ch-payments',
    chapter: 'Chapter 04 — Payment Records',
    title: 'Counter payments logged once with two-copy receipts.',
    subtitle: 'Recording Cash, UPI, Cheque & Bank payments cleanly',
    narrative:
      'Whether a parent pays at the fee counter via UPI, Cash, Cheque, or Bank Transfer, the accountant records the transaction once. Idempotency guards block duplicate entries, the fee balance updates, and a numbered A4 dual-copy PDF receipt is ready to print.',
    screenLabel: 'RECEIPT REGISTER / COUNTER LOG',
    screenTitle: 'Receipt REC-00084 · UPI Transfer (Demo)',
    statusTag: 'Paid · Dual-Copy Ready',
    details: [
      { key: 'Receipt Number', val: 'REC-00084 · Sequential school series', emphasize: true },
      { key: 'Recorded Mode', val: 'UPI / Cash / Cheque / Bank Transfer' },
      { key: 'Receipt Output', val: 'Printable A4 PDF (School & Parent Copy)' },
      { key: 'Confirmation SMS', val: 'Automated receipt SMS with retry option' }
    ]
  },
  {
    id: 'ch-admin',
    chapter: 'Chapter 05 — Administration',
    title: 'The whole school, clear from the principal’s desk.',
    subtitle: 'Real-time visibility across attendance, fees & staff',
    narrative:
      'Principals and management review live active enrolment, teaching staff count, daily Cash vs UPI collection splits, class-wise attendance completion, and unmarked registers—all isolated strictly to their institution.',
    screenLabel: 'PRINCIPAL DASHBOARD / OVERVIEW',
    screenTitle: 'Institution Operations Summary (Demo)',
    statusTag: 'School-Isolated View',
    details: [
      { key: 'Daily Collections', val: 'Live Cash, UPI & Bank split by date', emphasize: true },
      { key: 'Attendance Progress', val: 'Class-wise Present, Absent & Unmarked rows' },
      { key: 'Attention Alerts', val: 'Surfaces unmarked daily class registers' },
      { key: 'Staff Permissions', val: '15 role keys separating admin & staff tasks' }
    ]
  }
];

export const INTERFACE_SCREENS: InterfaceScreenSpec[] = [
  {
    id: 'overview',
    label: 'Dashboard',
    route: 'app.vidyut.school/admin/dashboard',
    headline: 'Live overview of students, attendance, and daily collections.',
    explanation:
      'Designed so principals see daily collection totals by payment mode, class-wise attendance completion, and unmarked registers on a single clean workspace.',
    annotations: [
      {
        num: '01',
        title: 'Daily Collection Split',
        detail: 'Separates today’s recorded Cash, UPI, and Bank/Cheque totals automatically.'
      },
      {
        num: '02',
        title: 'Unmarked Register Alerts',
        detail: 'Flags classes where daily attendance has not been submitted yet.'
      },
      {
        num: '03',
        title: 'Executive Insights',
        detail: 'Optional AI summary or deterministic operational overview from live records.'
      }
    ],
    columns: ['Class', 'Active Students', 'Attendance Status', 'Collection Mode'],
    rows: [
      { col1: 'Class 1 · Sec A', col2: '34 Enrolled', col3: 'Marked Today', col4: 'UPI + Cash Active', accent: true },
      { col1: 'Class 4 · Sec B', col2: '38 Enrolled', col3: 'Marked Today', col4: 'Fee Ledger Synced' },
      { col1: 'Class 7 · Sec A', col2: '36 Enrolled', col3: 'Pending Review', col4: 'Reminder Ready' },
      { col1: 'Class 10 · Sec A', col2: '40 Enrolled', col3: 'Marked Today', col4: 'Receipts Issued' }
    ]
  },
  {
    id: 'admissions',
    label: 'Students',
    route: 'app.vidyut.school/admin/students',
    headline: 'Every student profile, parent contact, and fee balance searchable instantly.',
    explanation:
      'Filter by class, section, or pending fee status, open full student dossiers, promote entire cohorts at year-end, or archive leaving students safely.',
    annotations: [
      {
        num: '01',
        title: 'Auto Registration IDs',
        detail: 'Generates sequential school-prefixed IDs (e.g. DEMO-014) on admission.'
      },
      {
        num: '02',
        title: 'Linked Guardian Records',
        detail: 'Stores father, mother, guardian, and emergency phone numbers together.'
      },
      {
        num: '03',
        title: 'Bulk Class Promotion',
        detail: 'Promotes an entire class cohort to the next grade in one action.'
      }
    ],
    columns: ['Demo Reg ID', 'Student (Demo)', 'Placement', 'Fee Status'],
    rows: [
      { col1: 'REG-0101', col2: 'Aarav Sharma', col3: 'Class 6 · Sec A', col4: 'Paid in Full', accent: true },
      { col1: 'REG-0102', col2: 'Diya Nair', col3: 'Class 4 · Sec B', col4: 'Balance Pending' },
      { col1: 'REG-0103', col2: 'Kabir Verma', col3: 'Class 8 · Sec A', col4: 'Concession Applied' },
      { col1: 'REG-0104', col2: 'Ananya Rao', col3: 'Class 5 · Sec A', col4: 'Paid in Full' }
    ]
  },
  {
    id: 'attendance',
    label: 'Attendance',
    route: 'app.vidyut.school/admin/attendance',
    headline: 'Bulk class roll call connected straight to parent SMS alerts.',
    explanation:
      'Teachers choose class, section, and date, mark Present, Absent, or Late, and dispatch absence notifications without switching tools.',
    annotations: [
      {
        num: '01',
        title: 'One-Click Bulk Mark',
        detail: 'Mark all students present in a click, then adjust exceptions individually.'
      },
      {
        num: '02',
        title: 'Daily Status Counters',
        detail: 'Live tally of Present, Absent, and Late entries before saving.'
      },
      {
        num: '03',
        title: 'Absentee SMS Dispatch',
        detail: 'Sends personalised SMS notices only to parents of absent students.'
      }
    ],
    columns: ['Demo Reg ID', 'Student (Demo)', 'Section', 'Marked Status'],
    rows: [
      { col1: 'REG-0101', col2: 'Aarav Sharma', col3: 'Section A', col4: 'Present', accent: true },
      { col1: 'REG-0105', col2: 'Meera Iyer', col3: 'Section A', col4: 'Absent · SMS Queued' },
      { col1: 'REG-0106', col2: 'Rohan Das', col3: 'Section A', col4: 'Present' },
      { col1: 'REG-0107', col2: 'Ishita Patel', col3: 'Section A', col4: 'Late' }
    ]
  },
  {
    id: 'fees-receipts',
    label: 'Fees & Receipts',
    route: 'app.vidyut.school/admin/payments',
    headline: 'Duplicate-safe fee logging with printable dual-copy A4 receipts.',
    explanation:
      'Every payment updates the student’s annual fee ledger, prevents double-entry via idempotency keys, and prints formatted School & Parent copies.',
    annotations: [
      {
        num: '01',
        title: 'Sequential Receipts',
        detail: 'Each school maintains its own REC-00001 receipt sequence.'
      },
      {
        num: '02',
        title: 'Dual-Copy A4 PDF',
        detail: 'Generates printable Parent Copy and School Copy on a single A4 page.'
      },
      {
        num: '03',
        title: 'SMS Retry Control',
        detail: 'Tracks confirmation SMS delivery status with one-click retry.'
      }
    ],
    columns: ['Receipt No', 'Student (Demo)', 'Mode', 'Receipt Output'],
    rows: [
      { col1: 'REC-00041', col2: 'Aarav Sharma', col3: 'UPI', col4: 'Dual A4 PDF · SMS Sent', accent: true },
      { col1: 'REC-00042', col2: 'Diya Nair', col3: 'Cash', col4: 'Dual A4 PDF · SMS Sent' },
      { col1: 'REC-00043', col2: 'Kabir Verma', col3: 'Bank Transfer', col4: 'Dual A4 PDF · Pending' },
      { col1: 'REC-00044', col2: 'Ananya Rao', col3: 'Cheque', col4: 'Dual A4 PDF · SMS Sent' }
    ]
  },
  {
    id: 'staff-sms',
    label: 'Staff & SMS',
    route: 'app.vidyut.school/admin/staff',
    headline: 'Role-scoped staff accounts paired with school-wide SMS broadcasts.',
    explanation:
      'Assign 15 granular permission keys to teachers and office staff, and send templated circulars or fee reminders with delivery audit logs.',
    annotations: [
      {
        num: '01',
        title: '15 Permission Keys',
        detail: 'Control view, create, edit, fee, payment, and SMS rights per user.'
      },
      {
        num: '02',
        title: 'Active / Inactive Toggle',
        detail: 'Disable a staff login immediately without losing historical records.'
      },
      {
        num: '03',
        title: '10 SMS Presets',
        detail: 'Send absence, holiday, PTM, exam, and fee notices with dynamic tags.'
      }
    ],
    columns: ['Role / Preset', 'Scope', 'Control', 'Status'],
    rows: [
      { col1: 'Class Teacher', col2: 'Students + Attendance', col3: 'Scoped Portal Login', col4: 'Active', accent: true },
      { col1: 'Accounts Clerk', col2: 'Fees + Payments', col3: 'Receipt + Ledger Access', col4: 'Active' },
      { col1: 'Fee Reminder Preset', col2: 'Class / All Students', col3: 'Dynamic {due_amount} Tag', col4: 'Ready' },
      { col1: 'Holiday Circular', col2: 'School-Wide SMS', col3: 'Delivery Log Tracked', col4: 'Logged' }
    ]
  }
];

export const STAKEHOLDERS: StakeholderSpec[] = [
  {
    id: 'management',
    role: 'School Management',
    tagline: 'Visibility across admissions, attendance, and collections without daily follow-up.',
    summary:
      'Principals and trustees see live active student counts, faculty totals, class-wise attendance completion, and daily cash/UPI collection summaries inside their school’s dedicated portal.',
    liveCapabilities: [
      'Live enrolment, teaching staff, and daily collection dashboard',
      'Class-by-class attendance completion & unmarked register alerts',
      'Class fee collection vs pending balance overview',
      'Strict isolation per school institution code'
    ]
  },
  {
    id: 'administrators',
    role: 'Administrators',
    tagline: 'Centralised student, staff, fee, and receipt workflows on one record.',
    summary:
      'Office teams stop copying details between admission registers, fee books, and spreadsheets. One student admission drives registration IDs, guardian records, fee structures, and staff access control.',
    liveCapabilities: [
      'Single-entry admissions with sequential registration IDs',
      '7 configurable class fee heads & reason-logged concessions',
      'Duplicate-safe payment recording & numbered two-copy A4 PDFs',
      'Staff account creation with 15 granular permission keys'
    ]
  },
  {
    id: 'teachers',
    role: 'Teachers',
    tagline: 'Focused daily roll call and student context without admin clutter.',
    summary:
      'Teachers log into a dedicated Staff Portal showing only the student directory and attendance workflows permitted for their role, marking daily class attendance in moments.',
    liveCapabilities: [
      'Role-scoped Staff Portal workspace separate from Admin settings',
      'Filter students by class and section cleanly',
      'Bulk Present / Absent / Late roll call saved per date',
      'One-click absentee parent SMS alerts when permitted'
    ]
  },
  {
    id: 'parents',
    role: 'Parents',
    tagline: 'Timely SMS updates on attendance, fee receipts, and school circulars.',
    summary:
      'Today, parents stay informed automatically through personalised SMS alerts for absences, fee payment confirmations, fee reminders, holidays, and events—plus printed dual-copy A4 fee receipts.',
    liveCapabilities: [
      'Automated absentee SMS alerts on school days',
      'Instant payment confirmation SMS when fees are logged',
      'Formatted Parent Copy on numbered A4 fee receipts',
      'Clear school holiday, PTM, and fee reminder circulars'
    ],
    upcomingNote:
      'Upcoming capability (not yet live): Self-serve parent login portal and direct online gateway checkout can be scoped with schools on request.'
  }
];

export const SCOPING_MODULES = [
  'Student Admissions & Directory',
  'Daily Attendance & Absentee SMS',
  'Class Fee Structures & Concessions',
  'Payment Ledger & Dual-Copy A4 Receipts',
  'Staff Logins & 15 Role Permissions',
  'Bulk SMS Campaigns & Circulars'
] as const;

export const QUOTE_STRENGTH_BANDS = [
  'Under 250 students',
  '250 – 500 students',
  '500 – 1,000 students',
  '1,000 – 2,500 students',
  '2,500+ students'
] as const;

export const CINEMATIC_CONTACT = {
  brand: 'VIDYUT',
  tagline: 'Schools, Made Simpler.',
  company: 'PSSR Technologies',
  email: 'agent@pssr.com'
} as const;
