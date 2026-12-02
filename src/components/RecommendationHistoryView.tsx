import React, { useMemo, useState } from 'react';
import { Trash2, Eye } from 'lucide-react';
import {
  formatOmr,
  type DecisionStatus,
  type RecommendationHistoryRecord,
} from '../lib/salaryPolicy';

interface RecommendationHistoryViewProps {
  history: RecommendationHistoryRecord[];
  onUpdateStatus: (recordId: string, status: DecisionStatus) => void;
  onOpenRecord: (record: RecommendationHistoryRecord) => void;
  onDeleteRecord: (recordId: string) => void;
}

export const RecommendationHistoryView: React.FC<
  RecommendationHistoryViewProps
> = ({ history, onUpdateStatus, onOpenRecord, onDeleteRecord }) => {
  const [statusFilter, setStatusFilter] = useState<'ALL' | DecisionStatus>('ALL');

  const filtered = useMemo(() => {
    if (statusFilter === 'ALL') return history;
    return history.filter((item) => item.decisionStatus === statusFilter);
  }, [history, statusFilter]);

  return (
    <section className="rounded-lg border border-slate-200 border-t-2 border-t-[#B22026] bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Audit Log · Human HR Final Decisions
          </p>
          <h2 className="mt-1 text-xl font-bold text-slate-900">
            Recommendation History · {history.length}
          </h2>
        </div>

        <div
          className="inline-flex rounded-md border border-slate-200 bg-slate-100 p-0.5 text-xs"
          role="group"
          aria-label="Filter history by decision status"
        >
          {(['ALL', 'Pending', 'Approved', 'Rejected'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 font-medium rounded transition-all whitespace-nowrap shrink-0 ${
                statusFilter === tab
                  ? 'bg-white text-slate-900 shadow-sm font-semibold hover:ring-1 hover:ring-[#B22026]/55'
                  : 'text-slate-600 hover:bg-[#B22026]/20 hover:ring-1 hover:ring-[#B22026]/55 hover:text-slate-900'
              }`}
            >
              {tab === 'ALL' ? 'All' : tab}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-12 text-center border-t border-[#B22026]/40">
          <p className="text-sm font-medium text-slate-700">
            {history.length === 0
              ? 'No saved recommendation records yet.'
              : `No recommendations marked "${statusFilter}".`}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Evaluate a candidate in Candidate Evaluation and click &ldquo;Save
            to Recommendation History&rdquo; to log an offer decision.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#B22026]/45 text-slate-500">
                <th className="py-2.5 pr-4 font-medium">Candidate</th>
                <th className="py-2.5 px-4 font-medium">Role &amp; Grade</th>
                <th className="py-2.5 px-4 font-medium text-right">
                  Effective Offer
                </th>
                <th className="py-2.5 px-4 font-medium">Compression</th>
                <th className="py-2.5 px-4 font-medium">Expectation</th>
                <th className="py-2.5 px-4 font-medium">Decision Status</th>
                <th className="py-2.5 pl-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item) => {
                const { report } = item;
                return (
                  <tr
                    key={item.recordId}
                    className="h-12 hover:bg-[#B22026]/8 transition-colors"
                  >
                    <td className="py-2 pr-4 whitespace-nowrap">
                      <p className="font-semibold text-slate-900">
                        {report.candidateName}
                      </p>
                      <p className="font-mono text-[11px] text-slate-500">
                        {report.candidateId} ·{' '}
                        {new Date(item.createdAt).toLocaleDateString()}
                      </p>
                    </td>
                    <td className="py-2 px-4 whitespace-nowrap">
                      <p className="text-slate-900 font-medium">
                        {report.job.title}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {report.department} ·{' '}
                        <span className="font-mono font-semibold text-[#0F3D5E]">
                          {report.grade}
                        </span>
                      </p>
                    </td>
                    <td className="py-2 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                      <p className="font-semibold text-slate-900">
                        {formatOmr(report.effectiveSalary)}
                      </p>
                      {report.overrideApplied && (
                        <p className="text-[11px] text-amber-800">
                          Override · Policy: {formatOmr(report.recommendedSalary)}
                        </p>
                      )}
                    </td>
                    <td className="py-2 px-4 whitespace-nowrap">
                      {report.peerComparison.compressionStatus === 'flagged' ? (
                        <span className="font-medium text-red-700">
                          Flagged +
                          {(
                            report.peerComparison.compressionDeltaOmr ?? 0
                          ).toFixed(2)}{' '}
                          OMR
                        </span>
                      ) : report.peerComparison.compressionStatus ===
                        'insufficient_data' ? (
                        <span className="text-slate-500">
                          Insufficient data
                        </span>
                      ) : (
                        <span className="text-emerald-700 font-medium">
                          Clear
                        </span>
                      )}
                    </td>
                    <td className="py-2 px-4 capitalize whitespace-nowrap text-slate-700">
                      {report.expectationAnalysis.alignment}
                    </td>
                    <td className="py-2 px-4 whitespace-nowrap">
                      <select
                        aria-label={`Decision status for ${report.candidateName}`}
                        value={item.decisionStatus}
                        onChange={(e) =>
                          onUpdateStatus(
                            item.recordId,
                            e.target.value as DecisionStatus
                          )
                        }
                        className={`rounded border px-2 py-1 text-xs font-semibold focus:outline-none ${
                          item.decisionStatus === 'Approved'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                            : item.decisionStatus === 'Rejected'
                              ? 'border-red-200 bg-red-50 text-red-800'
                              : 'border-slate-300 bg-white text-slate-800'
                        }`}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Approved">Approved</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </td>
                    <td className="py-2 pl-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenRecord(item)}
                          className="inline-flex items-center gap-1 rounded border border-transparent px-2 py-1 text-xs font-semibold text-[#0F3D5E] hover:border-[#B22026] hover:bg-[#B22026]/20 hover:ring-2 hover:ring-[#B22026]/45 transition-all"
                        >
                          <Eye className="h-3.5 w-3.5 text-[#B22026]" aria-hidden="true" />
                          <span>Open</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteRecord(item.recordId)}
                          aria-label={`Delete ${report.candidateName} record`}
                          className="inline-flex items-center rounded p-1 text-[#B22026] hover:bg-[#B22026]/15 hover:ring-1 hover:ring-[#B22026]/55 hover:text-red-600 transition-all"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
