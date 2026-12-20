export interface SaasFeatureItem {
  id: string;
  index: string;
  title: string;
  description: string;
  highlight: string;
}

export interface SaasShowcaseTab {
  id: string;
  label: string;
  title: string;
  routeLabel: string;
  description: string;
  points: string[];
  previewTag: string;
  previewRows: { label: string; value: string; accent?: boolean }[];
}

export interface SaasPricingTier {
  id: 'starter' | 'growth' | 'premium';
  name: string;
  pricePerStudent: number;
  recommended?: boolean;
  summary: string;
  scopeNote: string;
  features: string[];
}

export interface SaasFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const SAAS_NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'features', label: 'Features' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'about', label: 'About Us' },
  { id: 'contact', label: 'Contact' }
] as const;

export const SAAS_PROBLEMS = [
  {
    index: '01',
    pain: 'Managing student information across multiple records',
    detail: 'Admission forms, parent phone numbers, and fee cards live in separate registers that fall out of sync.',
    resolution: 'Single admission entry initializes profile, guardian contacts, and fee summary together.'
  },
  {
    index: '02',
    pain: 'Tracking attendance manually',
    detail: 'Paper registers slow down morning roll call and leave teachers re-typing absence messages.',
    resolution: 'Mark Present, Absent, or Late per class and trigger absentee parent SMS from one screen.'
  },
  {
    index: '03',
    pain: 'Keeping fee records organised',
    detail: 'Concessions, previous balances, and instalment updates require manual recalculation.',
    resolution: 'Configurable class fee heads and concessions update each student balance automatically.'
  },
  {
    index: '04',
    pain: 'Managing staff and administrative work',
    detail: 'Sharing one login across the office makes it difficult to separate teaching, accounts, and admin duties.',
    resolution: 'Dedicated staff logins governed by 15 module-level permissions and active/inactive controls.'
  },
  {
    index: '05',
    pain: 'Finding information across different systems',
    detail: 'Principals have to ask teachers for attendance counts and accounts staff for daily fee totals.',
    resolution: 'Live enrolment, class attendance, and daily cash/UPI totals appear in one view.'
  }
] as const;

export const SAAS_FEATURES: SaasFeatureItem[] = [
  {
    id: 'student-management',
    index: '01',
    title: 'Student Management',
    description:
      'Enrol students once to generate sequential registration IDs, store guardian contacts, and assign classes.',
    highlight: 'Bulk class promotion, status filters & archiving'
  },
  {
    id: 'attendance-management',
    index: '02',
    title: 'Attendance Management',
    description:
      'Mark daily student attendance as Present, Absent, or Late by class and section from any browser.',
    highlight: 'Bulk section roll call & absentee parent SMS'
  },
  {
    id: 'fee-management',
    index: '03',
    title: 'Fee Management',
    description:
      'Configure class-wise fee structures across tuition, admission, exam, books, transport, and uniform heads.',
    highlight: 'Concession logs & pending defaulter tracking'
  },
  {
    id: 'payment-tracking',
    index: '04',
    title: 'Payment Tracking',
    description:
      'Record fee payments via cash, UPI, cheque, or bank transfer with duplicate-prevention checks.',
    highlight: 'Sequential REC-00001 dual-copy A4 PDF receipts'
  },
  {
    id: 'staff-management',
    index: '05',
    title: 'Staff Management',
    description:
      'Create teacher and office accounts with dedicated credentials, active status toggles, and role limits.',
    highlight: '15 granular module permission keys'
  },
  {
    id: 'academic-class-management',
    index: '06',
    title: 'Academic & Class Setup',
    description:
      'Organise academic years, grade levels, and sections in one central structure shared across modules.',
    highlight: 'Unified class rosters & fee package mapping'
  },
  {
    id: 'reports-records',
    index: '07',
    title: 'Reports & Records',
    description:
      'Review active student headcount, daily collection splits, and class-wise attendance completion.',
    highlight: 'Printable receipts & defaulter summaries'
  },
  {
    id: 'bulk-sms',
    index: '08',
    title: 'Bulk SMS & Communication',
    description:
      'Send holiday notices, fee reminders, and absence alerts using 10 presets and custom templates.',
    highlight: 'Class, section & school-wide SMS logs'
  }
];

