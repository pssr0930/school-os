export interface MarketingProblemRow {
  role: string;
  before: string;
  after: string;
}

export interface MarketingModuleSpec {
  id: 'students' | 'attendance' | 'fees' | 'payments' | 'staff' | 'analytics';
  index: string;
  name: string;
  usedBy: string;
  caption: string;
  sentence: string;
  capabilities: [string, string, string];
  bentoSpan: 'wide' | 'standard';
  bentoDetails: string;
}

export interface MarketingSurfaceCard {
  id: string;
  name: string;
  badge: string;
  audience: string;
  summary: string;
  actions: string[];
}

export interface MarketingFaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface MarketingConnectedExample {
  index: string;
  label: string;
}

export interface MarketingBenefit {
  index: string;
  headline: string;
  outcome: string;
}

export const VIDYUT_COPY = {
  brandName: 'VIDYUT',
  categoryDescriptor: 'School Operating System',
  eyebrow: 'VIDYUT / SCHOOL OPERATING SYSTEM',
  tagline: 'Schools, Made Simpler.',
  heroSubline:
    'Vidyut brings admissions, attendance, fees, payments and staff into one connected platform, so principals, teachers and accounts teams stop chasing registers and group chats.',
  leadDescription:
    'Vidyut brings admissions, attendance, fees, payments and staff into one connected platform, so principals, teachers and accounts teams stop chasing registers and group chats.',
  capabilitiesSummary:
    'Teams admit students with auto-generated registration numbers, mark daily attendance and trigger absentee SMS, configure fee heads and concessions, issue numbered dual-copy receipts, enforce 15 permission keys, and review collections and attendance.',
  attribution: 'Built by PSSR Technologies',
  contactEmail: 'agent@pssr.com',
  demoHeading: 'See your school on',
  demoIntro:
    'Share your school details to arrange a walkthrough of admissions, attendance, fees, and payments.'
} as const;

export const TRUST_STRIP_ITEMS = [
  'Multi-school isolated portals',
  '15 permission keys',
  'Duplicate-safe payments',
  'Numbered two-copy receipts'
] as const;

export const PROBLEM_ROWS: MarketingProblemRow[] = [
  {
    role: 'Principal',
    before: 'Chases teachers for attendance registers and waits on accounts to tally daily fee collections.',
    after: 'Reviews active enrolment, class-wise attendance counts, and today’s cash and UPI totals directly.'
  },
  {
    role: 'Teacher',
    before: 'Marks attendance on paper sheets and re-types daily absence updates into class group chats.',
    after: 'Marks Present, Absent, or Late in bulk per class and dispatches absentee parent SMS alerts in one click.'
  },
  {
    role: 'Office Admin',
    before: 'Copies student details across admission forms, parent contact books, and separate fee ledgers.',
    after: 'Enrols a student once to create their profile, sequential registration ID, guardian contacts, and fee ledger.'
  },
  {
    role: 'Accountant',
    before: 'Cross-checks handwritten log books and paper fee cards, risking duplicate payment entries and receipts.',
    after: 'Logs cash, UPI, cheque, or bank payments once with idempotency keys, instant receipt SMS, and two-copy PDFs.'
  }
];

