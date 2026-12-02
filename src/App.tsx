import React, { useEffect, useState } from 'react';
import {
  DEFAULT_SALARY_RANGES,
  FICTIONAL_EMPLOYEES,
  JOB_CATALOGUE,
  type EmployeeRecord,
  type GradeCode,
  type JobRole,
  type SalaryRange,
} from './lib/bankMuscatData';
import {
  evaluateCandidateProfile,
  type CandidateEvaluationInput,
  type DecisionStatus,
  type EvaluationReport,
  type OverrideInput,
  type RecommendationHistoryRecord,
} from './lib/salaryPolicy';
import { TopBar, type NavSection } from './components/TopBar';
import {
  CandidateEvaluationForm,
  type CandidateFormState,
  type DemoPreset,
} from './components/CandidateEvaluationForm';
import { EvaluationReportView } from './components/EvaluationReportView';
import { PayScaleView } from './components/PayScaleView';
import { JobCatalogueView } from './components/JobCatalogueView';
import { EmployeeRosterView } from './components/EmployeeRosterView';
import { RecommendationHistoryView } from './components/RecommendationHistoryView';

const STORAGE_KEYS = {
  ranges: 'bm_salary_advisor_ranges_v2',
  history: 'bm_salary_advisor_history_v2',
};

function createEmptyFormState(job: JobRole = JOB_CATALOGUE[0]): CandidateFormState {
  return {
    candidateId: '',
    candidateName: '',
    department: job.department,
    jobId: job.id,
    qualification: "Bachelor's",
    fieldOfStudy: '',
    totalExperience: '',
    relevantExperience: '',
    previousJobTitle: '',
    certifications: [],
    expectedSalary: '',
    currentSalary: '',
  };
}

function loadStoredRanges(): Record<GradeCode, SalaryRange> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.ranges);
    if (!raw) return DEFAULT_SALARY_RANGES;
    const parsed = JSON.parse(raw) as Record<GradeCode, SalaryRange>;
    const merged: Record<GradeCode, SalaryRange> = { ...DEFAULT_SALARY_RANGES };
    (Object.keys(DEFAULT_SALARY_RANGES) as GradeCode[]).forEach((g) => {
      const item = parsed[g];
      if (
        item &&
        typeof item.min === 'number' &&
        typeof item.max === 'number' &&
        item.min > 0 &&
        item.max > item.min
      ) {
        merged[g] = { grade: g, min: item.min, max: item.max };
      }
    });
    return merged;
  } catch {
    return DEFAULT_SALARY_RANGES;
  }
}

