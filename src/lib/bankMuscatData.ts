export type GradeCode = 'G1' | 'G2' | 'G3' | 'G4' | 'G5' | 'G6' | 'G7' | 'G8';

export type QualificationLevel = 'Diploma' | "Bachelor's" | "Master's" | 'PhD';

export type CertificationCode =
  | 'ACCA'
  | 'CFA'
  | 'FRM'
  | 'CAMS'
  | 'CISSP'
  | 'SHRM-CP'
  | 'CIPD';

export type DepartmentName =
  | 'Personal Banking'
  | 'Corporate Banking'
  | 'Treasury'
  | 'Islamic Banking (Meethaq)'
  | 'Risk'
  | 'Compliance'
  | 'IT'
  | 'Finance'
  | 'HR'
  | 'Operations';

export interface GradeDefinition {
  grade: GradeCode;
  title: string;
  tierSummary: string;
}

export interface SalaryRange {
  grade: GradeCode;
  min: number;
  max: number;
}

export interface JobRole {
  id: string;
  title: string;
  department: DepartmentName;
  grade: GradeCode;
  relevantCertifications: CertificationCode[];
}

export interface CertificationDefinition {
  code: CertificationCode;
  fullName: string;
  domain: string;
}

export interface EmployeeRecord {
  employeeId: string;
  department: DepartmentName;
  job: string;
  grade: GradeCode;
  salary: number;
  experience: number;
  qualification: QualificationLevel;
}

export const FICTIONAL_CASE_DISCLAIMER =
  'Academic Case Study — Fictional Bank Muscat Data: All employee records, grade structures, salary ranges in OMR, and compensation policies in this application are fictional academic data, not actual Bank Muscat internal information.';

export const FIELD_OF_STUDY_OPTIONS: string[] = [
  'Accounting',
  'Finance',
  'Banking and Finance',
  'Business Administration',
  'Economics',
  'Computer Science',
  'Information Technology',
  'Cybersecurity',
  'Software Engineering',
  'Human Resources',
  'Law',
  'Islamic Finance',
  'Mathematics',
  'Statistics',
  'Other',
];

export const PREVIOUS_JOB_TITLE_OPTIONS: string[] = [
  'Teller',
  'Customer Service Officer',
  'Personal Banking Officer',
  'Branch Manager',
  'Relationship Officer',
  'Relationship Manager',
  'Credit Analyst',
  'Treasury Officer',
  'Treasury Analyst',
  'Islamic Banking Officer',
  'Islamic Finance Specialist',
  'Risk Analyst',
  'Senior Risk Analyst',
  'Compliance Officer',
  'AML Analyst',
  'IT Support Officer',
  'Software Developer',
  'Cybersecurity Analyst',
  'IT Manager',
  'Accountant',
  'Financial Analyst',
  'Finance Manager',
  'HR Coordinator',
  'HR Officer',
  'Recruitment Specialist',
  'HR Manager',
  'Operations Officer',
  'Senior Operations Analyst',
  'Operations Manager',
  'Administrative Support Assistant',
  'Other',
];

// Grade hierarchy: G1 highest -> G8 lowest
export const GRADE_DEFINITIONS: GradeDefinition[] = [
  {
    grade: 'G1',
    title: 'Executive Leadership',
    tierSummary: 'C-suite and enterprise division executives',
  },
  {
    grade: 'G2',
    title: 'Senior Leadership',
    tierSummary: 'Department and function heads reporting to executives',
  },
  {
    grade: 'G3',
    title: 'Senior Management',
    tierSummary: 'Functional and specialist managers leading teams',
  },
  {
    grade: 'G4',
    title: 'Department Management',
    tierSummary: 'Branch managers and senior client relationship leads',
  },
  {
    grade: 'G5',
    title: 'Senior Professional',
    tierSummary: 'Senior analysts, developers and specialist practitioners',
  },
  {
    grade: 'G6',
    title: 'Professional',
    tierSummary: 'Core banking, risk, finance, HR and operations officers',
  },
  {
    grade: 'G7',
    title: 'Junior Professional/Operational',
    tierSummary: 'Frontline branch service and IT support specialists',
  },
  {
    grade: 'G8',
    title: 'Administrative/Support',
    tierSummary: 'Clerical, records and administrative support roles',
  },
];