export const SAAS_SHOWCASE_TABS: SaasShowcaseTab[] = [
  {
    id: 'dashboard',
    label: 'Main Dashboard',
    title: 'Principal & Administration Overview',
    routeLabel: 'app.vidyut.school/admin/dashboard',
    description:
      'View active student enrolment, teaching staff count, daily cash and UPI collections, and class-wise attendance completion on one screen.',
    points: [
      'Live enrolment, teaching staff, and daily receipt totals',
      'Class-by-class Present, Absent, and Unmarked tracker',
      'Attention alerts highlighting unmarked daily registers'
    ],
    previewTag: 'Principal Overview',
    previewRows: [
      { label: 'Active Enrolment', value: 'School-wide student directory synced', accent: true },
      { label: "Today's Collections", value: 'Cash · UPI / QR · Bank / Cheque split' },
      { label: 'Class Attendance', value: 'Present · Absent · Unmarked breakdown' },
      { label: 'Attention Queue', value: 'Unmarked registers & absentee follow-ups' }
    ]
  },
  {
    id: 'students',
    label: 'Student Management',
    title: 'Student Directory & Admissions',
    routeLabel: 'app.vidyut.school/admin/students',
    description:
      'Enrol students with sequential registration numbers, filter by grade or fee status, promote entire class cohorts, and maintain parent details.',
    points: [
      'Auto-generated sequential registration numbers per school',
      'Search by student name, registration ID, or guardian phone',
      'Bulk class promotion and clean record archiving'
    ],
    previewTag: 'Admissions & Directory',
    previewRows: [
      { label: 'Registration ID', value: 'Auto-generated per school prefix (DEMO-014)', accent: true },
      { label: 'Guardian Contacts', value: 'Father, mother & emergency mobile linked' },
      { label: 'Fee Ledger Link', value: 'Class fee package initialized on admission' },
      { label: 'Cohort Actions', value: 'Promote class, edit profile, or archive cleanly' }
    ]
  },
  {
    id: 'attendance',
    label: 'Attendance',
    title: 'Daily Class Roll Call & Absentee SMS',
    routeLabel: 'app.vidyut.school/admin/attendance',
    description:
      'Select a class, section, and date to mark Present, Absent, or Late status in bulk, save attendance records cleanly, and dispatch absentee SMS alerts.',
    points: [
      'One-click Mark All Present or individual student toggles',
      'Live Present, Absent, and Late summary counters',
      'Direct absentee SMS dispatch from the same screen'
    ],
    previewTag: 'Daily Roll Call',
    previewRows: [
      { label: 'Filters', value: 'Class · Section · Attendance Date', accent: true },
      { label: 'Status Options', value: 'Present · Absent · Late per student' },
      { label: 'Bulk Controls', value: 'Mark all present & save class attendance' },
      { label: 'Parent Alerts', value: 'One-click SMS notification for absent students' }
    ]
  },
  {
    id: 'fees',
    label: 'Fee Management',
    title: 'Fee Structures, Concessions & Balances',
    routeLabel: 'app.vidyut.school/admin/fee-dashboard',
    description:
      'Define 7 class fee heads, apply approved concessions with audit reasons, track previous-year dues, and review pending fee balances by class.',
    points: [
      'Tuition, admission, exam, transport, books, uniform & other heads',
      'Approved concessions recalculate final balance immediately',
      'Class-wise fee collection and pending defaulter breakdown'
    ],
    previewTag: 'Fee Ledger Control',
    previewRows: [
      { label: 'Fee Heads', value: '7 configurable heads per academic year & class', accent: true },
      { label: 'Concessions', value: 'Reason-logged discounts adjust final due' },
      { label: 'Payment Split', value: 'Collected vs outstanding balance per class' },
      { label: 'Defaulters View', value: 'Sorted pending balance list with parent phone' }
    ]
  },
  {
    id: 'payments',
    label: 'Payment Records',
    title: 'Receipt Register & Dual-Copy A4 Print',
    routeLabel: 'app.vidyut.school/admin/payments',
    description:
      'Record payments across cash, UPI, cheque, or bank transfer with idempotency safeguards, SMS delivery status, and printable two-copy A4 receipts.',
    points: [
      'Sequential receipt numbering (REC-00001 onwards)',
      'Idempotency keys prevent accidental double entries',
      'One-click Print A4 Receipt (School Copy & Parent Copy)'
    ],
    previewTag: 'Receipt Register',
    previewRows: [
      { label: 'Receipt Sequence', value: 'Per-school sequential REC-00001 format', accent: true },
      { label: 'Payment Modes', value: 'Cash · UPI · Bank Transfer · Cheque · Other' },
      { label: 'Duplicate Guard', value: 'Idempotency key checks before saving' },
      { label: 'Receipt Output', value: 'Dual-copy A4 PDF & confirmation SMS retry' }
    ]
  },
  {
    id: 'staff',
    label: 'Staff Management',
    title: 'Staff Credentials & 15 Granular Permissions',
    routeLabel: 'app.vidyut.school/admin/staff',
    description:
      'Issue dedicated login usernames and passwords for teachers and office staff while selecting the exact module permissions each role is allowed to access.',
    points: [
      'Separate Teacher and Staff portals with custom employee IDs',
      'Granular permissions for students, attendance, fees & SMS',
      'Instant active/inactive toggle and password management'
    ],
    previewTag: 'Role & Access Matrix',
    previewRows: [
      { label: 'Portal Separation', value: 'Dedicated Admin vs Staff/Teacher login', accent: true },
      { label: 'Permission Keys', value: '15 keys across students, fees, payments & SMS' },
      { label: 'Account Status', value: 'Active / Inactive toggle enforced on API' },
      { label: 'Credential Control', value: 'Admin-managed staff usernames & resets' }
    ]
  },
  {
    id: 'sms',
    label: 'Bulk SMS',
    title: 'Parent SMS Presets & Campaigns',
    routeLabel: 'app.vidyut.school/admin/sms',
    description:
      'Compose personalised parent circulars, holiday announcements, PTM reminders, and fee alerts using dynamic student variables and track delivery logs.',
    points: [
      '10 built-in school SMS presets plus custom templates',
      'Dynamic {student_name}, {class_name}, and {due_amount} tags',
      'School-wide, class-wise, section-wise & delivery logs'
    ],
    previewTag: 'Parent Communication',
    previewRows: [
      { label: 'Built-in Presets', value: 'Absence, late, fee due, holiday, PTM & events', accent: true },
      { label: 'Variables', value: '{student_name}, {class_name}, {due_amount}, {date}' },
      { label: 'Target Scope', value: 'All school, class-wise, section-wise, or custom' },
      { label: 'Audit Trail', value: 'Per-school outbound SMS status & error logs' }
    ]
  }
];