export const PLATFORM_MODULES: MarketingModuleSpec[] = [
  {
    id: 'students',
    index: '01',
    name: 'Students',
    usedBy: 'OFFICE ADMIN',
    caption: 'FIG. 01 STUDENTS',
    sentence: 'Enrol students once to generate registration IDs, guardian records, and class fee ledgers.',
    capabilities: [
      'Auto registration IDs per school',
      'Bulk class promotion and archiving',
      'Guardian contacts and fee link'
    ],
    bentoSpan: 'wide',
    bentoDetails:
      'Profiles, guardian contacts, and initial class fee ledgers created from one admission, with search filters, bulk cohort promotion, and archiving.'
  },
  {
    id: 'attendance',
    index: '02',
    name: 'Attendance',
    usedBy: 'TEACHER',
    caption: 'FIG. 02 ATTENDANCE',
    sentence: 'Mark Present, Absent, or Late per class and section, with one-click absentee SMS alerts.',
    capabilities: [
      'Present, Absent, or Late in bulk',
      'Class and section date filters',
      'One-click absentee SMS alerts'
    ],
    bentoSpan: 'standard',
    bentoDetails:
      'Teachers mark entire sections or individual students cleanly by date and dispatch parent SMS alerts for absences.'
  },
  {
    id: 'fees',
    index: '03',
    name: 'Fees',
    usedBy: 'ACCOUNTANT',
    caption: 'FIG. 03 FEES',
    sentence: 'Set 7 class fee heads, log approved concessions with reasons, and track pending defaulters.',
    capabilities: [
      '7 configurable class fee heads',
      'Approved concessions with reason logs',
      'Auto balance and defaulter lists'
    ],
    bentoSpan: 'standard',
    bentoDetails:
      'Fee structures sync to enrolled students while preserving prior payments and logging every approved concession reason.'
  },
  {
    id: 'payments',
    index: '04',
    name: 'Payments',
    usedBy: 'ACCOUNTANT',
    caption: 'FIG. 04 PAYMENTS',
    sentence: 'Log cash, UPI, cheque, or bank transfers with idempotent guards and numbered A4 PDF receipts.',
    capabilities: [
      'Cash, UPI, cheque, and bank modes',
      'Sequential REC-00001 dual-copy PDFs',
      'Idempotent entries and receipt SMS'
    ],
    bentoSpan: 'wide',
    bentoDetails:
      'Records every counter transaction safely without double-entries, issues numbered PARENT COPY / SCHOOL COPY receipts, and triggers receipt SMS.'
  },
  {
    id: 'staff',
    index: '05',
    name: 'Staff',
    usedBy: 'OFFICE ADMIN',
    caption: 'FIG. 05 STAFF',
    sentence: 'Issue teacher and office logins, toggle active accounts, and enforce 15 granular permissions.',
    capabilities: [
      'Teacher and office staff accounts',
      'Active / inactive status toggles',
      '15 granular RBAC permission keys'
    ],
    bentoSpan: 'standard',
    bentoDetails:
      'Separates admin oversight from teacher attendance and fee-clerk collection duties with strict route and API permission checks.'
  },
  {
    id: 'analytics',
    index: '06',
    name: 'Analytics',
    usedBy: 'PRINCIPAL',
    caption: 'FIG. 06 ANALYTICS',
    sentence: 'Monitor live enrolment totals, today’s cash and UPI collections, and class-wise attendance.',
    capabilities: [
      'Active student and teacher counts',
      'Today’s cash, UPI, and other totals',
      'Present, Absent, and Unmarked tables'
    ],
    bentoSpan: 'standard',
    bentoDetails:
      'Displays real-time daily collection splits and section attendance completion rates directly for principals and admins.'
  }
];

export const WIDE_SMS_AI_TILE = {
  index: '07',
  name: 'SMS & AI assistance',
  badge: 'COMMUNICATION + DRAFTING',
  sentence:
    'Send personalised parent SMS templates and campaigns with delivery logs, alongside AI-drafted dashboard summaries and polite fee reminders.',
  capabilities: [
    '10 built-in SMS presets + custom templates with {student_name} & {due_amount} variables',
    'All-school, class-wise, section-wise, or custom phone campaigns with Twilio delivery logs',
    'Gemini-assisted administrative summaries and draft fee reminder notices with deterministic fallbacks'
  ]
} as const;

export const SURFACE_MODULES: MarketingSurfaceCard[] = [
  {
    id: 'admin-portal',
    name: 'Admin Portal',
    badge: 'Web',
    audience: 'Principals & School Admins',
    summary: 'Full workspace for enrolment, fee structures, concessions, payments, SMS broadcasts, staff permissions, and school settings.',
    actions: ['Analytics & AI insights', 'Fee & receipt ledger', 'Staff & permission control']
  },
  {
    id: 'staff-portal',
    name: 'Staff Portal',
    badge: 'Web',
    audience: 'Teachers, Clerks & Accountants',
    summary: 'Focused daily workspace displaying only the modules permitted by each staff member’s 15-key permission profile.',
    actions: ['Mark class attendance', 'View student directory', 'Record permitted payments']
  },
  {
    id: 'gateway',
    name: 'School Access Gateway',
    badge: 'Web',
    audience: 'School-Code Lookup (/portal)',
    summary: 'Multi-tenant entry point where staff enter their institution code to open their school’s dedicated login flow.',
    actions: ['School code lookup', 'Role sign-in router', 'Zero cross-school leakage']
  },
  {
    id: 'agent-portal',
    name: 'Agent Portal',
    badge: 'Web',
    audience: 'Onboarding Partners',
    summary: 'Partner operations console to provision buyer schools, manage school user accounts, and track incoming demo enquiries.',
    actions: ['Provision school tenant', 'Create initial admins & staff', 'Manage enquiry follow-ups']
  },
  {
    id: 'rest-api',
    name: 'REST API',
    badge: 'API',
    audience: 'Node + Express + PostgreSQL Core',
    summary: 'Multi-tenant authenticated JSON backend enforcing school isolation, Zod validation, idempotency, and disk + Supabase persistence.',
    actions: ['Tenant-scoped JWT auth', 'Sequential ID & receipt generators', 'Twilio & Gemini gateways']
  }
];

