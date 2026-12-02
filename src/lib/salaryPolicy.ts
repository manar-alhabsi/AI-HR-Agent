import {
  CERTIFICATIONS,
  DEFAULT_SALARY_RANGES,
  FICTIONAL_EMPLOYEES,
  GRADE_DEFINITIONS,
  JOB_CATALOGUE,
  type CertificationCode,
  type DepartmentName,
  type EmployeeRecord,
  type GradeCode,
  type JobRole,
  type QualificationLevel,
  type SalaryRange,
} from './bankMuscatData.ts';

export type DecisionStatus = 'Pending' | 'Approved' | 'Rejected';

export type ExpectationAlignment = 'below' | 'close' | 'above';

export interface CandidateCertificationInput {
  code: CertificationCode;
  isRelevant: boolean;
}

export interface CandidateEvaluationInput {
  candidateId: string;
  candidateName: string;
  department: DepartmentName;
  jobId: string;
  qualification: QualificationLevel;
  fieldOfStudy: string;
  totalExperience: number;
  relevantExperience: number;
  previousJobTitle: string;
  certifications: CandidateCertificationInput[];
  expectedSalary: number;
  currentSalary: number | null;
}

export interface OverrideInput {
  enabled: boolean;
  overrideSalary: number | null;
  justification: string;
}

export interface ExperienceTier {
  id: string;
  label: string;
  minYears: number;
  maxYearsExclusive: number | null;
  positionPct: number;
}

export interface PeerComparisonSummary {
  comparableCount: number;
  comparableEmployees: EmployeeRecord[];
  lowestSalary: number | null;
  averageSalary: number | null;
  highestSalary: number | null;
  highestEmployee: EmployeeRecord | null;
  belowCount: number;
  equalCount: number;
  aboveCount: number;
  compressionStatus: 'insufficient_data' | 'flagged' | 'clear';
  compressionDeltaOmr: number | null;
}

export interface ExpectationAnalysisSummary {
  expectedSalary: number;
  comparedSalary: number;
  alignment: ExpectationAlignment;
  deltaOmr: number;
  deltaPct: number;
  summaryText: string;
}

export interface EvaluationReport {
  isValid: boolean;
  validationErrors: string[];
  candidateId: string;
  candidateName: string;
  department: DepartmentName;
  job: JobRole;
  grade: GradeCode;
  gradeTitle: string;
  salaryRange: SalaryRange;
  rangeWidth: number;
  qualification: QualificationLevel;
  fieldOfStudy: string;
  totalExperience: number;
  relevantExperience: number;
  previousJobTitle: string;
  relevantCertifications: CertificationCode[];
  irrelevantCertifications: CertificationCode[];
  experienceBandLabel: string;
  basePositionPct: number;
  educationAdjustmentPct: number;
  certificationAdjustmentPct: number;
  uncappedPositionPct: number;
  wasPositionCapped: boolean;
  finalPositionPct: number;
  recommendedSalary: number;
  overrideApplied: boolean;
  overrideSalary: number | null;
  overrideJustification: string;
  effectiveSalary: number;
  isEffectiveWithinGradeRange: boolean;
  currentSalary: number | null;
  peerComparison: PeerComparisonSummary;
  expectationAnalysis: ExpectationAnalysisSummary;
}

export interface RecommendationHistoryRecord {
  recordId: string;
  createdAt: string;
  decisionStatus: DecisionStatus;
  hrOfficerNote: string;
  report: EvaluationReport;
}

