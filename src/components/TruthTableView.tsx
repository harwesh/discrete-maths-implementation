import React, { useState } from 'react';
import {
  Download,
  FileText,
  Play,
  AlertCircle,
  Columns3,
  ShieldCheck,
} from 'lucide-react';
import { AnalysisResult, ActivePage } from '../types/logic';
import { exportAnalysisToPDF, exportTruthTableToCSV } from '../utils/exportUtils';

interface TruthTableViewProps {
  expression: string;
  onExpressionChange: (value: string) => void;
  onAnalyze: (expr?: string) => void;
  analysis: AnalysisResult | null;
  error: string | null;
  onNavigate: (page: ActivePage) => void;
}

export const TruthTableView: React.FC<TruthTableViewProps> = ({
  expression,
  onExpressionChange,
  onAnalyze,
  analysis,
  error,
  onNavigate,
}) => {
  const [showIntermediates, setShowIntermediates] = useState(true);
  const [rowFilter, setRowFilter] = useState<'ALL' | 'TRUE' | 'FALSE'>('ALL');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAnalyze(expression);
  };

  const filteredRows =
    analysis?.rows.filter((row) => {
      if (rowFilter === 'TRUE') return row.result;
      if (rowFilter === 'FALSE') return !row.result;
      return true;
    }) ?? [];

  return (
    <div className="space-y-6 pb-8">
      {/* Header & Quick Formula Updater */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <div className="text-xs text-cyan-300 font-medium mb-1">
            Module 2 · 2ⁿ Combinatorial Evaluation
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Truth Table Generator
          </h1>
        </div>

        {analysis && !error && (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => exportTruthTableToCSV(analysis, showIntermediates)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-indigo-300/20 text-white text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4 text-cyan-300" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={() => exportAnalysisToPDF(analysis)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-500/20 hover:bg-violet-500/30 border border-violet-400/35 text-violet-100 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileText className="w-4 h-4 text-violet-300" />
              <span>Download PDF Report</span>
            </button>
          </div>
        )}
      </div>

      {/* Inline Formula Input Bar so table updates immediately when new formula is entered */}
      <section className="rounded-2xl glass-panel p-5 space-y-3">
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={expression}
            onChange={(e) => onExpressionChange(e.target.value)}
            placeholder="Enter formula e.g. p -> q or p | q & ~r"
            aria-label="Logical expression for truth table"
            spellCheck={false}
            className="flex-1 px-4 py-3 rounded-xl bg-[#070b18]/90 border border-indigo-400/25 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25 font-mono text-sm text-white"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-semibold text-sm transition-all cursor-pointer whitespace-nowrap"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Update Truth Table</span>
          </button>
        </form>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl bg-rose-500/12 border border-rose-400/30 px-4 py-3 text-sm text-rose-200"
          >
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </section>

      {analysis && !error && (
        <>
          {/* Summary Strip & Table Controls */}
          <section className="rounded-2xl glass-panel p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <div>
                <span className="text-slate-400">Formula: </span>
                <span className="font-mono font-semibold text-white">
                  {analysis.normalizedExpression}
                </span>
              </div>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <div className="tabular-nums">
                <span className="text-slate-400">Variables: </span>
                <span className="font-mono text-cyan-300">
                  {analysis.variables.length} ({analysis.variables.join(', ')})
                </span>
              </div>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <div className="tabular-nums">
                <span className="text-slate-400">Total Rows: </span>
                <span className="font-mono font-semibold text-white">
                  2^{analysis.variables.length} = {analysis.totalRows}
                </span>
              </div>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => onNavigate('analysis')}
                className="inline-flex items-center gap-1.5 font-medium text-violet-300 hover:text-violet-200 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{analysis.classification}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {analysis.intermediateColumns.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowIntermediates((prev) => !prev)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                    showIntermediates
                      ? 'bg-cyan-500/15 border-cyan-400/35 text-cyan-200'
                      : 'bg-white/[0.04] border-white/12 text-slate-300 hover:text-white'
                  }`}
                >
                  <Columns3 className="w-3.5 h-3.5" />
                  <span>{showIntermediates ? 'Hide Sub-expressions' : 'Show Sub-expressions'}</span>
                </button>
              )}

              <div className="flex items-center p-1 rounded-lg bg-[#070b18]/80 border border-white/10">
                {(['ALL', 'TRUE', 'FALSE'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setRowFilter(mode)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      rowFilter === mode
                        ? 'bg-cyan-500/20 text-cyan-200'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {mode === 'ALL'
                      ? `All (${analysis.totalRows})`
                      : mode === 'TRUE'
                      ? `True (${analysis.trueCount})`
                      : `False (${analysis.falseCount})`}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Formatted Truth Table */}
          <section className="rounded-2xl glass-panel overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-center border-collapse font-mono text-sm tabular-nums">
                <thead>
                  <tr className="bg-[#0b1126] border-b border-indigo-400/20 text-xs">
                    <th className="py-3.5 px-4 text-slate-400 font-medium w-14 border-r border-white/[0.06]">
                      Row
                    </th>
                    {analysis.variables.map((v) => (
                      <th
                        key={v}
                        className="py-3.5 px-4 text-slate-200 font-semibold border-r border-white/[0.06]"
                      >
                        {v}
                      </th>
                    ))}
                    {showIntermediates &&
                      analysis.intermediateColumns.map((col) => (
                        <th
                          key={col.id}
                          className="py-3.5 px-4 text-slate-300 font-medium border-r border-white/[0.06] whitespace-nowrap"
                        >
                          {col.label}
                        </th>
                      ))}
                    <th className="py-3.5 px-5 text-cyan-300 font-bold bg-cyan-500/[0.07] whitespace-nowrap">
                      {analysis.normalizedExpression}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {filteredRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={
                          analysis.variables.length +
                          (showIntermediates ? analysis.intermediateColumns.length : 0) +
                          2
                        }
                        className="py-10 text-slate-400 font-sans text-sm"
                      >
                        No rows match the selected filter ({rowFilter}).
                      </td>
                    </tr>
                  ) : (
                    filteredRows.map((row) => (
                      <tr
                        key={row.rowIndex}
                        className="hover:bg-white/[0.03] transition-colors duration-100"
                      >
                        <td className="py-3 px-4 text-xs text-slate-500 border-r border-white/[0.06]">
                          {row.rowIndex}
                        </td>
                        {analysis.variables.map((v) => {
                          const val = row.assignments[v];
                          return (
                            <td
                              key={v}
                              className={`py-3 px-4 border-r border-white/[0.06] ${
                                val ? 'text-slate-100' : 'text-slate-400'
                              }`}
                            >
                              {val ? 'T' : 'F'}
                            </td>
                          );
                        })}
                        {showIntermediates &&
                          analysis.intermediateColumns.map((col) => {
                            const val = row.intermediates[col.label];
                            return (
                              <td
                                key={col.id}
                                className={`py-3 px-4 border-r border-white/[0.06] ${
                                  val ? 'text-cyan-200/85' : 'text-slate-400'
                                }`}
                              >
                                {val ? 'T' : 'F'}
                              </td>
                            );
                          })}
                        <td
                          className={`py-3 px-5 font-bold ${
                            row.result
                              ? 'bg-emerald-500/12 text-emerald-300'
                              : 'bg-rose-500/12 text-rose-300'
                          }`}
                        >
                          {row.result ? 'T' : 'F'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
};