export const DEFAULT_SALARY_RANGES: Record<GradeCode, SalaryRange> = {
  G1: { grade: 'G1', min: 4000, max: 5000 },
  G2: { grade: 'G2', min: 3200, max: 3900 },
  G3: { grade: 'G3', min: 2500, max: 3100 },
  G4: { grade: 'G4', min: 2000, max: 2400 },
  G5: { grade: 'G5', min: 1500, max: 1900 },
  G6: { grade: 'G6', min: 1100, max: 1400 },
  G7: { grade: 'G7', min: 750, max: 1000 },
  G8: { grade: 'G8', min: 500, max: 700 },
};

export const CERTIFICATIONS: CertificationDefinition[] = [
  {
    code: 'ACCA',
    fullName: 'Association of Chartered Certified Accountants',
    domain: 'Accounting, Financial Reporting & Audit',
  },
  {
    code: 'CFA',
    fullName: 'Chartered Financial Analyst',
    domain: 'Investments, Treasury & Corporate Finance',
  },
  {
    code: 'FRM',
    fullName: 'Financial Risk Manager',
    domain: 'Credit, Market & Operational Risk',
  },
  {
    code: 'CAMS',
    fullName: 'Certified Anti-Money Laundering Specialist',
    domain: 'AML, KYC & Financial Crime Compliance',
  },
  {
    code: 'CISSP',
    fullName: 'Certified Information Systems Security Professional',
    domain: 'Cybersecurity & Information Assurance',
  },
  {
    code: 'SHRM-CP',
    fullName: 'SHRM Certified Professional',
    domain: 'Human Resources & Talent Operations',
  },
  {
    code: 'CIPD',
    fullName: 'Chartered Institute of Personnel and Development',
    domain: 'People Management & Reward Strategy',
  },
];

export const DEPARTMENTS: DepartmentName[] = [
  'Personal Banking',
  'Corporate Banking',
  'Treasury',
  'Islamic Banking (Meethaq)',
  'Risk',
  'Compliance',
  'IT',
  'Finance',
  'HR',
  'Operations',
];

