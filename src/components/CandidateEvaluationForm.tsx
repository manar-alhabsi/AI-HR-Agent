import React from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import {
  CERTIFICATIONS,
  DEPARTMENTS,
  FIELD_OF_STUDY_OPTIONS,
  GRADE_DEFINITIONS,
  JOB_CATALOGUE,
  PREVIOUS_JOB_TITLE_OPTIONS,
  type CertificationCode,
  type DepartmentName,
  type GradeCode,
  type QualificationLevel,
  type SalaryRange,
} from '../lib/bankMuscatData';
import {
  formatOmr,
  type CandidateCertificationInput,
} from '../lib/salaryPolicy';

export interface CandidateFormState {
  candidateId: string;
  candidateName: string;
  department: DepartmentName;
  jobId: string;
  qualification: QualificationLevel;
  fieldOfStudy: string;
  totalExperience: string;
  relevantExperience: string;
  previousJobTitle: string;
  certifications: CandidateCertificationInput[];
  expectedSalary: string;
  currentSalary: string;
}

export interface DemoPreset {
  label: string;
  subtitle: string;
  state: CandidateFormState;
}

export const DEMO_PRESETS: DemoPreset[] = [
  {
    label: 'HR Officer · G6',
    subtitle: 'Expected Close · No Compression',
    state: {
      candidateId: 'CAND-BM-104',
      candidateName: 'Amina Al-Balushi',
      department: 'HR',
      jobId: 'hr-officer',
      qualification: "Bachelor's",
      fieldOfStudy: 'Human Resources',
      totalExperience: '5',
      relevantExperience: '4',
      previousJobTitle: 'HR Coordinator',
      certifications: [{ code: 'CIPD', isRelevant: true }],
      expectedSalary: '1240',
      currentSalary: '1120',
    },
  },
  {
    label: 'Software Developer · G5',
    subtitle: 'High Credentials · Compression Alert',
    state: {
      candidateId: 'CAND-BM-219',
      candidateName: 'Tariq Al-Harthy',
      department: 'IT',
      jobId: 'it-dev',
      qualification: "Master's",
      fieldOfStudy: 'Computer Science',
      totalExperience: '11',
      relevantExperience: '9',
      previousJobTitle: 'Software Developer',
      certifications: [{ code: 'CISSP', isRelevant: true }],
      expectedSalary: '1950',
      currentSalary: '1760',
    },
  },
  {
    label: 'Cybersecurity Analyst · G5',
    subtitle: 'Non-Relevant Certification Excluded',
    state: {
      candidateId: 'CAND-BM-308',
      candidateName: 'Salma Al-Lawati',
      department: 'IT',
      jobId: 'it-cyber',
      qualification: "Master's",
      fieldOfStudy: 'Cybersecurity',
      totalExperience: '6',
      relevantExperience: '4',
      previousJobTitle: 'Cybersecurity Analyst',
      certifications: [{ code: 'SHRM-CP', isRelevant: false }],
      expectedSalary: '1680',
      currentSalary: '1550',
    },
  },
  {
    label: 'Head of Treasury · G2',
    subtitle: 'Insufficient Peer Comparison Data',
    state: {
      candidateId: 'CAND-BM-402',
      candidateName: 'Khalid Al-Kindi',
      department: 'Treasury',
      jobId: 'tr-head',
      qualification: 'PhD',
      fieldOfStudy: 'Finance',
      totalExperience: '14',
      relevantExperience: '11',
      previousJobTitle: 'Treasury Analyst',
      certifications: [
        { code: 'CFA', isRelevant: true },
        { code: 'FRM', isRelevant: true },
      ],
      expectedSalary: '3850',
      currentSalary: '3500',
    },
  },
];

interface CandidateEvaluationFormProps {
  form: CandidateFormState;
  salaryRanges: Record<GradeCode, SalaryRange>;
  validationErrors: string[];
  onChange: (updater: (prev: CandidateFormState) => CandidateFormState) => void;
  onAnalyze: (e: React.FormEvent) => void;
  onReset: () => void;
  onLoadPreset: (preset: DemoPreset) => void;
}

