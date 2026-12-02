import React, { useMemo, useState } from 'react';
import { Search, ArrowRight } from 'lucide-react';
import {
  DEPARTMENTS,
  GRADE_DEFINITIONS,
  JOB_CATALOGUE,
  type DepartmentName,
  type EmployeeRecord,
  type GradeCode,
  type JobRole,
  type SalaryRange,
} from '../lib/bankMuscatData';
import { formatOmr } from '../lib/salaryPolicy';

interface JobCatalogueViewProps {
  salaryRanges: Record<GradeCode, SalaryRange>;
  employees: EmployeeRecord[];
  onEvaluateRole: (job: JobRole) => void;
}

export const JobCatalogueView: React.FC<JobCatalogueViewProps> = ({
  salaryRanges,
  employees,
  onEvaluateRole,
}) => {
  const [departmentFilter, setDepartmentFilter] = useState<string>('ALL');
  const [gradeFilter, setGradeFilter] = useState<string>('ALL');
  const [query, setQuery] = useState('');

  const filteredJobs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return JOB_CATALOGUE.filter((job) => {
      if (departmentFilter !== 'ALL' && job.department !== departmentFilter) {
        return false;
      }
      if (gradeFilter !== 'ALL' && job.grade !== gradeFilter) {
        return false;
      }
      if (q) {
        const hay = `${job.title} ${job.department} ${job.grade} ${job.relevantCertifications.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [departmentFilter, gradeFilter, query]);

  return (
    <section className="rounded-lg border border-slate-200 border-t-2 border-t-[#B22026] bg-white p-6">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-medium text-slate-500">
            10 Departments · Grades G1–G8 · Auto-Grade Mapping
          </p>
          <h2 className="mt-1 text-xl font-bold text-slate-900">
            Bank Muscat Fictional Job Catalogue · {filteredJobs.length} Roles
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-56">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#B22026]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search role or cert..."
              aria-label="Search job catalogue"
              className="w-full rounded-md border border-slate-300 bg-white pl-8 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0F3D5E] focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by department"
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value as DepartmentName | 'ALL')}
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#0F3D5E] focus:outline-none"
          >
            <option value="ALL">All Departments</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by grade"
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value)}
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#0F3D5E] focus:outline-none"
          >
            <option value="ALL">All Grades</option>
            {GRADE_DEFINITIONS.map((g) => (
              <option key={g.grade} value={g.grade}>
                {g.grade} · {g.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[#B22026]/45 text-slate-500">
              <th className="py-2.5 pr-4 font-medium">Department</th>
              <th className="py-2.5 px-4 font-medium">Job Title</th>
              <th className="py-2.5 px-4 font-medium">Grade</th>
              <th className="py-2.5 px-4 font-medium">Fictional Range, OMR</th>
              <th className="py-2.5 px-4 font-medium">Relevant Certifications</th>
              <th className="py-2.5 px-4 font-medium text-right">Peers</th>
              <th className="py-2.5 pl-4 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredJobs.map((job) => {
              const range = salaryRanges[job.grade];
              const peerCount = employees.filter(
                (e) => e.job === job.title && e.grade === job.grade
              ).length;

              return (
                <tr key={job.id} className="h-11 hover:bg-[#B22026]/8 transition-colors">
                  <td className="py-2 pr-4 font-medium text-slate-800 whitespace-nowrap">
                    {job.department}
                  </td>
                  <td className="py-2 px-4 font-semibold text-slate-900 whitespace-nowrap">
                    {job.title}
                  </td>
                  <td className="py-2 px-4 font-mono font-semibold text-[#0F3D5E] whitespace-nowrap">
                    {job.grade}
                  </td>
                  <td className="py-2 px-4 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                    {formatOmr(range.min)} – {formatOmr(range.max)}
                  </td>
                  <td className="py-2 px-4 font-mono text-slate-600">
                    {job.relevantCertifications.length > 0
                      ? job.relevantCertifications.join(', ')
                      : 'None specified'}
                  </td>
                  <td className="py-2 px-4 font-mono tabular-nums text-right text-slate-700">
                    {peerCount}
                  </td>
                  <td className="py-2 pl-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onEvaluateRole(job)}
                      className="inline-flex items-center gap-1 rounded border border-transparent px-2 py-1 text-xs font-semibold text-[#0F3D5E] hover:border-[#B22026] hover:bg-[#B22026]/20 hover:ring-2 hover:ring-[#B22026]/45 transition-all whitespace-nowrap shrink-0"
                    >
                      <span>Evaluate</span>
                      <ArrowRight className="h-3 w-3 text-[#B22026]" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};