export const SAAS_ONBOARDING_STEPS = [
  {
    step: '01',
    title: 'Set Up Your School',
    description: "We configure your institution and create your school's dedicated account."
  },
  {
    step: '02',
    title: 'Add Your Data',
    description: 'Bring your existing student, staff, class, and fee records into VIDYUT.'
  },
  {
    step: '03',
    title: 'Get Your Team Ready',
    description: 'Your administrators and staff learn how to use the platform.'
  },
  {
    step: '04',
    title: 'Manage Everything',
    description: "Start managing your school's daily operations from one connected system."
  }
] as const;

export const SAAS_WHY_BENEFITS = [
  {
    index: '01',
    title: 'Everything organised in one platform',
    description:
      'Student admissions, attendance, class fee structures, payment receipts, and staff logins share one structured record.'
  },
  {
    index: '02',
    title: 'Easy-to-understand interface',
    description:
      'Clear navigation and plain operational labels help teachers and office clerks start working without steep learning curves.'
  },
  {
    index: '03',
    title: 'School-specific access and data separation',
    description:
      'Every institution signs in through its own school code and accesses only its own students, staff, attendance, and fee records.'
  },
  {
    index: '04',
    title: 'Less repetitive administrative work',
    description:
      'Entering a student once sets up registration IDs and fee ledgers automatically, while payments update balances and receipts together.'
  },
  {
    index: '05',
    title: 'Accessible from supported devices',
    description:
      'Use VIDYUT in modern web browsers across office desktops, laptops, tablets, and mobile devices.'
  },
  {
    index: '06',
    title: 'Centralised records and information',
    description:
      'Principals and administrators can look up student details, fee balances, or receipt history in moments without searching paper files.'
  },
  {
    index: '07',
    title: 'Ongoing product improvements and support',
    description:
      'PSSR Technologies works directly with onboarded schools to support daily usage and scope additional workflows as your school grows.'
  }
] as const;

