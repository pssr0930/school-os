export type CampusZone = 'students' | 'attendance' | 'fees' | 'payments' | 'staff' | 'analytics';

export type CampusAnchorId =
  | 'gate'
  | 'classrooms'
  | 'staffWing'
  | 'adminWing'
  | 'tower'
  | 'courtyard';

export interface AnchorScreenPoint {
  x: number;
  y: number;
  visible: boolean;
}

export type AnchorScreenMap = Record<CampusAnchorId, AnchorScreenPoint>;

export type RoleChapterId =
  | 'problem'
  | 'teacher'
  | 'office-admin'
  | 'accountant'
  | 'principal'
  | 'close';

export interface ChapterZoneTag {
  anchor: CampusAnchorId;
  label: string;
}

export interface CameraPose {
  position: [number, number, number];
  target: [number, number, number];
}

export interface RoleChapter {
  id: RoleChapterId;
  index: number;
  counter: string;
  tabLabel: string;
  shortMobileLabel: string;
  roleLabel: string;
  statement: string;
  subline?: string;
  beforeSteps: string[];
  afterSteps: string[];
  readoutTitle: string;
  readout: string;
  mirrored: boolean;
  anchorZones: ChapterZoneTag[];
  pullbackAnchorZones?: ChapterZoneTag[];
  litZones: CampusAnchorId[] | 'all';
  camera: CameraPose;
  pullbackCamera?: CameraPose;
}

/**
 * Role-based campus narrative.
 * Every BEFORE / WITH VIDYUT line is verified against server/src and client/src in COPY_AUDIT.md.
 */
export const ROLE_CHAPTERS: RoleChapter[] = [
  {
    id: 'problem',
    index: 0,
    counter: '01 / 06',
    tabLabel: 'PROBLEM',
    shortMobileLabel: '01',
    roleLabel: 'THE PROBLEM',
    statement: "Running a school shouldn't feel like running six different jobs.",
    beforeSteps: [],
    afterSteps: [],
    readoutTitle: '',
    readout: '',
    mirrored: false,
    anchorZones: [
      { anchor: 'classrooms', label: 'ATTENDANCE SHEETS' },
      { anchor: 'courtyard', label: 'WHATSAPP GROUPS' },
      { anchor: 'gate', label: 'ADMISSION FORMS' },
      { anchor: 'adminWing', label: 'FEE REGISTERS' },
      { anchor: 'staffWing', label: 'LOG BOOKS' },
      { anchor: 'tower', label: 'FEE CARDS' }
    ],
    litZones: [],
    camera: {
      position: [-11.5, 4.6, 14.8],
      target: [-0.2, 1.4, 0.2]
    }
  },
  {
    id: 'teacher',
    index: 1,
    counter: '02 / 06',
    tabLabel: 'TEACHER',
    shortMobileLabel: '02',
    roleLabel: 'TEACHER',
    statement: 'Mark attendance once. Done.',
    beforeSteps: [
      'Mark attendance on paper',
      'Type the update into WhatsApp groups',
      'Repeat for every class, every day'
    ],
    afterSteps: [
      'Mark attendance in one place',
      'Send absentee SMS alerts from the same screen'
    ],
    readoutTitle: 'CLASSROOMS',
    readout: 'ATTENDANCE / MARKED',
    mirrored: false,
    anchorZones: [{ anchor: 'classrooms', label: 'CLASSROOMS · ROLL CALL' }],
    litZones: ['classrooms'],
    camera: {
      position: [3.2, 3.1, 10.6],
      target: [-2.4, 1.35, 1.4]
    }
  },
  {
    id: 'office-admin',
    index: 2,
    counter: '03 / 06',
    tabLabel: 'OFFICE',
    shortMobileLabel: '03',
    roleLabel: 'OFFICE ADMIN',
    statement: 'Every admission, recorded once.',
    beforeSteps: [
      'Write each admission by hand',
      'Work out the fee, add the concession',
      'Copy it into another book'
    ],
    afterSteps: ['Admission, fee and concession in one student record'],
    readoutTitle: 'ADMIN SECTION',
    readout: 'RECORDS / IN ONE PLACE',
    mirrored: true,
    anchorZones: [{ anchor: 'staffWing', label: 'ADMIN SECTION · ADMISSIONS' }],
    litZones: ['staffWing'],
    camera: {
      position: [2.6, 4.9, 10.6],
      target: [-0.2, 1.7, -0.4]
    }
  },
  {
    id: 'accountant',
    index: 3,
    counter: '04 / 06',
    tabLabel: 'ACCOUNTS',
    shortMobileLabel: '04',
    roleLabel: 'ACCOUNTANT',
    statement: 'Log the payment. Everything else follows.',
    beforeSteps: [
      'Check the log book',
      'Update the log book',
      'Update the fee card',
      'Still unsure the payment was collected'
    ],
    afterSteps: ['Log the payment once', 'Fee record updates from it'],
    readoutTitle: 'ACCOUNTS SECTION',
    readout: 'FEE · TERM 2',
    mirrored: false,
    anchorZones: [{ anchor: 'adminWing', label: 'ACCOUNTS SECTION · FEE LEDGER' }],
    litZones: ['adminWing'],
    camera: {
      position: [9.8, 4.9, 10.2],
      target: [1.9, 1.45, 0.7]
    }
  },
  {
    id: 'principal',
    index: 4,
    counter: '05 / 06',
    tabLabel: 'PRINCIPAL',
    shortMobileLabel: '05',
    roleLabel: 'PRINCIPAL',
    statement: 'See attendance and fees without asking anyone.',
    beforeSteps: [
      'Ask the teachers for attendance',
      'Ask the accounts office for fee details',
      'Wait for each answer'
    ],
    afterSteps: ['Open attendance and fee details yourself'],
    readoutTitle: 'CLOCK TOWER',
    readout: 'ANALYTICS / OVERVIEW',
    mirrored: true,
    anchorZones: [{ anchor: 'tower', label: 'CLOCK TOWER · OVERVIEW' }],
    pullbackAnchorZones: [{ anchor: 'tower', label: 'ALL WINGS · CONNECTED' }],
    litZones: ['tower'],
    camera: {
      position: [-7.2, 5.6, 12.2],
      target: [-1.8, 2.35, -0.4]
    },
    pullbackCamera: {
      position: [-11.6, 8.9, 16.6],
      target: [-2.1, 1.15, 0.8]
    }
  },
  {
    id: 'close',
    index: 5,
    counter: '06 / 06',
    tabLabel: 'ONE SYSTEM',
    shortMobileLabel: '06',
    roleLabel: 'ONE SYSTEM',
    statement: '01 One system. 02 One record. 03 One view.',
    subline: 'Teachers, office, accounts and principal, on the same records.',
    beforeSteps: [],
    afterSteps: [],
    readoutTitle: '',
    readout: '',
    mirrored: false,
    anchorZones: [],
    litZones: 'all',
    camera: {
      position: [-10.6, 4.35, 14.2],
      target: [0.0, 1.55, 0.2]
    }
  }
];

export const HERO_CAMERA: CameraPose = {
  position: [-11.5, 4.6, 14.8],
  target: [-0.2, 1.4, 0.2]
};