export const JOB_CATALOGUE: JobRole[] = [
  // Personal Banking
  {
    id: 'pb-teller',
    title: 'Teller',
    department: 'Personal Banking',
    grade: 'G7',
    relevantCertifications: [],
  },
  {
    id: 'pb-cso',
    title: 'Customer Service Officer',
    department: 'Personal Banking',
    grade: 'G7',
    relevantCertifications: [],
  },
  {
    id: 'pb-pbo',
    title: 'Personal Banking Officer',
    department: 'Personal Banking',
    grade: 'G6',
    relevantCertifications: ['CFA', 'CAMS'],
  },
  {
    id: 'pb-bm',
    title: 'Branch Manager',
    department: 'Personal Banking',
    grade: 'G4',
    relevantCertifications: ['CFA', 'CAMS', 'CIPD'],
  },

  // Corporate Banking
  {
    id: 'cb-ro',
    title: 'Relationship Officer',
    department: 'Corporate Banking',
    grade: 'G6',
    relevantCertifications: ['CFA', 'ACCA'],
  },
  {
    id: 'cb-rm',
    title: 'Relationship Manager',
    department: 'Corporate Banking',
    grade: 'G4',
    relevantCertifications: ['CFA', 'ACCA', 'FRM'],
  },
  {
    id: 'cb-head',
    title: 'Head of Corporate Banking',
    department: 'Corporate Banking',
    grade: 'G2',
    relevantCertifications: ['CFA', 'ACCA', 'FRM'],
  },

  // Treasury
  {
    id: 'tr-officer',
    title: 'Treasury Officer',
    department: 'Treasury',
    grade: 'G6',
    relevantCertifications: ['CFA', 'FRM'],
  },
  {
    id: 'tr-analyst',
    title: 'Treasury Analyst',
    department: 'Treasury',
    grade: 'G5',
    relevantCertifications: ['CFA', 'FRM'],
  },
  {
    id: 'tr-head',
    title: 'Head of Treasury',
    department: 'Treasury',
    grade: 'G2',
    relevantCertifications: ['CFA', 'FRM'],
  },

  // Islamic Banking (Meethaq)
  {
    id: 'ib-officer',
    title: 'Islamic Banking Officer',
    department: 'Islamic Banking (Meethaq)',
    grade: 'G6',
    relevantCertifications: ['ACCA', 'CFA', 'CAMS'],
  },
  {
    id: 'ib-specialist',
    title: 'Islamic Finance Specialist',
    department: 'Islamic Banking (Meethaq)',
    grade: 'G5',
    relevantCertifications: ['ACCA', 'CFA', 'FRM'],
  },
  {
    id: 'ib-manager',
    title: 'Islamic Banking Manager',
    department: 'Islamic Banking (Meethaq)',
    grade: 'G3',
    relevantCertifications: ['ACCA', 'CFA', 'FRM'],
  },

  // Risk
  {
    id: 'rk-analyst',
    title: 'Risk Analyst',
    department: 'Risk',
    grade: 'G6',
    relevantCertifications: ['FRM', 'CFA'],
  },
  {
    id: 'rk-senior',
    title: 'Senior Risk Analyst',
    department: 'Risk',
    grade: 'G5',
    relevantCertifications: ['FRM', 'CFA', 'CAMS'],
  },
  {
    id: 'rk-manager',
    title: 'Risk Manager',
    department: 'Risk',
    grade: 'G3',
    relevantCertifications: ['FRM', 'CFA'],
  },
  {
    id: 'rk-head',
    title: 'Head of Risk',
    department: 'Risk',
    grade: 'G2',
    relevantCertifications: ['FRM', 'CFA', 'CAMS'],
  },

  // Compliance
  {
    id: 'cp-officer',
    title: 'Compliance Officer',
    department: 'Compliance',
    grade: 'G6',
    relevantCertifications: ['CAMS'],
  },
  {
    id: 'cp-aml',
    title: 'AML Analyst',
    department: 'Compliance',
    grade: 'G5',
    relevantCertifications: ['CAMS', 'FRM'],
  },
  {
    id: 'cp-manager',
    title: 'Compliance Manager',
    department: 'Compliance',
    grade: 'G3',
    relevantCertifications: ['CAMS'],
  },

  // IT
  {
    id: 'it-support',
    title: 'IT Support Officer',
    department: 'IT',
    grade: 'G7',
    relevantCertifications: ['CISSP'],
  },
  {
    id: 'it-dev',
    title: 'Software Developer',
    department: 'IT',
    grade: 'G5',
    relevantCertifications: ['CISSP'],
  },
  {
    id: 'it-cyber',
    title: 'Cybersecurity Analyst',
    department: 'IT',
    grade: 'G5',
    relevantCertifications: ['CISSP', 'CAMS'],
  },
  {
    id: 'it-manager',
    title: 'IT Manager',
    department: 'IT',
    grade: 'G3',
    relevantCertifications: ['CISSP'],
  },
  {
    id: 'it-cio',
    title: 'CIO',
    department: 'IT',
    grade: 'G1',
    relevantCertifications: ['CISSP'],
  },

  // Finance
  {
    id: 'fn-accountant',
    title: 'Accountant',
    department: 'Finance',
    grade: 'G6',
    relevantCertifications: ['ACCA'],
  },
  {
    id: 'fn-analyst',
    title: 'Financial Analyst',
    department: 'Finance',
    grade: 'G5',
    relevantCertifications: ['ACCA', 'CFA'],
  },
  {
    id: 'fn-manager',
    title: 'Finance Manager',
    department: 'Finance',
    grade: 'G3',
    relevantCertifications: ['ACCA', 'CFA'],
  },
  {
    id: 'fn-cfo',
    title: 'CFO',
    department: 'Finance',
    grade: 'G1',
    relevantCertifications: ['ACCA', 'CFA'],
  },

  // HR
  {
    id: 'hr-officer',
    title: 'HR Officer',
    department: 'HR',
    grade: 'G6',
    relevantCertifications: ['SHRM-CP', 'CIPD'],
  },
  {
    id: 'hr-recruitment',
    title: 'Recruitment Specialist',
    department: 'HR',
    grade: 'G5',
    relevantCertifications: ['SHRM-CP', 'CIPD'],
  },
  {
    id: 'hr-manager',
    title: 'HR Manager',
    department: 'HR',
    grade: 'G3',
    relevantCertifications: ['SHRM-CP', 'CIPD'],
  },

  // Operations
  {
    id: 'op-admin-support',
    title: 'Administrative Support Assistant',
    department: 'Operations',
    grade: 'G8',
    relevantCertifications: [],
  },
  {
    id: 'op-officer',
    title: 'Operations Officer',
    department: 'Operations',
    grade: 'G6',
    relevantCertifications: ['CAMS'],
  },
  {
    id: 'op-senior',
    title: 'Senior Operations Analyst',
    department: 'Operations',
    grade: 'G5',
    relevantCertifications: ['FRM', 'CAMS'],
  },
  {
    id: 'op-manager',
    title: 'Operations Manager',
    department: 'Operations',
    grade: 'G3',
    relevantCertifications: ['FRM', 'CAMS'],
  },
];

