import React from 'react';
import { Trash2, Download, FileText, Eye } from 'lucide-react';
import { HistoryEntry } from '../types/logic';
import {
  exportAnalysisToPDF,
  exportEquivalenceToCSV,
  exportEquivalenceToPDF,
  exportTruthTableToCSV,
} from '../utils/exportUtils';

interface HistoryViewProps {
  history: HistoryEntry[];
  onViewEntry: (entry: HistoryEntry) => void;
  onDeleteEntry: (id: string) => void;
  onClearHistory: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  history,
  onViewEntry,
  onDeleteEntry,
  onClearHistory,
}) => {
  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <div className="text-xs text-cyan-300 font-medium mb-1">
            Persistent Local Storage Records
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Analysis History &amp; Reports
          </h1>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 text-rose-200 text-xs font-medium cursor-pointer self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear All History</span>
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <section className="rounded-2xl glass-panel p-10 text-center space-y-2">
          <h2 className="font-display text-lg font-semibold text-white">
            Your Analysis History is Empty
          </h2>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Every expression analysed and equivalence check performed is saved automatically in your
            browser for review, CSV export, and PDF reporting.
          </p>
        </section>
      ) : (
        <section className="rounded-2xl glass-panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-[#0b1126] border-b border-indigo-400/20 text-xs text-slate-400">
                  <th className="py-3.5 px-5">Expression</th>
                  <th className="py-3.5 px-4">Variables</th>
                  <th className="py-3.5 px-4">Classification / Result</th>
                  <th className="py-3.5 px-4">Rows</th>
                  <th className="py-3.5 px-4">Date &amp; Time</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {history.map((entry) => (
                  <tr key={entry.id} className="hover:bg-white/[0.02]">
                    <td className="py-3.5 px-5 font-mono text-xs sm:text-sm text-white">
                      {entry.type === 'SINGLE'
                        ? entry.expression
                        : `${entry.expression}  vs  ${entry.secondaryExpression}`}
                      {entry.isDemo && (
                        <span className="ml-2 font-sans text-xs text-violet-300">(Demo)</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-300">
                      {entry.variables.join(', ')}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold">
                      {entry.type === 'SINGLE' ? (
                        <span
                          className={
                            entry.classification === 'TAUTOLOGY'
                              ? 'text-emerald-300'
                              : entry.classification === 'CONTRADICTION'
                              ? 'text-rose-300'
                              : 'text-cyan-300'
                          }
                        >
                          {entry.classification}
                        </span>
                      ) : (
                        <span
                          className={entry.isEquivalent ? 'text-emerald-300' : 'text-rose-300'}
                        >
                          {entry.isEquivalent ? 'EQUIVALENT' : 'NOT EQUIVALENT'}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-300 tabular-nums">
                      {entry.totalRows}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-400 whitespace-nowrap tabular-nums">
                      {new Date(entry.timestamp).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => onViewEntry(entry)}
                          title="View analysis"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/[0.06] hover:bg-cyan-500/20 text-xs text-cyan-200 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </button>

                        {entry.analysis && (
                          <>
                            <button
                              type="button"
                              onClick={() => exportTruthTableToCSV(entry.analysis!, false)}
                              title="Export CSV"
                              className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 cursor-pointer"
                              aria-label="Export CSV"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => exportAnalysisToPDF(entry.analysis!)}
                              title="Download PDF Report"
                              className="p-1.5 rounded-lg bg-violet-500/20 hover:bg-violet-500/35 text-violet-200 cursor-pointer"
                              aria-label="Download PDF Report"
                            >
                              <FileText className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}

                        {entry.equivalence && (
                          <>
                            <button
                              type="button"
                              onClick={() => exportEquivalenceToCSV(entry.equivalence!)}
                              title="Export Equivalence CSV"
                              className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 cursor-pointer"
                              aria-label="Export Equivalence CSV"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => exportEquivalenceToPDF(entry.equivalence!)}
                              title="Download Equivalence PDF"
                              className="p-1.5 rounded-lg bg-violet-500/20 hover:bg-violet-500/35 text-violet-200 cursor-pointer"
                              aria-label="Download Equivalence PDF"
                            >
                              <FileText className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}

                        <button
                          type="button"
                          onClick={() => onDeleteEntry(entry.id)}
                          title="Delete entry"
                          className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 cursor-pointer"
                          aria-label="Delete history entry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