export const CUSTOM_REQUEST_CHIPS = [
  'Report cards',
  'Timetables',
  'Online fee payments',
  'Parent access',
  'Custom reports'
] as const;

export const ONBOARDING_STEPS = [
  {
    step: '01',
    title: 'Book a demo',
    detail: 'Share your school size and workflows so we can show Vidyut against your daily routine.'
  },
  {
    step: '02',
    title: 'We provision your school',
    detail: 'Our onboarding team sets up your institution account and unique school code—no self-serve guesswork.'
  },
  {
    step: '03',
    title: 'Configure classes & fee structure',
    detail: 'We enter classes, sections, academic year dates, fee heads, and student records together.'
  },
  {
    step: '04',
    title: 'Issue staff logins & permissions',
    detail: 'Principals, teachers, office clerks, and accountants sign in with roles scoped to their tasks.'
  }
] as const;

export const FAQ_ITEMS: MarketingFaqItem[] = [
  {
    id: 'faq-messaging-payments',
    question: 'Can Vidyut send WhatsApp messages or collect online payments?',
    answer:
      'Parent alerts go out by SMS today. Payments are logged as cash, UPI, cheque or bank transfer with printable receipts. Tell us if you need more.'
  },
  {
    id: 'faq-parent-login',
    question: 'Do parents or students get a login?',
    answer: 'Not currently. Access is for admins, teachers and office staff.'
  },
  {
    id: 'faq-permissions',
    question: 'Can we restrict what accountants or teachers see?',
    answer: 'Yes, 15 permission keys control every module.'
  },
  {
    id: 'faq-onboarding',
    question: 'How do schools get onboarded?',
    answer: 'Book a demo; we set up your school with an institution code.'
  },
  {
    id: 'faq-custom-features',
    question: 'Can you add features we need?',
    answer: "Yes. Share your requirements and we'll scope them with you."
  },
  {
    id: 'faq-pricing',
    question: 'How much does it cost?',
    answer: "Request pricing and we'll send detailed pricing for your school."
  }
];

export const CONNECTED_WORKFLOWS: MarketingConnectedExample[] = [
  {
    index: '01',
    label: 'Admitting a student sets up guardian contacts and the initial class fee record together.'
  },
  {
    index: '02',
    label: 'Marking a student absent triggers optional parent SMS alerts directly from attendance.'
  },
  {
    index: '03',
    label: 'Recording an approved concession updates the student’s final fee and pending balance.'
  },
  {
    index: '04',
    label: 'Logging a cash, UPI, cheque, or bank payment updates dues and generates a numbered two-copy receipt.'
  },
  {
    index: '05',
    label: 'Staff permission keys govern module access across teacher, office, accountant, and admin logins.'
  },
  {
    index: '06',
    label: 'Principal dashboards read live enrolment, class attendance counts, and daily cash/UPI collections.'
  }
];

export const WHY_VIDYUT_BENEFITS: MarketingBenefit[] = [
  {
    index: '01',
    headline: 'Single admission entry',
    outcome:
      'Initializes student profiles, guardian numbers, registration IDs, and class fee records together.'
  },
  {
    index: '02',
    headline: 'Duplicate-safe fee & receipt ledger',
    outcome:
      'Applies concessions and idempotent payments cleanly alongside numbered two-copy PDF receipts.'
  },
  {
    index: '03',
    headline: 'Attendance linked to parent SMS',
    outcome:
      'Marks daily class roll call once and dispatches personalised SMS alerts for absent students.'
  },
  {
    index: '04',
    headline: 'Role-scoped staff permissions',
    outcome:
      'Separates admin, teacher, office, and accounts access using 15 permission keys across portals.'
  }
];