function loadStoredHistory(): RecommendationHistoryRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.history);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function formStateToInput(form: CandidateFormState): CandidateEvaluationInput {
  return {
    candidateId: form.candidateId.trim(),
    candidateName: form.candidateName.trim(),
    department: form.department,
    jobId: form.jobId,
    qualification: form.qualification,
    fieldOfStudy: form.fieldOfStudy.trim(),
    totalExperience:
      form.totalExperience.trim() === '' ? Number.NaN : Number(form.totalExperience),
    relevantExperience:
      form.relevantExperience.trim() === ''
        ? Number.NaN
        : Number(form.relevantExperience),
    previousJobTitle: form.previousJobTitle.trim(),
    certifications: form.certifications,
    expectedSalary:
      form.expectedSalary.trim() === '' ? Number.NaN : Number(form.expectedSalary),
    currentSalary:
      form.currentSalary.trim() === '' ? null : Number(form.currentSalary),
  };
}

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('evaluation');
  const [employees, setEmployees] = useState<EmployeeRecord[]>(FICTIONAL_EMPLOYEES);
  const [isLoadingEmployees, setIsLoadingEmployees] = useState(true);

  const [salaryRanges, setSalaryRanges] = useState<Record<GradeCode, SalaryRange>>(
    () => loadStoredRanges()
  );
  const [history, setHistory] = useState<RecommendationHistoryRecord[]>(() =>
    loadStoredHistory()
  );

  const [form, setForm] = useState<CandidateFormState>(() =>
    createEmptyFormState(
      JOB_CATALOGUE.find((j) => j.id === 'hr-officer') ?? JOB_CATALOGUE[0]
    )
  );
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [report, setReport] = useState<EvaluationReport | null>(null);
  const [override, setOverride] = useState<OverrideInput>({
    enabled: false,
    overrideSalary: null,
    justification: '',
  });
  const [decisionStatus, setDecisionStatus] = useState<DecisionStatus>('Pending');
  const [hrOfficerNote, setHrOfficerNote] = useState('');
  const [currentHistoryRecordId, setCurrentHistoryRecordId] = useState<string | null>(
    null
  );
  const [lastSubmittedInput, setLastSubmittedInput] =
    useState<CandidateEvaluationInput | null>(null);

  useEffect(() => {
    let isMounted = true;
    fetch('/api/bootstrap')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Load failed'))))
      .then((data: { employees?: EmployeeRecord[] }) => {
        if (isMounted && Array.isArray(data.employees) && data.employees.length > 0) {
          setEmployees(data.employees);
        }
      })
      .catch(() => {
        // Initialized with fictional dataset
      })
      .finally(() => {
        if (isMounted) setIsLoadingEmployees(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.ranges, JSON.stringify(salaryRanges));
    } catch {
      // Ignore storage errors
    }
  }, [salaryRanges]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history));
    } catch {
      // Ignore storage errors
    }
  }, [history]);

  const executeEvaluation = (
    input: CandidateEvaluationInput,
    activeRanges: Record<GradeCode, SalaryRange>,
    activeOverride: OverrideInput
  ) => {
    const evaluated = evaluateCandidateProfile(
      input,
      activeRanges,
      employees,
      activeOverride
    );

    if (!evaluated.isValid) {
      setValidationErrors(evaluated.validationErrors);
      return;
    }

    setValidationErrors([]);
    setReport(evaluated);
    setCurrentHistoryRecordId(null);
    setLastSubmittedInput(input);
  };

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    const freshOverride: OverrideInput = {
      enabled: false,
      overrideSalary: null,
      justification: '',
    };
    setOverride(freshOverride);
    setDecisionStatus('Pending');
    setHrOfficerNote('');
    executeEvaluation(formStateToInput(form), salaryRanges, freshOverride);
  };

  const handleLoadPreset = (preset: DemoPreset) => {
    const freshOverride: OverrideInput = {
      enabled: false,
      overrideSalary: null,
      justification: '',
    };
    setForm(preset.state);
    setOverride(freshOverride);
    setDecisionStatus('Pending');
    setHrOfficerNote('');
    setValidationErrors([]);
    executeEvaluation(
      formStateToInput(preset.state),
      salaryRanges,
      freshOverride
    );
  };

  const handleResetForm = () => {
    setLastSubmittedInput(null);
    setForm(
      createEmptyFormState(
        JOB_CATALOGUE.find((j) => j.id === 'hr-officer') ?? JOB_CATALOGUE[0]
      )
    );
    setValidationErrors([]);
    setReport(null);
    setOverride({ enabled: false, overrideSalary: null, justification: '' });
    setDecisionStatus('Pending');
    setHrOfficerNote('');
    setCurrentHistoryRecordId(null);
    setActiveSection('evaluation');
  };

  const handleApplyOverride = (nextOverride: OverrideInput) => {
    setOverride(nextOverride);
    if (!lastSubmittedInput) return;
    const updated = evaluateCandidateProfile(
      lastSubmittedInput,
      salaryRanges,
      employees,
      nextOverride
    );
    if (updated.isValid) {
      setReport(updated);
      setCurrentHistoryRecordId(null);
    }
  };

  const handleSaveRanges = (nextRanges: Record<GradeCode, SalaryRange>) => {
    setSalaryRanges(nextRanges);
    if (lastSubmittedInput) {
      const recalculated = evaluateCandidateProfile(
        lastSubmittedInput,
        nextRanges,
        employees,
        override
      );
      if (recalculated.isValid) {
        setReport(recalculated);
      }
    }
  };

  const handleResetDefaultRanges = () => {
    handleSaveRanges(DEFAULT_SALARY_RANGES);
  };

  const handleDecisionChange = (status: DecisionStatus, note: string) => {
    setDecisionStatus(status);
    setHrOfficerNote(note);
    if (currentHistoryRecordId) {
      setHistory((prev) =>
        prev.map((item) =>
          item.recordId === currentHistoryRecordId
            ? { ...item, decisionStatus: status, hrOfficerNote: note }
            : item
        )
      );
    }
  };

  const handleSaveToHistory = () => {
    if (!report) return;
    if (currentHistoryRecordId) {
      setHistory((prev) =>
        prev.map((item) =>
          item.recordId === currentHistoryRecordId
            ? {
                ...item,
                decisionStatus,
                hrOfficerNote,
                report,
              }
            : item
        )
      );
      return;
    }

    const recordId = `${report.candidateId}-${Date.now()}`;
    const newRecord: RecommendationHistoryRecord = {
      recordId,
      createdAt: new Date().toISOString(),
      decisionStatus,
      hrOfficerNote,
      report,
    };
    setHistory((prev) => [newRecord, ...prev]);
    setCurrentHistoryRecordId(recordId);
  };

  const handleUpdateHistoryStatus = (
    recordId: string,
    status: DecisionStatus
  ) => {
    setHistory((prev) =>
      prev.map((item) =>
        item.recordId === recordId ? { ...item, decisionStatus: status } : item
      )
    );
    if (currentHistoryRecordId === recordId) {
      setDecisionStatus(status);
    }
  };

  const handleOpenHistoryRecord = (record: RecommendationHistoryRecord) => {
    const r = record.report;
    const restoredForm: CandidateFormState = {
      candidateId: r.candidateId,
      candidateName: r.candidateName,
      department: r.department,
      jobId: r.job.id,
      qualification: r.qualification,
      fieldOfStudy: r.fieldOfStudy,
      totalExperience: String(r.totalExperience),
      relevantExperience: String(r.relevantExperience),
      previousJobTitle: r.previousJobTitle,
      certifications: [
        ...r.relevantCertifications.map((code) => ({ code, isRelevant: true })),
        ...r.irrelevantCertifications.map((code) => ({
          code,
          isRelevant: false,
        })),
      ],
      expectedSalary: String(r.expectationAnalysis.expectedSalary),
      currentSalary: r.currentSalary !== null ? String(r.currentSalary) : '',
    };

    const restoredOverride: OverrideInput = {
      enabled: r.overrideApplied,
      overrideSalary: r.overrideSalary,
      justification: r.overrideJustification,
    };

    setForm(restoredForm);
    setOverride(restoredOverride);
    setLastSubmittedInput(formStateToInput(restoredForm));
    setReport(r);
    setDecisionStatus(record.decisionStatus);
    setHrOfficerNote(record.hrOfficerNote);
    setCurrentHistoryRecordId(record.recordId);
    setValidationErrors([]);
    setActiveSection('evaluation');
  };

  const handleDeleteHistoryRecord = (recordId: string) => {
    setHistory((prev) => prev.filter((item) => item.recordId !== recordId));
    if (currentHistoryRecordId === recordId) {
      setCurrentHistoryRecordId(null);
    }
  };

  const handleEvaluateRoleFromCatalogue = (job: JobRole) => {
    setForm((prev) => ({
      ...prev,
      department: job.department,
      jobId: job.id,
      certifications: prev.certifications.map((c) => ({
        ...c,
        isRelevant: job.relevantCertifications.includes(c.code),
      })),
    }));
    setReport(null);
    setCurrentHistoryRecordId(null);
    setActiveSection('evaluation');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <TopBar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onResetForm={handleResetForm}
        historyCount={history.length}
      />

      <main className="mx-auto w-full max-w-[1400px] flex-1 px-6 py-7">
        {activeSection === 'evaluation' && (
          <div className="grid grid-cols-1 lg:grid-cols-[440px_minmax(0,1fr)] gap-7 items-start">
            <CandidateEvaluationForm
              form={form}
              salaryRanges={salaryRanges}
              validationErrors={validationErrors}
              onChange={setForm}
              onAnalyze={handleAnalyze}
              onReset={handleResetForm}
              onLoadPreset={handleLoadPreset}
            />

            <EvaluationReportView
              report={report}
              override={override}
              onApplyOverride={handleApplyOverride}
              decisionStatus={decisionStatus}
              hrOfficerNote={hrOfficerNote}
              onDecisionChange={handleDecisionChange}
              onSaveToHistory={handleSaveToHistory}
              isSavedToHistory={currentHistoryRecordId !== null}
            />
          </div>
        )}

        {activeSection === 'pay-scale' && (
          <PayScaleView
            salaryRanges={salaryRanges}
            employees={employees}
            onSaveRanges={handleSaveRanges}
            onResetDefaultRanges={handleResetDefaultRanges}
          />
        )}

        {activeSection === 'catalogue' && (
          <JobCatalogueView
            salaryRanges={salaryRanges}
            employees={employees}
            onEvaluateRole={handleEvaluateRoleFromCatalogue}
          />
        )}

        {activeSection === 'roster' && (
          <EmployeeRosterView
            employees={employees}
            isLoading={isLoadingEmployees}
          />
        )}

        {activeSection === 'history' && (
          <RecommendationHistoryView
            history={history}
            onUpdateStatus={handleUpdateHistoryStatus}
            onOpenRecord={handleOpenHistoryRecord}
            onDeleteRecord={handleDeleteHistoryRecord}
          />
        )}
      </main>

      <footer className="border-t border-[#B22026]/45 bg-white py-4 mt-10">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-6 text-xs text-slate-500">
          <span>
            New Hire Starting Salary Advisor <span className="text-[#B22026]">·</span> Fictional Bank Muscat Case Study,
            Oman
          </span>
          <span className="font-mono tabular-nums">
            Grades G1–G8 <span className="text-[#B22026]">·</span> Currency: OMR <span className="text-[#B22026]">·</span> Human HR Officer Retains Final Authority
          </span>
        </div>
      </footer>
    </div>
  );
}
