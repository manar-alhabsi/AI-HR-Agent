import React from 'react';

export type NavSection =
  | 'evaluation'
  | 'pay-scale'
  | 'catalogue'
  | 'roster'
  | 'history';

interface TopBarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  onResetForm: () => void;
  historyCount: number;
}

const NAV_ITEMS: Array<{ id: NavSection; label: string }> = [
  { id: 'evaluation', label: 'Candidate Evaluation' },
  { id: 'pay-scale', label: 'Pay Scale G1–G8' },
  { id: 'catalogue', label: 'Job Catalogue' },
  { id: 'roster', label: 'Employee Roster' },
  { id: 'history', label: 'Recommendation History' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  onSelectSection,
  onResetForm,
  historyCount,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-[#B22026]/45 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-8 px-6 py-3">
        <button
          type="button"
          onClick={() => onSelectSection('evaluation')}
          className="-mx-2 px-2 py-1 rounded text-left text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:bg-[#B22026]/15 hover:ring-1 hover:ring-[#B22026]/55 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F3D5E]"
        >
          New Hire Starting Salary Advisor
        </button>

        <nav
          aria-label="Application sections"
          className="hidden xl:flex items-center gap-6 text-[13px] font-medium text-slate-600"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`relative -mx-2 px-2 py-1.5 rounded transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F3D5E] ${
                  isActive
                    ? 'bg-[#B22026]/12 font-semibold text-[#0F3D5E] hover:bg-[#B22026]/20 hover:ring-1 hover:ring-[#B22026]/55'
                    : 'text-slate-600 hover:bg-[#B22026]/18 hover:ring-1 hover:ring-[#B22026]/55 hover:text-slate-900'
                }`}
              >
                <span>
                  {item.label}
                  {item.id === 'history' && historyCount > 0 ? (
                    <span className="text-[#B22026]"> · {historyCount}</span>
                  ) : null}
                </span>
                {isActive && (
                  <span
                    className="absolute inset-x-2 -bottom-[13px] h-[2.5px] bg-[#B22026]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onResetForm}
            className="px-4 py-2 text-xs font-semibold rounded-md border border-[#B22026]/55 bg-white text-slate-800 hover:border-[#B22026] hover:bg-[#B22026]/20 hover:ring-2 hover:ring-[#B22026]/55 transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F3D5E]"
          >
            Reset Form
          </button>
        </div>
      </div>

      {/* Responsive secondary nav row for < xl viewports */}
      <div className="xl:hidden border-t border-[#B22026]/30 bg-white overflow-x-auto">
        <nav
          aria-label="Mobile sections"
          className="mx-auto flex max-w-[1400px] items-center gap-4 px-6 py-2 text-xs font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`px-2 py-1 rounded-t whitespace-nowrap shrink-0 border-b-2 transition-all ${
                  isActive
                    ? 'border-[#B22026] bg-[#B22026]/12 font-semibold text-[#0F3D5E] hover:bg-[#B22026]/20'
                    : 'border-transparent text-slate-600 hover:bg-[#B22026]/18 hover:ring-1 hover:ring-[#B22026]/55 hover:text-slate-900'
                }`}
              >
                {item.label}
                {item.id === 'history' && historyCount > 0
                  ? ` · ${historyCount}`
                  : ''}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