export const CandidateEvaluationForm: React.FC<CandidateEvaluationFormProps> = ({
  form,
  salaryRanges,
  validationErrors,
  onChange,
  onAnalyze,
  onReset,
  onLoadPreset,
}) => {
  const departmentJobs = JOB_CATALOGUE.filter(
    (j) => j.department === form.department
  );
  const selectedJob =
    departmentJobs.find((j) => j.id === form.jobId) ?? departmentJobs[0];
  const assignedGrade = selectedJob.grade;
  const gradeInfo = GRADE_DEFINITIONS.find((g) => g.grade === assignedGrade);
  const activeRange = salaryRanges[assignedGrade];

  const handleDepartmentChange = (department: DepartmentName) => {
    const jobsInDept = JOB_CATALOGUE.filter((j) => j.department === department);
    const nextJob = jobsInDept[0];
    onChange((prev) => ({
      ...prev,
      department,
      jobId: nextJob.id,
      certifications: prev.certifications.map((c) => ({
        ...c,
        isRelevant: nextJob.relevantCertifications.includes(c.code),
      })),
    }));
  };

  const handleJobChange = (jobId: string) => {
    const nextJob = JOB_CATALOGUE.find((j) => j.id === jobId);
    if (!nextJob) return;
    onChange((prev) => ({
      ...prev,
      jobId: nextJob.id,
      certifications: prev.certifications.map((c) => ({
        ...c,
        isRelevant: nextJob.relevantCertifications.includes(c.code),
      })),
    }));
  };

  const toggleCertification = (code: CertificationCode) => {
    onChange((prev) => {
      const exists = prev.certifications.some((c) => c.code === code);
      if (exists) {
        return {
          ...prev,
          certifications: prev.certifications.filter((c) => c.code !== code),
        };
      }
      return {
        ...prev,
        certifications: [
          ...prev.certifications,
          {
            code,
            isRelevant: selectedJob.relevantCertifications.includes(code),
          },
        ],
      };
    });
  };

  const toggleCertificationRelevance = (code: CertificationCode) => {
    onChange((prev) => ({
      ...prev,
      certifications: prev.certifications.map((c) =>
        c.code === code ? { ...c, isRelevant: !c.isRelevant } : c
      ),
    }));
  };

  return (
    <section
      aria-labelledby="candidate-form-heading"
      className="rounded-lg border border-slate-200 border-t-2 border-t-[#B22026] bg-white p-6"
    >
      <div className="mb-5 border-b border-[#B22026]/40 pb-4">
        <p className="text-xs font-medium text-slate-500">
          Candidate Profile &amp; Assessment Input
        </p>
        <h2
          id="candidate-form-heading"
          className="mt-1 text-lg font-semibold text-slate-900"
        >
          Evaluate New Hire Offer
        </h2>
      </div>

      {/* Quick Case Study Presets */}
      <div className="mb-6">
        <p className="text-xs font-medium text-slate-500 mb-2">
          Quick Case Study Scenarios
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {DEMO_PRESETS.map((preset) => (
            <button
              key={preset.state.candidateId}
              type="button"
              onClick={() => onLoadPreset(preset)}
              className="rounded-md border border-[#B22026]/40 bg-slate-50/70 px-3 py-2 text-left hover:border-[#B22026] hover:bg-[#B22026]/18 hover:ring-2 hover:ring-[#B22026]/45 transition-all"
            >
              <p className="text-xs font-semibold text-slate-900 truncate">
                {preset.label}
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                {preset.subtitle}
              </p>
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={onAnalyze} noValidate className="space-y-5">
        {/* Identity */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="candidate-id"
              className="block text-xs font-medium text-slate-700"
            >
              Candidate ID
            </label>
            <input
              id="candidate-id"
              type="text"
              value={form.candidateId}
              onChange={(e) =>
                onChange((p) => ({ ...p, candidateId: e.target.value }))
              }
              placeholder="e.g., CAND-BM-104"
              maxLength={40}
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-[#0F3D5E] focus:outline-none focus:ring-2 focus:ring-[#0F3D5E]/15"
            />
          </div>

          <div>
            <label
              htmlFor="candidate-name"
              className="block text-xs font-medium text-slate-700"
            >
              Candidate Full Name
            </label>
            <input
              id="candidate-name"
              type="text"
              value={form.candidateName}
              onChange={(e) =>
                onChange((p) => ({ ...p, candidateName: e.target.value }))
              }
              placeholder="e.g., Amina Al-Balushi"
              maxLength={80}
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0F3D5E] focus:outline-none focus:ring-2 focus:ring-[#0F3D5E]/15"
            />
          </div>
        </div>

        {/* Department, Job & Auto-Assigned Grade */}
        <div className="space-y-3 border-t border-[#B22026]/30 pt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="department"
                className="block text-xs font-medium text-slate-700"
              >
                Department
              </label>
              <select
                id="department"
                value={form.department}
                onChange={(e) =>
                  handleDepartmentChange(e.target.value as DepartmentName)
                }
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#0F3D5E] focus:outline-none focus:ring-2 focus:ring-[#0F3D5E]/15"
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="job-title"
                className="block text-xs font-medium text-slate-700"
              >
                Job Role
              </label>
              <select
                id="job-title"
                value={selectedJob.id}
                onChange={(e) => handleJobChange(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#0F3D5E] focus:outline-none focus:ring-2 focus:ring-[#0F3D5E]/15"
              >
                {departmentJobs.map((job) => (
                  <option key={job.id} value={job.id}>
                    {job.title} · {job.grade}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-md border border-[#B22026]/45 bg-[#B22026]/8 px-3.5 py-2.5 text-xs">
            <div>
              <span className="text-slate-500">Assigned Grade: </span>
              <span className="font-mono font-bold text-[#0F3D5E]">
                {assignedGrade}
              </span>
              <span className="text-slate-600"> · {gradeInfo?.title}</span>
            </div>
            <span className="font-mono tabular-nums font-semibold text-slate-900">
              {formatOmr(activeRange.min)} – {formatOmr(activeRange.max)}
            </span>
          </div>
        </div>

        {/* Education & Field of Study */}
        <div className="space-y-3 border-t border-[#B22026]/30 pt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="qualification"
                className="block text-xs font-medium text-slate-700"
              >
                Highest Qualification
              </label>
              <select
                id="qualification"
                value={form.qualification}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    qualification: e.target.value as QualificationLevel,
                  }))
                }
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#0F3D5E] focus:outline-none focus:ring-2 focus:ring-[#0F3D5E]/15"
              >
                <option value="Diploma">Diploma</option>
                <option value="Bachelor's">Bachelor&apos;s</option>
                <option value="Master's">Master&apos;s</option>
                <option value="PhD">PhD</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="field-of-study"
                className="block text-xs font-medium text-slate-700"
              >
                Field of Study
              </label>
              <select
                id="field-of-study"
                value={form.fieldOfStudy}
                onChange={(e) =>
                  onChange((p) => ({ ...p, fieldOfStudy: e.target.value }))
                }
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#0F3D5E] focus:outline-none focus:ring-2 focus:ring-[#0F3D5E]/15"
              >
                <option value="">Select field of study</option>
                {FIELD_OF_STUDY_OPTIONS.map((field) => (
                  <option key={field} value={field}>
                    {field}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Work Experience & Previous Job Title */}
        <div className="space-y-3 border-t border-[#B22026]/30 pt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="total-experience"
                className="block text-xs font-medium text-slate-700"
              >
                Total Experience, Years
              </label>
              <input
                id="total-experience"
                type="number"
                min={0}
                max={60}
                step="0.5"
                value={form.totalExperience}
                onChange={(e) =>
                  onChange((p) => ({ ...p, totalExperience: e.target.value }))
                }
                placeholder="e.g., 5"
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono tabular-nums text-xs text-slate-900 focus:border-[#0F3D5E] focus:outline-none focus:ring-2 focus:ring-[#0F3D5E]/15"
              />
            </div>

            <div>
              <label
                htmlFor="relevant-experience"
                className="block text-xs font-medium text-slate-700"
              >
                Relevant Experience, Years
              </label>
              <input
                id="relevant-experience"
                type="number"
                min={0}
                max={60}
                step="0.5"
                value={form.relevantExperience}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    relevantExperience: e.target.value,
                  }))
                }
                placeholder="e.g., 4"
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono tabular-nums text-xs text-slate-900 focus:border-[#0F3D5E] focus:outline-none focus:ring-2 focus:ring-[#0F3D5E]/15"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="previous-job"
              className="block text-xs font-medium text-slate-700"
            >
              Previous Job Title
            </label>
            <select
              id="previous-job"
              value={form.previousJobTitle}
              onChange={(e) =>
                onChange((p) => ({ ...p, previousJobTitle: e.target.value }))
              }
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#0F3D5E] focus:outline-none focus:ring-2 focus:ring-[#0F3D5E]/15"
            >
              <option value="">Select previous job title</option>
              {PREVIOUS_JOB_TITLE_OPTIONS.map((title) => (
                <option key={title} value={title}>
                  {title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Professional Certifications */}
        <div className="space-y-2.5 border-t border-[#B22026]/30 pt-4">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-medium text-slate-700">
              Professional Certifications
            </span>
            <span className="text-[11px] text-slate-500">
              Role-suggested:{' '}
              <span className="font-mono">
                {selectedJob.relevantCertifications.join(', ') || 'None'}
              </span>
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {CERTIFICATIONS.map((cert) => {
              const selected = form.certifications.find(
                (c) => c.code === cert.code
              );
              return (
                <button
                  key={cert.code}
                  type="button"
                  onClick={() => toggleCertification(cert.code)}
                  title={cert.fullName}
                  className={`rounded border px-2.5 py-1.5 text-left text-xs font-mono transition-all ${
                    selected
                      ? 'border-[#0F3D5E] bg-[#0F3D5E]/5 font-semibold text-[#0F3D5E] hover:ring-2 hover:ring-[#B22026]/55'
                      : 'border-[#B22026]/40 bg-white text-slate-700 hover:border-[#B22026] hover:bg-[#B22026]/18 hover:ring-2 hover:ring-[#B22026]/45'
                  }`}
                >
                  {cert.code}
                </button>
              );
            })}
          </div>

          {form.certifications.length > 0 && (
            <div className="space-y-1.5 rounded-md border border-slate-200 bg-slate-50/60 p-3">
              <p className="text-[11px] font-medium text-slate-600">
                Relevance to {selectedJob.title}:
              </p>
              {form.certifications.map((cert) => (
                <label
                  key={cert.code}
                  className="flex items-center justify-between text-xs cursor-pointer"
                >
                  <span className="font-mono font-medium text-slate-800">
                    {cert.code}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={cert.isRelevant}
                      onChange={() => toggleCertificationRelevance(cert.code)}
                      className="h-3.5 w-3.5 rounded border-slate-300 text-[#0F3D5E]"
                    />
                    <span
                      className={
                        cert.isRelevant
                          ? 'text-emerald-700 font-medium'
                          : 'text-slate-500'
                      }
                    >
                      {cert.isRelevant ? 'Relevant' : 'Not Relevant'}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Expected & Optional Current Salary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 border-t border-[#B22026]/30 pt-4">
          <div>
            <label
              htmlFor="expected-salary"
              className="block text-xs font-medium text-slate-700"
            >
              Expected Monthly Salary, OMR
            </label>
            <input
              id="expected-salary"
              type="number"
              min={1}
              step="0.01"
              value={form.expectedSalary}
              onChange={(e) =>
                onChange((p) => ({ ...p, expectedSalary: e.target.value }))
              }
              placeholder="e.g., 1240"
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono tabular-nums text-xs text-slate-900 focus:border-[#0F3D5E] focus:outline-none focus:ring-2 focus:ring-[#0F3D5E]/15"
            />
          </div>

          <div>
            <label
              htmlFor="current-salary"
              className="block text-xs font-medium text-slate-700"
            >
              Current Salary, OMR · Optional
            </label>
            <input
              id="current-salary"
              type="number"
              min={0}
              step="0.01"
              value={form.currentSalary}
              onChange={(e) =>
                onChange((p) => ({ ...p, currentSalary: e.target.value }))
              }
              placeholder="Optional"
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono tabular-nums text-xs text-slate-900 focus:border-[#0F3D5E] focus:outline-none focus:ring-2 focus:ring-[#0F3D5E]/15"
            />
          </div>
        </div>

        {validationErrors.length > 0 && (
          <div
            role="alert"
            className="rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 space-y-1"
          >
            {validationErrors.map((err) => (
              <p key={err}>{err}</p>
            ))}
          </div>
        )}

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-[#0F3D5E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0B2E47] hover:ring-2 hover:ring-[#B22026] hover:ring-offset-2 transition-all whitespace-nowrap shrink-0"
          >
            <span>Analyze Candidate</span>
            <ArrowRight className="h-4 w-4 text-white" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center justify-center gap-1.5 rounded-md border border-[#B22026]/55 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:border-[#B22026] hover:bg-[#B22026]/20 hover:ring-2 hover:ring-[#B22026]/55 transition-all whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#B22026]" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </form>
    </section>
  );
};