export const POSITIONING_POLICY = {
  maxFinalPositionPct: 90,
  maxCertificationAdjustmentPct: 3,
  expectationCloseTolerancePct: 5,
  experienceTiers: [
    { id: 'exp-1', label: '0–2 years', minYears: 0, maxYearsExclusive: 3, positionPct: 20 },
    { id: 'exp-2', label: '3–5 years', minYears: 3, maxYearsExclusive: 6, positionPct: 40 },
    { id: 'exp-3', label: '6–8 years', minYears: 6, maxYearsExclusive: 9, positionPct: 60 },
    { id: 'exp-4', label: '9+ years', minYears: 9, maxYearsExclusive: null, positionPct: 75 },
  ] satisfies ExperienceTier[],
  educationAdjustments: {
    Diploma: 0,
    "Bachelor's": 0,
    "Master's": 5,
    PhD: 7,
  } satisfies Record<QualificationLevel, number>,
};

export function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function formatOmr(amount: number): string {
  return `${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} OMR`;
}

export function getJobById(jobId: string): JobRole | undefined {
  return JOB_CATALOGUE.find((j) => j.id === jobId);
}

export function evaluateCandidateProfile(
  input: CandidateEvaluationInput,
  salaryRanges: Record<GradeCode, SalaryRange> = DEFAULT_SALARY_RANGES,
  employees: EmployeeRecord[] = FICTIONAL_EMPLOYEES,
  override: OverrideInput = { enabled: false, overrideSalary: null, justification: '' }
): EvaluationReport {
  const errors: string[] = [];
  const candidateId = input.candidateId.trim();
  const candidateName = input.candidateName.trim();
  const fieldOfStudy = input.fieldOfStudy.trim();
  const previousJobTitle = input.previousJobTitle.trim();

  const job = getJobById(input.jobId) ?? JOB_CATALOGUE[0];
  const grade = job.grade;
  const gradeDef =
    GRADE_DEFINITIONS.find((g) => g.grade === grade) ?? GRADE_DEFINITIONS[0];
  const salaryRange = salaryRanges[grade] ?? DEFAULT_SALARY_RANGES[grade];
  const rangeWidth = round2(salaryRange.max - salaryRange.min);

  if (!candidateId || candidateId.length > 40) {
    errors.push('Candidate ID is required.');
  }
  if (!candidateName || candidateName.length > 80) {
    errors.push('Candidate Name is required.');
  }
  if (job.department !== input.department) {
    errors.push('Selected job does not belong to the chosen department.');
  }
  if (!fieldOfStudy) {
    errors.push('Field of Study is required.');
  }
  if (
    !Number.isFinite(input.totalExperience) ||
    input.totalExperience < 0 ||
    input.totalExperience > 60
  ) {
    errors.push('Total work experience must be between 0 and 60 years.');
  }
  if (
    !Number.isFinite(input.relevantExperience) ||
    input.relevantExperience < 0 ||
    input.relevantExperience > 60
  ) {
    errors.push('Relevant work experience must be between 0 and 60 years.');
  } else if (
    Number.isFinite(input.totalExperience) &&
    input.relevantExperience > input.totalExperience
  ) {
    errors.push('Relevant experience cannot exceed total work experience.');
  }
  if (!previousJobTitle) {
    errors.push('Previous Job Title is required.');
  }
  if (!Number.isFinite(input.expectedSalary) || input.expectedSalary <= 0) {
    errors.push('Expected monthly salary must be a positive OMR amount.');
  }
  if (
    input.currentSalary !== null &&
    (!Number.isFinite(input.currentSalary) || input.currentSalary < 0)
  ) {
    errors.push('Current monthly salary must be 0 or greater.');
  }
  if (override.enabled) {
    if (
      override.overrideSalary === null ||
      !Number.isFinite(override.overrideSalary) ||
      override.overrideSalary <= 0
    ) {
      errors.push('Override salary must be a valid positive OMR amount.');
    }
    if (!override.justification.trim()) {
      errors.push('Recorded HR justification is required when applying a salary override.');
    }
  }

  const validCertCodes = new Set(CERTIFICATIONS.map((c) => c.code));
  const sanitizedCerts = input.certifications.filter((c) =>
    validCertCodes.has(c.code)
  );
  const relevantCertifications = sanitizedCerts
    .filter((c) => c.isRelevant)
    .map((c) => c.code);
  const irrelevantCertifications = sanitizedCerts
    .filter((c) => !c.isRelevant)
    .map((c) => c.code);

  if (errors.length > 0) {
    return {
      isValid: false,
      validationErrors: errors,
      candidateId,
      candidateName,
      department: input.department,
      job,
      grade,
      gradeTitle: gradeDef.title,
      salaryRange,
      rangeWidth,
      qualification: input.qualification,
      fieldOfStudy,
      totalExperience: input.totalExperience,
      relevantExperience: input.relevantExperience,
      previousJobTitle,
      relevantCertifications,
      irrelevantCertifications,
      experienceBandLabel: 'Invalid',
      basePositionPct: 0,
      educationAdjustmentPct: 0,
      certificationAdjustmentPct: 0,
      uncappedPositionPct: 0,
      wasPositionCapped: false,
      finalPositionPct: 0,
      recommendedSalary: 0,
      overrideApplied: false,
      overrideSalary: null,
      overrideJustification: '',
      effectiveSalary: 0,
      isEffectiveWithinGradeRange: false,
      currentSalary: input.currentSalary,
      peerComparison: {
        comparableCount: 0,
        comparableEmployees: [],
        lowestSalary: null,
        averageSalary: null,
        highestSalary: null,
        highestEmployee: null,
        belowCount: 0,
        equalCount: 0,
        aboveCount: 0,
        compressionStatus: 'insufficient_data',
        compressionDeltaOmr: null,
      },
      expectationAnalysis: {
        expectedSalary: input.expectedSalary,
        comparedSalary: 0,
        alignment: 'close',
        deltaOmr: 0,
        deltaPct: 0,
        summaryText: '',
      },
    };
  }

  // Experience positioning based on relevant years
  const expTier =
    POSITIONING_POLICY.experienceTiers.find(
      (t) =>
        input.relevantExperience >= t.minYears &&
        (t.maxYearsExclusive === null || input.relevantExperience < t.maxYearsExclusive)
    ) ?? POSITIONING_POLICY.experienceTiers[POSITIONING_POLICY.experienceTiers.length - 1];
  const basePositionPct = expTier.positionPct;

  // Education adjustment
  const educationAdjustmentPct =
    POSITIONING_POLICY.educationAdjustments[input.qualification];

  // Certification adjustment capped at +3 pp max
  const certificationAdjustmentPct =
    relevantCertifications.length > 0
      ? POSITIONING_POLICY.maxCertificationAdjustmentPct
      : 0;

  // Final position capped at 90%
  const uncappedPositionPct =
    basePositionPct + educationAdjustmentPct + certificationAdjustmentPct;
  const wasPositionCapped =
    uncappedPositionPct > POSITIONING_POLICY.maxFinalPositionPct;
  const finalPositionPct = Math.min(
    uncappedPositionPct,
    POSITIONING_POLICY.maxFinalPositionPct
  );

  const recommendedSalary = round2(
    salaryRange.min + (finalPositionPct / 100) * rangeWidth
  );

  const overrideApplied = override.enabled && override.overrideSalary !== null;
  const overrideSalary = overrideApplied ? round2(override.overrideSalary!) : null;
  const effectiveSalary = overrideSalary ?? recommendedSalary;
  const isEffectiveWithinGradeRange =
    effectiveSalary >= salaryRange.min && effectiveSalary <= salaryRange.max;

  // Same job & same grade peer comparison
  const comparableEmployees = employees
    .filter((e) => e.job === job.title && e.grade === grade)
    .sort((a, b) => a.salary - b.salary);

  let peerComparison: PeerComparisonSummary;
  if (comparableEmployees.length === 0) {
    peerComparison = {
      comparableCount: 0,
      comparableEmployees: [],
      lowestSalary: null,
      averageSalary: null,
      highestSalary: null,
      highestEmployee: null,
      belowCount: 0,
      equalCount: 0,
      aboveCount: 0,
      compressionStatus: 'insufficient_data',
      compressionDeltaOmr: null,
    };
  } else {
    const lowestSalary = comparableEmployees[0].salary;
    const highestEmployee = comparableEmployees[comparableEmployees.length - 1];
    const highestSalary = highestEmployee.salary;
    const averageSalary = round2(
      comparableEmployees.reduce((s, e) => s + e.salary, 0) /
        comparableEmployees.length
    );

    const belowCount = comparableEmployees.filter(
      (e) => e.salary < effectiveSalary
    ).length;
    const equalCount = comparableEmployees.filter(
      (e) => e.salary === effectiveSalary
    ).length;
    const aboveCount = comparableEmployees.filter(
      (e) => e.salary > effectiveSalary
    ).length;

    const compressionDeltaOmr = round2(effectiveSalary - highestSalary);
    const compressionStatus =
      effectiveSalary > highestSalary ? 'flagged' : 'clear';

    peerComparison = {
      comparableCount: comparableEmployees.length,
      comparableEmployees,
      lowestSalary,
      averageSalary,
      highestSalary,
      highestEmployee,
      belowCount,
      equalCount,
      aboveCount,
      compressionStatus,
      compressionDeltaOmr,
    };
  }

  // Expectation analysis without altering recommendation
  const expectedSalary = round2(input.expectedSalary);
  const deltaOmr = round2(expectedSalary - effectiveSalary);
  const deltaPct = effectiveSalary > 0 ? round2((deltaOmr / effectiveSalary) * 100) : 0;
  const tolerance = POSITIONING_POLICY.expectationCloseTolerancePct;

  let alignment: ExpectationAlignment;
  let summaryText: string;
  if (deltaPct < -tolerance) {
    alignment = 'below';
    summaryText = `Expected salary ${formatOmr(expectedSalary)} is ${formatOmr(Math.abs(deltaOmr))} or ${Math.abs(deltaPct).toFixed(2)}% below the ${overrideApplied ? 'HR override' : 'policy'} offer.`;
  } else if (deltaPct > tolerance) {
    alignment = 'above';
    summaryText = `Expected salary ${formatOmr(expectedSalary)} is ${formatOmr(deltaOmr)} or +${deltaPct.toFixed(2)}% above the ${overrideApplied ? 'HR override' : 'policy'} offer.`;
  } else {
    alignment = 'close';
    summaryText = `Expected salary ${formatOmr(expectedSalary)} is close to the ${overrideApplied ? 'HR override' : 'policy'} offer within ±${tolerance}% tolerance: ${deltaOmr >= 0 ? '+' : ''}${deltaOmr.toFixed(2)} OMR.`;
  }

  return {
    isValid: true,
    validationErrors: [],
    candidateId,
    candidateName,
    department: input.department,
    job,
    grade,
    gradeTitle: gradeDef.title,
    salaryRange,
    rangeWidth,
    qualification: input.qualification,
    fieldOfStudy,
    totalExperience: input.totalExperience,
    relevantExperience: input.relevantExperience,
    previousJobTitle,
    relevantCertifications,
    irrelevantCertifications,
    experienceBandLabel: expTier.label,
    basePositionPct,
    educationAdjustmentPct,
    certificationAdjustmentPct,
    uncappedPositionPct,
    wasPositionCapped,
    finalPositionPct,
    recommendedSalary,
    overrideApplied,
    overrideSalary,
    overrideJustification: override.justification.trim(),
    effectiveSalary,
    isEffectiveWithinGradeRange,
    currentSalary: input.currentSalary,
    peerComparison,
    expectationAnalysis: {
      expectedSalary,
      comparedSalary: effectiveSalary,
      alignment,
      deltaOmr,
      deltaPct,
      summaryText,
    },
  };
}