export const SAAS_PRICING_TIERS: SaasPricingTier[] = [
  {
    id: 'starter',
    name: 'STARTER',
    pricePerStudent: 8,
    summary: 'For schools looking to organise their essential operations.',
    scopeNote: 'Core administration & daily attendance',
    features: [
      'Dedicated school account & school-code portal login',
      'Student admissions, registration IDs & parent directory',
      'Daily class & section attendance marking',
      'Academic years, classes & section setup',
      'Role-based admin & teacher access controls'
    ]
  },
  {
    id: 'growth',
    name: 'GROWTH',
    pricePerStudent: 12,
    recommended: true,
    summary: 'For schools looking for a more complete school management experience.',
    scopeNote: 'Includes Starter + complete fee & receipt operations',
    features: [
      'Everything in Starter',
      'Configurable 7-head class fee structures & concessions',
      'Duplicate-safe Cash, UPI, Cheque & Bank payment logging',
      'Numbered dual-copy A4 PDF fee receipts (REC-00001)',
      '15 granular staff permission keys & fee defaulter views',
      'Principal daily collection & class attendance dashboards'
    ]
  },
  {
    id: 'premium',
    name: 'PREMIUM',
    pricePerStudent: 18,
    summary: 'For schools that need advanced capabilities and enhanced support.',
    scopeNote: 'Includes Growth + SMS campaigns & guided onboarding',
    features: [
      'Everything in Growth',
      'Bulk SMS presets, custom templates & campaign logs',
      'One-click absentee & payment confirmation SMS workflows',
      'AI-assisted SMS notice & fee reminder drafting',
      'Guided record setup & staff training assistance',
      'Priority support for custom workflow scoping'
    ]
  }
];

export const SAAS_TRUST_POINTS = [
  {
    title: 'Dedicated Institution Accounts',
    description:
      'Each school receives its own institution code and isolated portal workspace. Staff log in strictly to the school where they hold an active membership.'
  },
  {
    title: 'Admin & Staff Role Boundaries',
    description:
      'Administrators manage school-wide configuration and permissions, while teachers, clerks, and accountants access only the modules granted to them.'
  },
  {
    title: 'Database-Backed Separation',
    description:
      'Tenant identifiers and school-level access checks keep every school’s student, attendance, fee, payment, and SMS records separate.'
  },
  {
    title: 'Central Platform Stewardship',
    description:
      'VIDYUT handles platform provisioning, updates, and technical maintenance while your school stays in control of its own operational records.'
  }
] as const;

export const SAAS_FAQS: SaasFaqItem[] = [
  {
    id: 'what-is-vidyut',
    question: 'What is VIDYUT?',
    answer:
      'VIDYUT is a school management SaaS platform built by PSSR Technologies that brings student records, daily attendance, class fee structures, payment receipts, staff permissions, and parent SMS alerts into one web system.'
  },
  {
    id: 'small-schools',
    question: 'Is VIDYUT suitable for small schools?',
    answer:
      'Yes. Because pricing is calculated per student and setup is guided by our team, small and mid-sized schools can start with core student and attendance workflows without buying complex hardware or paying for unused modules.'
  },
  {
    id: 'how-to-onboard',
    question: 'How can we onboard our school?',
    answer:
      'Request a demo using the form below. After a walkthrough, our onboarding team configures your school account, creates your unique school code, sets up classes and academic year settings, and issues administrator credentials.'
  },
  {
    id: 'import-records',
    question: 'Can we import our existing student records?',
    answer:
      'During onboarding, our team works with your office staff to bring your existing student, class, and fee records into VIDYUT cleanly so you do not have to start from zero.'
  },
  {
    id: 'multiple-schools',
    question: 'Can multiple schools use the platform?',
    answer:
      'Yes. VIDYUT is built as a multi-school platform where each institution gets its own school code, dedicated portal login, and strictly separated student, fee, attendance, and staff data.'
  },
  {
    id: 'staff-access',
    question: 'Can different staff members have different access?',
    answer:
      'Yes. Administrators can create individual teacher and office staff logins and assign 15 granular permissions across student directory, attendance marking, fee views, payment recording, and SMS campaigns.'
  },
  {
    id: 'pricing-calculated',
    question: 'How is pricing calculated?',
    answer:
      'Proposed subscription tiers are calculated per student per month (Starter ₹8, Growth ₹12, or Premium ₹18) based on your active student strength. SMS usage, optional third-party payment gateway charges, and special setup requests may be charged separately where applicable.'
  },
  {
    id: 'training-provided',
    question: 'Is training provided?',
    answer:
      'Yes. Part of our onboarding process includes walking your principal, office team, accountants, and teachers through their daily workflows so everyone is comfortable using the platform.'
  },
  {
    id: 'contact-team',
    question: 'How can we contact the VIDYUT team?',
    answer:
      'You can submit the Request a Demo form on this page or email our onboarding team directly at agent@pssr.com.'
  },
  {
    id: 'personalised-demo',
    question: 'Can we request a personalised demonstration?',
    answer:
      'Yes. Share your school name, city, and approximate student strength in the contact form below and our team will schedule a tailored walkthrough around your school’s workflows.'
  }
];

export const SAAS_CONTACT_INFO = {
  company: 'PSSR Technologies',
  brand: 'VIDYUT',
  tagline: 'Schools, Made Simpler.',
  email: 'agent@pssr.com'
} as const;