// 46 fictional employee records across all 8 grades (G1 highest - G8 lowest) and all 10 departments.
// Every salary strictly resides within its assigned grade's fictional monthly salary range (OMR).
export const FICTIONAL_EMPLOYEES: EmployeeRecord[] = [
  // G8 (500-700)
  { employeeId: 'BMF-001', department: 'Operations', job: 'Administrative Support Assistant', grade: 'G8', salary: 540, experience: 1, qualification: 'Diploma' },
  { employeeId: 'BMF-002', department: 'Operations', job: 'Administrative Support Assistant', grade: 'G8', salary: 595, experience: 3, qualification: 'Diploma' },
  { employeeId: 'BMF-003', department: 'Operations', job: 'Administrative Support Assistant', grade: 'G8', salary: 660, experience: 6, qualification: "Bachelor's" },

  // G7 (750-1000)
  { employeeId: 'BMF-004', department: 'Personal Banking', job: 'Teller', grade: 'G7', salary: 780, experience: 1, qualification: 'Diploma' },
  { employeeId: 'BMF-005', department: 'Personal Banking', job: 'Teller', grade: 'G7', salary: 850, experience: 3, qualification: "Bachelor's" },
  { employeeId: 'BMF-006', department: 'Personal Banking', job: 'Teller', grade: 'G7', salary: 930, experience: 6, qualification: "Bachelor's" },
  { employeeId: 'BMF-007', department: 'Personal Banking', job: 'Customer Service Officer', grade: 'G7', salary: 800, experience: 2, qualification: "Bachelor's" },
  { employeeId: 'BMF-008', department: 'Personal Banking', job: 'Customer Service Officer', grade: 'G7', salary: 910, experience: 5, qualification: "Bachelor's" },
  { employeeId: 'BMF-009', department: 'IT', job: 'IT Support Officer', grade: 'G7', salary: 810, experience: 2, qualification: 'Diploma' },
  { employeeId: 'BMF-010', department: 'IT', job: 'IT Support Officer', grade: 'G7', salary: 940, experience: 5, qualification: "Bachelor's" },

  // G6 (1100-1400)
  { employeeId: 'BMF-011', department: 'Personal Banking', job: 'Personal Banking Officer', grade: 'G6', salary: 1160, experience: 2, qualification: "Bachelor's" },
  { employeeId: 'BMF-012', department: 'Personal Banking', job: 'Personal Banking Officer', grade: 'G6', salary: 1290, experience: 5, qualification: "Bachelor's" },
  { employeeId: 'BMF-013', department: 'Corporate Banking', job: 'Relationship Officer', grade: 'G6', salary: 1220, experience: 3, qualification: "Bachelor's" },
  { employeeId: 'BMF-014', department: 'Treasury', job: 'Treasury Officer', grade: 'G6', salary: 1250, experience: 4, qualification: "Bachelor's" },
  { employeeId: 'BMF-015', department: 'Islamic Banking (Meethaq)', job: 'Islamic Banking Officer', grade: 'G6', salary: 1200, experience: 3, qualification: "Bachelor's" },
  { employeeId: 'BMF-016', department: 'Risk', job: 'Risk Analyst', grade: 'G6', salary: 1260, experience: 4, qualification: "Bachelor's" },
  { employeeId: 'BMF-017', department: 'Compliance', job: 'Compliance Officer', grade: 'G6', salary: 1240, experience: 3, qualification: "Bachelor's" },
  { employeeId: 'BMF-018', department: 'Finance', job: 'Accountant', grade: 'G6', salary: 1300, experience: 5, qualification: "Bachelor's" },
  { employeeId: 'BMF-019', department: 'HR', job: 'HR Officer', grade: 'G6', salary: 1180, experience: 2, qualification: "Bachelor's" },
  { employeeId: 'BMF-020', department: 'HR', job: 'HR Officer', grade: 'G6', salary: 1260, experience: 4, qualification: "Bachelor's" },
  { employeeId: 'BMF-021', department: 'HR', job: 'HR Officer', grade: 'G6', salary: 1340, experience: 7, qualification: "Master's" },
  { employeeId: 'BMF-022', department: 'Operations', job: 'Operations Officer', grade: 'G6', salary: 1210, experience: 3, qualification: "Bachelor's" },

  // G5 (1500-1900)
  { employeeId: 'BMF-023', department: 'Treasury', job: 'Treasury Analyst', grade: 'G5', salary: 1660, experience: 4, qualification: "Master's" },
  { employeeId: 'BMF-024', department: 'Islamic Banking (Meethaq)', job: 'Islamic Finance Specialist', grade: 'G5', salary: 1720, experience: 5, qualification: "Master's" },
  { employeeId: 'BMF-025', department: 'Risk', job: 'Senior Risk Analyst', grade: 'G5', salary: 1780, experience: 6, qualification: "Master's" },
  { employeeId: 'BMF-026', department: 'Compliance', job: 'AML Analyst', grade: 'G5', salary: 1640, experience: 4, qualification: "Bachelor's" },
  { employeeId: 'BMF-027', department: 'IT', job: 'Software Developer', grade: 'G5', salary: 1700, experience: 4, qualification: "Bachelor's" },
  { employeeId: 'BMF-028', department: 'IT', job: 'Software Developer', grade: 'G5', salary: 1820, experience: 7, qualification: "Master's" },
  { employeeId: 'BMF-029', department: 'IT', job: 'Cybersecurity Analyst', grade: 'G5', salary: 1790, experience: 6, qualification: "Bachelor's" },
  { employeeId: 'BMF-030', department: 'Finance', job: 'Financial Analyst', grade: 'G5', salary: 1690, experience: 5, qualification: "Bachelor's" },
  { employeeId: 'BMF-031', department: 'HR', job: 'Recruitment Specialist', grade: 'G5', salary: 1620, experience: 4, qualification: "Bachelor's" },
  { employeeId: 'BMF-032', department: 'Operations', job: 'Senior Operations Analyst', grade: 'G5', salary: 1750, experience: 6, qualification: "Bachelor's" },

  // G4 (2000-2400)
  { employeeId: 'BMF-033', department: 'Personal Banking', job: 'Branch Manager', grade: 'G4', salary: 2160, experience: 7, qualification: "Bachelor's" },
  { employeeId: 'BMF-034', department: 'Personal Banking', job: 'Branch Manager', grade: 'G4', salary: 2310, experience: 10, qualification: "Master's" },
  { employeeId: 'BMF-035', department: 'Corporate Banking', job: 'Relationship Manager', grade: 'G4', salary: 2250, experience: 8, qualification: "Master's" },

  // G3 (2500-3100)
  { employeeId: 'BMF-036', department: 'Islamic Banking (Meethaq)', job: 'Islamic Banking Manager', grade: 'G3', salary: 2820, experience: 9, qualification: "Master's" },
  { employeeId: 'BMF-037', department: 'Risk', job: 'Risk Manager', grade: 'G3', salary: 2900, experience: 10, qualification: "Master's" },
  { employeeId: 'BMF-038', department: 'Compliance', job: 'Compliance Manager', grade: 'G3', salary: 2780, experience: 8, qualification: "Master's" },
  { employeeId: 'BMF-039', department: 'IT', job: 'IT Manager', grade: 'G3', salary: 2940, experience: 10, qualification: "Master's" },
  { employeeId: 'BMF-040', department: 'Finance', job: 'Finance Manager', grade: 'G3', salary: 2880, experience: 9, qualification: "Master's" },
  { employeeId: 'BMF-041', department: 'HR', job: 'HR Manager', grade: 'G3', salary: 2740, experience: 8, qualification: "Master's" },
  { employeeId: 'BMF-042', department: 'Operations', job: 'Operations Manager', grade: 'G3', salary: 2760, experience: 9, qualification: "Bachelor's" },

  // G2 (3200-3900)
  { employeeId: 'BMF-043', department: 'Corporate Banking', job: 'Head of Corporate Banking', grade: 'G2', salary: 3620, experience: 14, qualification: "Master's" },
  { employeeId: 'BMF-044', department: 'Risk', job: 'Head of Risk', grade: 'G2', salary: 3740, experience: 15, qualification: 'PhD' },

  // G1 (4000-5000)
  { employeeId: 'BMF-045', department: 'IT', job: 'CIO', grade: 'G1', salary: 4600, experience: 17, qualification: "Master's" },
  { employeeId: 'BMF-046', department: 'Finance', job: 'CFO', grade: 'G1', salary: 4750, experience: 18, qualification: "Master's" },
];
