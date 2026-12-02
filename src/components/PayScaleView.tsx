import React, { useEffect, useState } from 'react';
import { RotateCcw, Check } from 'lucide-react';
import {
  DEFAULT_SALARY_RANGES,
  GRADE_DEFINITIONS,
  type EmployeeRecord,
  type GradeCode,
  type SalaryRange,
} from '../lib/bankMuscatData';
import { formatOmr } from '../lib/salaryPolicy';

interface PayScaleViewProps {
  salaryRanges: Record<GradeCode, SalaryRange>;
  employees: EmployeeRecord[];
  onSaveRanges: (nextRanges: Record<GradeCode, SalaryRange>) => void;
  onResetDefaultRanges: () => void;
}

export const PayScaleView: React.FC<PayScaleViewProps> = ({
  salaryRanges,
  employees,
  onSaveRanges,
  onResetDefaultRanges,
}) => {
  const [drafts, setDrafts] = useState<
    Record<GradeCode, { min: string; max: string }>
  >(() => {
    const init = {} as Record<GradeCode, { min: string; max: string }>;
    (Object.keys(salaryRanges) as GradeCode[]).forEach((g) => {
      init[g] = {
        min: String(salaryRanges[g].min),
        max: String(salaryRanges[g].max),
      };
    });
    return init;
  });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    const next = {} as Record<GradeCode, { min: string; max: string }>;
    (Object.keys(salaryRanges) as GradeCode[]).forEach((g) => {
      next[g] = {
        min: String(salaryRanges[g].min),
        max: String(salaryRanges[g].max),
      };
    });
    setDrafts(next);
  }, [salaryRanges]);

  const handleFieldChange = (
    grade: GradeCode,
    field: 'min' | 'max',
    value: string
  ) => {
    setDrafts((prev) => ({
      ...prev,
      [grade]: { ...prev[grade], [field]: value },
    }));
    if (errorMessage) setErrorMessage(null);
    if (savedBanner) setSavedBanner(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = {} as Record<GradeCode, SalaryRange>;
    for (const def of GRADE_DEFINITIONS) {
      const minVal = Number(drafts[def.grade].min);
      const maxVal = Number(drafts[def.grade].max);
      if (!Number.isFinite(minVal) || minVal <= 0) {
        setErrorMessage(`${def.grade}: Minimum salary must be greater than 0 OMR.`);
        return;
      }
      if (!Number.isFinite(maxVal) || maxVal <= minVal) {
        setErrorMessage(
          `${def.grade}: Maximum salary must exceed minimum salary.`
        );
        return;
      }
      parsed[def.grade] = {
        grade: def.grade,
        min: Math.round(minVal * 100) / 100,
        max: Math.round(maxVal * 100) / 100,
      };
    }

    setErrorMessage(null);
    onSaveRanges(parsed);
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 2500);
  };

  const globalMin = Math.min(
    ...GRADE_DEFINITIONS.map((d) => salaryRanges[d.grade].min)
  );
  const globalMax = Math.max(
    ...GRADE_DEFINITIONS.map((d) => salaryRanges[d.grade].max)
  );
  const scaleSpan = Math.max(100, globalMax - globalMin);
  const toPct = (val: number) => ((val - globalMin) / scaleSpan) * 100;

  return (
    <div className="space-y-6">
      {/* Visual G1-G8 Band Architecture */}
      <section className="rounded-lg border border-slate-200 border-t-2 border-t-[#B22026] bg-white p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Fictional Academic Pay Structure · G1 Highest to G8 Lowest
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">
              Grade G1–G8 Monthly Salary Structure in OMR
            </h2>
          </div>
          <span className="font-mono tabular-nums text-xs text-slate-500">
            Scale Span: {formatOmr(globalMin)} – {formatOmr(globalMax)}
          </span>
        </div>

        <div className="space-y-3">
          {GRADE_DEFINITIONS.map((def) => {
            const range = salaryRanges[def.grade];
            const leftPct = toPct(range.min);
            const widthPct = Math.max(2, toPct(range.max) - leftPct);
            const gradeEmployees = employees.filter(
              (e) => e.grade === def.grade
            );

            return (
              <div
                key={def.grade}
                className="grid grid-cols-1 md:grid-cols-[240px_minmax(0,1fr)_180px] items-center gap-4 py-1.5"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900 truncate">
                    <span className="font-mono mr-1.5">{def.grade}</span>
                    {def.title}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {gradeEmployees.length} staff in roster
                  </p>
                </div>

                <div className="relative h-6 rounded bg-slate-100 border border-[#B22026]/40">
                  <div
                    className="absolute inset-y-0.5 rounded bg-[#0F3D5E]/15 border border-[#0F3D5E]/35"
                    style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                  />
                  {gradeEmployees.map((emp) => {
                    const empLeft = Math.min(99, Math.max(1, toPct(emp.salary)));
                    return (
                      <span
                        key={emp.employeeId}
                        title={`${emp.employeeId} · ${emp.job} · ${formatOmr(emp.salary)}`}
                        style={{ left: `${empLeft}%` }}
                        className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 h-2.5 w-2.5 rounded-full bg-[#0F3D5E] border border-white"
                      />
                    );
                  })}
                </div>

                <div className="font-mono tabular-nums text-xs font-medium text-slate-800 md:text-right">
                  {range.min.toLocaleString()} – {range.max.toLocaleString()} OMR
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Editable Ranges Table */}
      <section className="rounded-lg border border-slate-200 border-t-2 border-t-[#B22026] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Fictional Academic Salary Parameters
            </p>
            <h3 className="mt-1 text-base font-semibold text-slate-900">
              Editable Monthly Salary Ranges in OMR
            </h3>
          </div>

          <button
            type="button"
            onClick={() => {
              onResetDefaultRanges();
              setErrorMessage(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#B22026]/55 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:border-[#B22026] hover:bg-[#B22026]/20 hover:ring-2 hover:ring-[#B22026]/55 transition-all whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#B22026]" aria-hidden="true" />
            <span>Reset Default Ranges</span>
          </button>
        </div>

        <form onSubmit={handleSave}>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#B22026]/45 text-slate-500">
                  <th className="py-2.5 pr-4 font-medium">Grade</th>
                  <th className="py-2.5 px-4 font-medium">Level Title</th>
                  <th className="py-2.5 px-4 font-medium">
                    Minimum Salary, OMR
                  </th>
                  <th className="py-2.5 px-4 font-medium">
                    Maximum Salary, OMR
                  </th>
                  <th className="py-2.5 px-4 font-medium text-right">
                    Range Width
                  </th>
                  <th className="py-2.5 pl-4 font-medium text-right">
                    Default Fictional Range
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {GRADE_DEFINITIONS.map((def) => {
                  const draft = drafts[def.grade];
                  const minNum = Number(draft.min);
                  const maxNum = Number(draft.max);
                  const validDiff =
                    Number.isFinite(minNum) &&
                    Number.isFinite(maxNum) &&
                    maxNum > minNum;
                  const defRange = DEFAULT_SALARY_RANGES[def.grade];

                  return (
                    <tr key={def.grade} className="h-12">
                      <td className="py-2 pr-4 font-mono font-semibold text-slate-900">
                        {def.grade}
                      </td>
                      <td className="py-2 px-4 text-slate-700">{def.title}</td>
                      <td className="py-2 px-4">
                        <input
                          type="number"
                          min={1}
                          step="1"
                          aria-label={`${def.grade} minimum monthly salary OMR`}
                          value={draft.min}
                          onChange={(e) =>
                            handleFieldChange(def.grade, 'min', e.target.value)
                          }
                          className="w-28 rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono tabular-nums text-xs text-slate-900 focus:border-[#0F3D5E] focus:outline-none focus:ring-2 focus:ring-[#0F3D5E]/15"
                        />
                      </td>
                      <td className="py-2 px-4">
                        <input
                          type="number"
                          min={1}
                          step="1"
                          aria-label={`${def.grade} maximum monthly salary OMR`}
                          value={draft.max}
                          onChange={(e) =>
                            handleFieldChange(def.grade, 'max', e.target.value)
                          }
                          className="w-28 rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono tabular-nums text-xs text-slate-900 focus:border-[#0F3D5E] focus:outline-none focus:ring-2 focus:ring-[#0F3D5E]/15"
                        />
                      </td>
                      <td className="py-2 px-4 text-right font-mono tabular-nums font-medium text-slate-900">
                        {validDiff ? formatOmr(maxNum - minNum) : 'Invalid'}
                      </td>
                      <td className="py-2 pl-4 text-right font-mono tabular-nums text-slate-500">
                        {defRange.min} – {defRange.max} OMR
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-800"
            >
              {errorMessage}
            </div>
          )}

          {savedBanner && (
            <div
              role="status"
              className="mt-4 inline-flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-medium text-emerald-800"
            >
              <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              <span>
                Fictional Grade G1–G8 salary ranges updated and applied to all
                calculations.
              </span>
            </div>
          )}

          <div className="mt-5 flex justify-end border-t border-[#B22026]/40 pt-4">
            <button
              type="submit"
              className="rounded-md bg-[#0F3D5E] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0B2E47] hover:ring-2 hover:ring-[#B22026] hover:ring-offset-2 transition-all whitespace-nowrap shrink-0"
            >
              Apply Salary Ranges
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};
