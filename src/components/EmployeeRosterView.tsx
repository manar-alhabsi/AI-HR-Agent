import React, { useMemo, useState } from 'react';
import { Search, ArrowUpDown } from 'lucide-react';
import {
  DEPARTMENTS,
  GRADE_DEFINITIONS,
  type EmployeeRecord,
} from '../lib/bankMuscatData';
import { formatOmr } from '../lib/salaryPolicy';

interface EmployeeRosterViewProps {
  employees: EmployeeRecord[];
  isLoading: boolean;
}

type SortKey = 'employeeId' | 'grade' | 'salary' | 'experience';

export const EmployeeRosterView: React.FC<EmployeeRosterViewProps> = ({
  employees,
  isLoading,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [gradeFilter, setGradeFilter] = useState('ALL');
  const [sortKey, setSortKey] = useState<SortKey>('employeeId');
  const [sortAsc, setSortAsc] = useState(true);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = employees.filter((emp) => {
      if (departmentFilter !== 'ALL' && emp.department !== departmentFilter) {
        return false;
      }
      if (gradeFilter !== 'ALL' && emp.grade !== gradeFilter) {
        return false;
      }
      if (q) {
        const hay = `${emp.employeeId} ${emp.department} ${emp.job} ${emp.grade} ${emp.qualification}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'employeeId') {
        cmp = a.employeeId.localeCompare(b.employeeId);
      } else if (sortKey === 'grade') {
        cmp = a.grade.localeCompare(b.grade);
      } else if (sortKey === 'salary') {
        cmp = a.salary - b.salary;
      } else {
        cmp = a.experience - b.experience;
      }
      return sortAsc ? cmp : -cmp;
    });

    return list;
  }, [employees, searchQuery, departmentFilter, gradeFilter, sortKey, sortAsc]);

  const stats = useMemo(() => {
    if (filtered.length === 0) {
      return { min: 0, max: 0, avg: 0 };
    }
    const salaries = filtered.map((e) => e.salary);
    return {
      min: Math.min(...salaries),
      max: Math.max(...salaries),
      avg: salaries.reduce((s, v) => s + v, 0) / salaries.length,
    };
  }, [filtered]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc((p) => !p);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  return (
    <section className="rounded-lg border border-slate-200 border-t-2 border-t-[#B22026] bg-white p-6">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Fictional Academic Workforce Dataset · Grades G1–G8
          </p>
          <h2 className="mt-1 text-xl font-bold text-slate-900">
            Employee Roster · {filtered.length} of {employees.length} Records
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
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ID, job, qualification..."
              aria-label="Search employee roster"
              className="w-full rounded-md border border-slate-300 bg-white pl-8 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0F3D5E] focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter roster by department"
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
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
            aria-label="Filter roster by grade"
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

      <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-y border-[#B22026]/40 py-3.5 mb-4 text-xs">
        <div>
          <dt className="text-slate-500">Filtered Records</dt>
          <dd className="mt-0.5 font-mono tabular-nums font-semibold text-slate-900">
            {filtered.length}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500">Lowest Salary</dt>
          <dd className="mt-0.5 font-mono tabular-nums font-semibold text-slate-900">
            {formatOmr(stats.min)}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500">Average Salary</dt>
          <dd className="mt-0.5 font-mono tabular-nums font-semibold text-slate-900">
            {formatOmr(stats.avg)}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500">Highest Salary</dt>
          <dd className="mt-0.5 font-mono tabular-nums font-semibold text-slate-900">
            {formatOmr(stats.max)}
          </dd>
        </div>
      </dl>

      {isLoading ? (
        <div className="space-y-2 py-2" aria-busy="true">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="h-9 w-full rounded bg-slate-100 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-sm text-slate-600">
            No employee records match the selected filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setDepartmentFilter('ALL');
              setGradeFilter('ALL');
            }}
            className="mt-2 rounded px-2.5 py-1 text-xs font-semibold text-[#0F3D5E] hover:bg-[#B22026]/20 hover:ring-1 hover:ring-[#B22026]/55 transition-all"
          >
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#B22026]/45 text-slate-500">
                <th className="py-2.5 pr-4 font-medium">
                  <button
                    type="button"
                    onClick={() => toggleSort('employeeId')}
                    className="-mx-1.5 px-1.5 py-0.5 rounded inline-flex items-center gap-1 hover:bg-[#B22026]/18 hover:ring-1 hover:ring-[#B22026]/55 hover:text-slate-900 transition-all"
                  >
                    <span>Employee ID</span>
                    <ArrowUpDown className="h-3 w-3 text-[#B22026]" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-2.5 px-4 font-medium">Department</th>
                <th className="py-2.5 px-4 font-medium">Job Title</th>
                <th className="py-2.5 px-4 font-medium">
                  <button
                    type="button"
                    onClick={() => toggleSort('grade')}
                    className="-mx-1.5 px-1.5 py-0.5 rounded inline-flex items-center gap-1 hover:bg-[#B22026]/18 hover:ring-1 hover:ring-[#B22026]/55 hover:text-slate-900 transition-all"
                  >
                    <span>Grade</span>
                    <ArrowUpDown className="h-3 w-3 text-[#B22026]" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-2.5 px-4 font-medium text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('experience')}
                    className="-mx-1.5 px-1.5 py-0.5 rounded inline-flex items-center gap-1 hover:bg-[#B22026]/18 hover:ring-1 hover:ring-[#B22026]/55 hover:text-slate-900 transition-all ml-auto"
                  >
                    <span>Experience</span>
                    <ArrowUpDown className="h-3 w-3 text-[#B22026]" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-2.5 px-4 font-medium">Qualification</th>
                <th className="py-2.5 pl-4 font-medium text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('salary')}
                    className="-mx-1.5 px-1.5 py-0.5 rounded inline-flex items-center gap-1 hover:bg-[#B22026]/18 hover:ring-1 hover:ring-[#B22026]/55 hover:text-slate-900 transition-all ml-auto"
                  >
                    <span>Monthly Salary</span>
                    <ArrowUpDown className="h-3 w-3 text-[#B22026]" aria-hidden="true" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((emp) => (
                <tr
                  key={emp.employeeId}
                  className="h-10 hover:bg-[#B22026]/8 transition-colors"
                >
                  <td className="py-2 pr-4 font-mono font-medium text-slate-900 whitespace-nowrap">
                    {emp.employeeId}
                  </td>
                  <td className="py-2 px-4 text-slate-700 whitespace-nowrap">
                    {emp.department}
                  </td>
                  <td className="py-2 px-4 font-medium text-slate-900 whitespace-nowrap">
                    {emp.job}
                  </td>
                  <td className="py-2 px-4 font-mono font-semibold text-[#0F3D5E] whitespace-nowrap">
                    {emp.grade}
                  </td>
                  <td className="py-2 px-4 font-mono tabular-nums text-right text-slate-700 whitespace-nowrap">
                    {emp.experience} yrs
                  </td>
                  <td className="py-2 px-4 text-slate-700 whitespace-nowrap">
                    {emp.qualification}
                  </td>
                  <td className="py-2 pl-4 font-mono tabular-nums font-semibold text-right text-slate-900 whitespace-nowrap">
                    {formatOmr(emp.salary)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
