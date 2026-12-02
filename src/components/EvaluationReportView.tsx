import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Copy,
  Check,
  BookmarkCheck,
} from 'lucide-react';
import {
  formatOmr,
  type DecisionStatus,
  type EvaluationReport,
  type OverrideInput,
} from '../lib/salaryPolicy';

interface EvaluationReportViewProps {
  report: EvaluationReport | null;
  override: OverrideInput;
  onApplyOverride: (next: OverrideInput) => void;
  decisionStatus: DecisionStatus;
  hrOfficerNote: string;
  onDecisionChange: (status: DecisionStatus, note: string) => void;
  onSaveToHistory: () => void;
  isSavedToHistory: boolean;
}

export const EvaluationReportView: React.FC<EvaluationReportViewProps> = ({
  report,
  override,
  onApplyOverride,
  decisionStatus,
  hrOfficerNote,
  onDecisionChange,
  onSaveToHistory,
  isSavedToHistory,
}) => {
  const [copied, setCopied] = useState(false);
  const [showOverrideEditor, setShowOverrideEditor] = useState(false);
  const [overrideSalaryDraft, setOverrideSalaryDraft] = useState(
    override.overrideSalary ? String(override.overrideSalary) : ''
  );
  const [overrideReasonDraft, setOverrideReasonDraft] = useState(
    override.justification
  );
  const [overrideError, setOverrideError] = useState<string | null>(null);

  useEffect(() => {
    setOverrideSalaryDraft(
      override.overrideSalary ? String(override.overrideSalary) : ''
    );
    setOverrideReasonDraft(override.justification);
    setOverrideError(null);
  }, [override]);

  if (!report) {
    return (
      <section className="rounded-lg border border-slate-200 border-t-2 border-t-[#B22026] bg-white p-8">
        <p className="text-xs font-medium text-slate-500">
          HR Decision-Support Workspace <span className="text-[#B22026]">·</span> Ready
        </p>
        <h2 className="mt-1.5 text-xl font-bold text-slate-900">
          Select a department, job, and candidate profile to begin evaluation
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
          Complete the candidate assessment form or choose one of the quick case
          study scenarios on the left. The deterministic policy engine will
          compute the Grade G1–G8 positioning, check same-job and same-grade pay
          compression, and analyze expected salary alignment.
        </p>

        <dl className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-5 border-t border-[#B22026]/40 pt-5 text-xs">
          <div>
            <dt className="text-slate-500">Grade Framework</dt>
            <dd className="mt-1 font-mono font-semibold text-slate-900">
              G1 Highest – G8 Lowest · 500–5,000 OMR
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Job Catalogue Coverage</dt>
            <dd className="mt-1 font-semibold text-slate-900">
              10 Departments · 36 Roles
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Decision Authority</dt>
            <dd className="mt-1 font-semibold text-slate-900">
              Human HR Officer Approval Required
            </dd>
          </div>
        </dl>
      </section>
    );
  }

  const handleOverrideSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(overrideSalaryDraft);
    if (!Number.isFinite(num) || num <= 0) {
      setOverrideError('Enter a valid positive override salary in OMR.');
      return;
    }
    if (!overrideReasonDraft.trim()) {
      setOverrideError(
        'Recorded HR justification is mandatory when applying a salary override.'
      );
      return;
    }
    setOverrideError(null);
    onApplyOverride({
      enabled: true,
      overrideSalary: Math.round(num * 100) / 100,
      justification: overrideReasonDraft.trim(),
    });
    setShowOverrideEditor(false);
  };

  const handleClearOverride = () => {
    setOverrideSalaryDraft('');
    setOverrideReasonDraft('');
    setOverrideError(null);
    onApplyOverride({ enabled: false, overrideSalary: null, justification: '' });
    setShowOverrideEditor(false);
  };

  const handleCopyReport = async () => {
    const peerSummary =
      report.peerComparison.compressionStatus === 'insufficient_data'
        ? 'Insufficient comparison data — 0 peers in same job and grade'
        : `${report.peerComparison.comparableCount} peers · Min ${formatOmr(report.peerComparison.lowestSalary ?? 0)} · Avg ${formatOmr(report.peerComparison.averageSalary ?? 0)} · Max ${formatOmr(report.peerComparison.highestSalary ?? 0)}`;

    const text = [
      `NEW HIRE STARTING SALARY RECOMMENDATION REPORT`,
      `Candidate: ${report.candidateName} · ${report.candidateId}`,
      `Role & Grade: ${report.job.title} · ${report.department} · Grade ${report.grade} · ${report.gradeTitle}`,
      `Grade Range: ${formatOmr(report.salaryRange.min)} – ${formatOmr(report.salaryRange.max)}`,
      `Qualification: ${report.qualification} in ${report.fieldOfStudy}`,
      `Experience: ${report.relevantExperience} yrs relevant / ${report.totalExperience} yrs total · Previous Role: ${report.previousJobTitle}`,
      `Certifications: Relevant [${report.relevantCertifications.join(', ') || 'None'}], Excluded [${report.irrelevantCertifications.join(', ') || 'None'}]`,
      `Calculation: Base ${report.basePositionPct}% + Education +${report.educationAdjustmentPct} pp + Certification +${report.certificationAdjustmentPct} pp = Final ${report.finalPositionPct}%`,
      `Policy Recommended Salary: ${formatOmr(report.recommendedSalary)}`,
      report.overrideApplied
        ? `HR Override Salary: ${formatOmr(report.effectiveSalary)} · Justification: ${report.overrideJustification}`
        : '',
      `Peer Comparison: ${peerSummary}`,
      `Expectation Analysis: ${report.expectationAnalysis.summaryText}`,
      `Decision Status: ${decisionStatus}`,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const rMin = report.salaryRange.min;
  const rSpan = Math.max(1, report.rangeWidth);
  const toScalePct = (val: number) =>
    Math.min(100, Math.max(0, ((val - rMin) / rSpan) * 100));

  return (
    <div className="space-y-6">
      {/* 1. Primary Recommendation Summary & Decision Status */}
      <section className="rounded-lg border border-slate-200 border-t-2 border-t-[#B22026] bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#B22026]/40 pb-5">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {report.department} · {report.job.title} · Grade {report.grade} ·{' '}
              {report.gradeTitle}
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
              {report.candidateName}{' '}
              <span className="font-mono text-base font-medium text-slate-500">
                <span className="text-[#B22026]">·</span> {report.candidateId}
              </span>
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              {report.qualification} in {report.fieldOfStudy}
              <span className="mx-1.5 text-[#B22026]">·</span>
              <span className="font-mono tabular-nums">
                {report.relevantExperience} yrs relevant /{' '}
                {report.totalExperience} yrs total
              </span>
              <span className="mx-1.5 text-[#B22026]">·</span>
              <span>Previous Role: {report.previousJobTitle}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="text-right">
              <p className="text-xs font-medium text-slate-500">
                {report.overrideApplied
                  ? 'Effective Offer · HR Override'
                  : 'Policy Recommended Salary'}
              </p>
              <p className="mt-0.5 font-mono tabular-nums text-2xl font-bold text-[#0F3D5E]">
                {formatOmr(report.effectiveSalary)}
              </p>
              {report.overrideApplied && (
                <p className="font-mono tabular-nums text-[11px] text-slate-500">
                  Policy calc: {formatOmr(report.recommendedSalary)}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleCopyReport}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#B22026]/55 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:border-[#B22026] hover:bg-[#B22026]/20 hover:ring-2 hover:ring-[#B22026]/55 transition-all whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check
                    className="h-3.5 w-3.5 text-emerald-600"
                    aria-hidden="true"
                  />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#B22026]" aria-hidden="true" />
                  <span>Copy Report</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Key Metadata Row */}
        <dl className="mt-5 grid grid-cols-2 md:grid-cols-4 gap-5 text-xs">
          <div>
            <dt className="text-slate-500">Grade {report.grade} Range</dt>
            <dd className="mt-1 font-mono tabular-nums font-semibold text-slate-900">
              {formatOmr(report.salaryRange.min)} –{' '}
              {formatOmr(report.salaryRange.max)}
            </dd>
            <dd className="mt-0.5 font-mono tabular-nums text-slate-500">
              Width: {formatOmr(report.rangeWidth)}
            </dd>
          </div>

          <div>
            <dt className="text-slate-500">Final Range Position</dt>
            <dd className="mt-1 font-mono tabular-nums font-semibold text-slate-900">
              {report.finalPositionPct}%
            </dd>
            <dd className="mt-0.5 font-mono tabular-nums text-slate-500">
              {report.wasPositionCapped
                ? `Capped from ${report.uncappedPositionPct}% at 90%`
                : 'Within 90% policy cap'}
            </dd>
          </div>

          <div>
            <dt className="text-slate-500">Experience Tier</dt>
            <dd className="mt-1 font-semibold text-slate-900">
              {report.experienceBandLabel}
            </dd>
            <dd className="mt-0.5 font-mono tabular-nums text-slate-500">
              Base: {report.basePositionPct}%
            </dd>
          </div>

          <div>
            <dt className="text-slate-500">Certifications Evaluated</dt>
            <dd className="mt-1 font-mono font-semibold text-slate-900">
              {report.relevantCertifications.length > 0
                ? report.relevantCertifications.join(', ')
                : 'None relevant'}
            </dd>
            <dd className="mt-0.5 font-mono tabular-nums text-slate-500">
              Adjustment: +{report.certificationAdjustmentPct} pp
            </dd>
          </div>
        </dl>

        {/* HR Decision Status & Save to History */}
        <div className="mt-6 border-t border-[#B22026]/40 pt-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold text-slate-700">
              Human HR Decision Status:
            </span>
            <div
              className="inline-flex rounded-md border border-slate-200 bg-slate-100 p-0.5"
              role="group"
              aria-label="HR decision status"
            >
              {(['Pending', 'Approved', 'Rejected'] as DecisionStatus[]).map(
                (status) => {
                  const active = decisionStatus === status;
                  const activeStyle =
                    status === 'Approved'
                      ? 'bg-emerald-700 text-white'
                      : status === 'Rejected'
                        ? 'bg-red-700 text-white'
                        : 'bg-white text-slate-900 shadow-sm';
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => onDecisionChange(status, hrOfficerNote)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded transition-all whitespace-nowrap shrink-0 ${
                        active
                          ? `${activeStyle} hover:ring-2 hover:ring-[#B22026]/60`
                          : 'text-slate-600 hover:bg-[#B22026]/20 hover:ring-1 hover:ring-[#B22026]/55 hover:text-slate-900'
                      }`}
                    >
                      {status}
                    </button>
                  );
                }
              )}
            </div>

            <input
              type="text"
              value={hrOfficerNote}
              onChange={(e) => onDecisionChange(decisionStatus, e.target.value)}
              placeholder="Optional HR officer decision note..."
              aria-label="HR officer decision note"
              className="w-64 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0F3D5E] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={onSaveToHistory}
            className={`inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
              isSavedToHistory
                ? 'border border-emerald-200 bg-emerald-50 text-emerald-800 hover:ring-2 hover:ring-[#B22026]/55'
                : 'bg-[#0F3D5E] text-white hover:bg-[#0B2E47] hover:ring-2 hover:ring-[#B22026] hover:ring-offset-2'
            }`}
          >
            <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {isSavedToHistory ? 'Saved in History' : 'Save to Recommendation History'}
            </span>
          </button>
        </div>
      </section>

      {/* 2. Deterministic Calculation Breakdown & HR Override */}
      <section className="rounded-lg border border-slate-200 border-t-2 border-t-[#B22026] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Deterministic Calculation Breakdown
            </p>
            <h3 className="mt-0.5 text-base font-semibold text-slate-900">
              Positioning Calculation Breakdown
            </h3>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#B22026]/45 text-slate-500">
                <th className="py-2 pr-4 font-medium">Policy Component</th>
                <th className="py-2 px-4 font-medium">Evaluated Evidence</th>
                <th className="py-2 pl-4 font-medium text-right">
                  Position Contribution
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr className="h-10">
                <td className="py-2 pr-4 font-medium text-slate-800">
                  Relevant Work Experience
                </td>
                <td className="py-2 px-4 text-slate-600">
                  {report.relevantExperience} yrs relevant of{' '}
                  {report.totalExperience} yrs total · Band:{' '}
                  {report.experienceBandLabel}
                </td>
                <td className="py-2 pl-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                  {report.basePositionPct}%
                </td>
              </tr>
              <tr className="h-10">
                <td className="py-2 pr-4 font-medium text-slate-800">
                  Education Adjustment
                </td>
                <td className="py-2 px-4 text-slate-600">
                  {report.qualification} · {report.fieldOfStudy}
                </td>
                <td className="py-2 pl-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                  +{report.educationAdjustmentPct} pp
                </td>
              </tr>
              <tr className="h-10">
                <td className="py-2 pr-4 font-medium text-slate-800">
                  Professional Certifications
                </td>
                <td className="py-2 px-4 text-slate-600">
                  Relevant:{' '}
                  {report.relevantCertifications.join(', ') || 'None'}
                  {report.irrelevantCertifications.length > 0
                    ? ` · Excluded non-relevant: ${report.irrelevantCertifications.join(', ')}`
                    : ''}
                </td>
                <td className="py-2 pl-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                  +{report.certificationAdjustmentPct} pp
                </td>
              </tr>
              <tr className="h-10 bg-slate-50/80">
                <td className="py-2 pr-4 font-semibold text-slate-900">
                  Final Range Position
                </td>
                <td className="py-2 px-4 font-mono tabular-nums text-slate-600">
                  Uncapped: {report.uncappedPositionPct}%
                  {report.wasPositionCapped ? ' → Capped at 90%' : ''}
                </td>
                <td className="py-2 pl-4 text-right font-mono tabular-nums font-bold text-[#0F3D5E]">
                  {report.finalPositionPct}%
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-4 rounded-md border border-[#B22026]/45 bg-[#B22026]/8 px-4 py-3 text-xs font-mono tabular-nums text-slate-800">
          Calculation: {formatOmr(report.salaryRange.min)} +{' '}
          {report.finalPositionPct}% × {formatOmr(report.rangeWidth)} ={' '}
          <span className="font-bold text-slate-900">
            {formatOmr(report.recommendedSalary)}
          </span>
        </div>

        {report.overrideApplied && (
          <div className="mt-4 rounded-md border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-950">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold">
                HR Salary Override Active:{' '}
                <span className="font-mono tabular-nums">
                  {formatOmr(report.effectiveSalary)}
                </span>
                {!report.isEffectiveWithinGradeRange &&
                  ` · Outside Grade ${report.grade} bounds ${formatOmr(report.salaryRange.min)}–${formatOmr(report.salaryRange.max)}`}
              </p>
              <button
                type="button"
                onClick={handleClearOverride}
                className="text-xs font-semibold text-amber-900 underline"
              >
                Remove Override
              </button>
            </div>
            <p className="mt-1">
              Recorded Justification: {report.overrideJustification}
            </p>
          </div>
        )}

        {showOverrideEditor && (
          <form
            onSubmit={handleOverrideSubmit}
            className="mt-4 rounded-md border border-slate-200 bg-slate-50 p-4 space-y-3"
          >
            <p className="text-xs font-semibold text-slate-900">
              Record Human HR Salary Override
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-[200px_minmax(0,1fr)] gap-3">
              <div>
                <label
                  htmlFor="override-salary"
                  className="block text-[11px] font-medium text-slate-600"
                >
                  Override Monthly Salary, OMR
                </label>
                <input
                  id="override-salary"
                  type="number"
                  min={1}
                  step="0.01"
                  value={overrideSalaryDraft}
                  onChange={(e) => setOverrideSalaryDraft(e.target.value)}
                  placeholder="e.g., 1350.00"
                  className="mt-1 w-full rounded border border-slate-300 bg-white px-3 py-1.5 font-mono tabular-nums text-xs text-slate-900"
                />
              </div>
              <div>
                <label
                  htmlFor="override-reason"
                  className="block text-[11px] font-medium text-slate-600"
                >
                  Mandatory HR Justification
                </label>
                <input
                  id="override-reason"
                  type="text"
                  value={overrideReasonDraft}
                  onChange={(e) => setOverrideReasonDraft(e.target.value)}
                  placeholder="e.g., Critical technical skill scarcity approved by Head of HR"
                  className="mt-1 w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900"
                />
              </div>
            </div>
            {overrideError && (
              <p className="text-xs font-medium text-red-700">{overrideError}</p>
            )}
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="rounded bg-[#0F3D5E] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0B2E47] hover:ring-2 hover:ring-[#B22026] hover:ring-offset-1 transition-all"
              >
                Save Override
              </button>
              <button
                type="button"
                onClick={() => setShowOverrideEditor(false)}
                className="rounded border border-[#B22026]/55 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:border-[#B22026] hover:bg-[#B22026]/20 hover:ring-2 hover:ring-[#B22026]/55 transition-all"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </section>

      {/* 3. Same-Job & Same-Grade Employee Comparison & Pay Compression */}
      <section className="rounded-lg border border-slate-200 border-t-2 border-t-[#B22026] bg-white p-6">
        <div className="mb-4">
          <p className="text-xs font-medium text-slate-500">
            Internal Equity Scope: {report.job.title} · Grade {report.grade}
          </p>
          <h3 className="mt-0.5 text-base font-semibold text-slate-900">
            Same-Job &amp; Same-Grade Pay Compression Analysis
          </h3>
        </div>

        {report.peerComparison.compressionStatus === 'insufficient_data' ? (
          <div
            role="status"
            className="flex items-start gap-3 rounded-md border border-slate-200 bg-slate-50 px-4 py-3.5 text-xs text-slate-800"
          >
            <Info className="mt-0.5 h-4 w-4 text-[#B22026] shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">
                Insufficient comparison data · 0 comparable employees
              </p>
              <p className="mt-0.5 text-slate-600">
                No existing employees in the fictional roster currently hold the
                exact role <span className="font-semibold">{report.job.title}</span>{' '}
                at Grade <span className="font-mono">{report.grade}</span>. Pay
                compression cannot be verified against direct peers; review
                adjacent roles in {report.department} before approval.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <dl className="grid grid-cols-2 sm:grid-cols-5 gap-4 border-y border-[#B22026]/40 py-3.5 text-xs">
              <div>
                <dt className="text-slate-500">Comparable Peers</dt>
                <dd className="mt-0.5 font-mono tabular-nums font-semibold text-slate-900">
                  {report.peerComparison.comparableCount}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Lowest Peer</dt>
                <dd className="mt-0.5 font-mono tabular-nums font-semibold text-slate-900">
                  {formatOmr(report.peerComparison.lowestSalary ?? 0)}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Average Peer</dt>
                <dd className="mt-0.5 font-mono tabular-nums font-semibold text-slate-900">
                  {formatOmr(report.peerComparison.averageSalary ?? 0)}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Highest Peer</dt>
                <dd className="mt-0.5 font-mono tabular-nums font-semibold text-slate-900">
                  {formatOmr(report.peerComparison.highestSalary ?? 0)}
                </dd>
                <dd className="font-mono text-[11px] text-slate-500">
                  {report.peerComparison.highestEmployee?.employeeId}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Peer Distribution</dt>
                <dd className="mt-0.5 font-mono tabular-nums font-semibold text-slate-900">
                  {report.peerComparison.belowCount} below ·{' '}
                  {report.peerComparison.equalCount} eq ·{' '}
                  {report.peerComparison.aboveCount} above
                </dd>
              </div>
            </dl>

            {/* Visual Grade Range Comparison Bar */}
            <div className="pt-4 pb-6 px-2">
              <div className="relative h-2.5 w-full rounded bg-[#B22026]/15 border border-[#B22026]/45">
                {report.peerComparison.comparableEmployees.map((peer) => (
                  <div
                    key={peer.employeeId}
                    title={`${peer.employeeId}: ${formatOmr(peer.salary)} · ${peer.experience} yrs`}
                    style={{ left: `${toScalePct(peer.salary)}%` }}
                    className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 h-3.5 w-3.5 rounded-full bg-[#B22026] border-2 border-white"
                  />
                ))}

                <div
                  style={{ left: `${toScalePct(report.effectiveSalary)}%` }}
                  className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 z-10"
                >
                  <div
                    className={`h-4 w-4 rotate-45 border-2 border-white ${
                      report.peerComparison.compressionStatus === 'flagged'
                        ? 'bg-red-600'
                        : 'bg-[#0F3D5E]'
                    }`}
                  />
                  <span
                    className={`absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded px-1.5 py-0.5 font-mono tabular-nums text-[10px] font-semibold text-white ${
                      report.peerComparison.compressionStatus === 'flagged'
                        ? 'bg-red-700'
                        : 'bg-[#0F3D5E]'
                    }`}
                  >
                    Offer: {formatOmr(report.effectiveSalary)}
                  </span>
                </div>
              </div>
              <div className="mt-2 flex justify-between font-mono tabular-nums text-[11px] text-slate-500">
                <span>
                  {report.grade} Min: {formatOmr(report.salaryRange.min)}
                </span>
                <span>
                  {report.grade} Max: {formatOmr(report.salaryRange.max)}
                </span>
              </div>
            </div>

            {/* Compression Status Banner */}
            <div
              role="status"
              className={`flex items-start gap-3 rounded-md border px-4 py-3 text-xs ${
                report.peerComparison.compressionStatus === 'flagged'
                  ? 'border-red-200 bg-red-50/75 text-red-900'
                  : 'border-emerald-200 bg-emerald-50/75 text-emerald-950'
              }`}
            >
              {report.peerComparison.compressionStatus === 'flagged' ? (
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 text-red-600 shrink-0"
                  aria-hidden="true"
                />
              ) : (
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 text-emerald-600 shrink-0"
                  aria-hidden="true"
                />
              )}
              <div>
                <p className="font-semibold">
                  {report.peerComparison.compressionStatus === 'flagged'
                    ? 'Pay Compression Warning: Offer Exceeds Highest Comparable Peer'
                    : 'No Pay Compression Flag Detected'}
                </p>
                <p className="mt-0.5 leading-relaxed">
                  {report.peerComparison.compressionStatus === 'flagged' ? (
                    <>
                      Proposed offer{' '}
                      <span className="font-mono tabular-nums font-semibold">
                        {formatOmr(report.effectiveSalary)}
                      </span>{' '}
                      exceeds highest comparable {report.job.title}{' '}
                      <span className="font-mono">
                        {report.peerComparison.highestEmployee?.employeeId}
                      </span>{' '}
                      at{' '}
                      <span className="font-mono tabular-nums">
                        {formatOmr(report.peerComparison.highestSalary ?? 0)}
                      </span>{' '}
                      by{' '}
                      <span className="font-mono tabular-nums font-semibold">
                        +
                        {formatOmr(
                          report.peerComparison.compressionDeltaOmr ?? 0
                        )}
                      </span>
                      . Review internal equity before approval.
                    </>
                  ) : (
                    <>
                      Proposed offer{' '}
                      <span className="font-mono tabular-nums font-semibold">
                        {formatOmr(report.effectiveSalary)}
                      </span>{' '}
                      does not exceed highest comparable {report.job.title}{' '}
                      <span className="font-mono">
                        {report.peerComparison.highestEmployee?.employeeId}
                      </span>{' '}
                      at{' '}
                      <span className="font-mono tabular-nums">
                        {formatOmr(report.peerComparison.highestSalary ?? 0)}
                      </span>
                      .
                    </>
                  )}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 4. Candidate Expectation Analysis */}
      <section className="rounded-lg border border-slate-200 border-t-2 border-t-[#B22026] bg-white p-6">
        <div className="mb-3">
          <p className="text-xs font-medium text-slate-500">
            Advisory Benchmark <span className="text-[#B22026]">·</span> Does Not Affect Recommended Salary
          </p>
          <h3 className="mt-0.5 text-base font-semibold text-slate-900">
            Expected Salary Alignment Analysis
          </h3>
        </div>

        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-y border-[#B22026]/40 py-3.5 text-xs">
          <div>
            <dt className="text-slate-500">Expected Salary</dt>
            <dd className="mt-0.5 font-mono tabular-nums font-semibold text-slate-900">
              {formatOmr(report.expectationAnalysis.expectedSalary)}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">
              {report.overrideApplied ? 'Effective Offer' : 'Recommended Offer'}
            </dt>
            <dd className="mt-0.5 font-mono tabular-nums font-semibold text-slate-900">
              {formatOmr(report.expectationAnalysis.comparedSalary)}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Classification</dt>
            <dd
              className={`mt-0.5 font-semibold capitalize ${
                report.expectationAnalysis.alignment === 'above'
                  ? 'text-amber-800'
                  : report.expectationAnalysis.alignment === 'below'
                    ? 'text-emerald-700'
                    : 'text-[#0F3D5E]'
              }`}
            >
              {report.expectationAnalysis.alignment} Recommendation
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">
              {report.currentSalary !== null ? 'Current Salary' : 'Variance'}
            </dt>
            <dd className="mt-0.5 font-mono tabular-nums font-semibold text-slate-900">
              {report.currentSalary !== null
                ? formatOmr(report.currentSalary)
                : `${report.expectationAnalysis.deltaOmr >= 0 ? '+' : ''}${report.expectationAnalysis.deltaOmr.toFixed(2)} OMR`}
            </dd>
          </div>
        </dl>

        <p className="mt-3 text-xs leading-relaxed text-slate-700">
          {report.expectationAnalysis.summaryText}
        </p>
      </section>
    </div>
  );
};
