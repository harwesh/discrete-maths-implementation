import React, { useState } from 'react';
import {
  GitCompare,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Download,
  FileText,
} from 'lucide-react';
import { EquivalenceResult } from '../types/logic';
import { EQUIVALENCE_PRESETS } from '../data/presets';
import { exportEquivalenceToCSV, exportEquivalenceToPDF } from '../utils/exportUtils';

interface EquivalenceCheckerViewProps {
  expr1: string;
  expr2: string;
  onExpr1Change: (val: string) => void;
  onExpr2Change: (val: string) => void;
  onCheckEquivalence: (e1?: string, e2?: string) => void;
  equivalenceResult: EquivalenceResult | null;
  error: string | null;
}

const OP_CHIPS = ['~', '&', '|', '->', '<->', '(', ')'];

export const EquivalenceCheckerView: React.FC<EquivalenceCheckerViewProps> = ({
  expr1,
  expr2,
  onExpr1Change,
  onExpr2Change,
  onCheckEquivalence,
  equivalenceResult,
  error,
}) => {
  const [activeField, setActiveField] = useState<'expr1' | 'expr2'>('expr1');

  const handleInsertOp = (op: string) => {
    const snippet = op === '~' || op === '(' || op === ')' ? op : ` ${op} `;
    if (activeField === 'expr1') {
      onExpr1Change(expr1 + snippet);
    } else {
      onExpr2Change(expr2 + snippet);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCheckEquivalence(expr1, expr2);
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <div className="text-xs text-cyan-300 font-medium mb-1">
            Logical Equivalence Verifier (A ≡ B)
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Logical Equivalence Checker
          </h1>
        </div>

        {equivalenceResult && !error && (
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => exportEquivalenceToCSV(equivalenceResult)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/15 text-slate-200 text-xs font-medium cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4 text-cyan-300" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => exportEquivalenceToPDF(equivalenceResult)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-500/20 hover:bg-violet-500/30 border border-violet-400/35 text-violet-100 text-xs font-medium cursor-pointer whitespace-nowrap"
            >
              <FileText className="w-4 h-4 text-violet-300" />
              <span>Download PDF</span>
            </button>
          </div>
        )}
      </div>

      {/* Dual Expression Input Card */}
      <section className="rounded-2xl glass-panel p-6 space-y-5">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="equiv-expr-1" className="block text-sm font-medium text-slate-200">
                Expression 1
              </label>
              <input
                id="equiv-expr-1"
                type="text"
                value={expr1}
                onFocus={() => setActiveField('expr1')}
                onChange={(e) => onExpr1Change(e.target.value)}
                placeholder="e.g. ~(p & q)"
                spellCheck={false}
                className="w-full px-4 py-3.5 rounded-xl bg-[#070b18]/90 border border-indigo-400/25 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25 font-mono text-sm text-white"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="equiv-expr-2" className="block text-sm font-medium text-slate-200">
                Expression 2
              </label>
              <input
                id="equiv-expr-2"
                type="text"
                value={expr2}
                onFocus={() => setActiveField('expr2')}
                onChange={(e) => onExpr2Change(e.target.value)}
                placeholder="e.g. ~p | ~q"
                spellCheck={false}
                className="w-full px-4 py-3.5 rounded-xl bg-[#070b18]/90 border border-indigo-400/25 focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-400/25 font-mono text-sm text-white"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-slate-400 mr-1">
                Insert into {activeField === 'expr1' ? 'Expr 1' : 'Expr 2'}:
              </span>
              {OP_CHIPS.map((op) => (
                <button
                  key={op}
                  type="button"
                  onClick={() => handleInsertOp(op)}
                  className="px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-cyan-500/15 border border-white/12 font-mono text-xs text-cyan-300 cursor-pointer"
                >
                  {op}
                </button>
              ))}
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 hover:from-cyan-400 hover:to-violet-500 text-white font-semibold text-sm transition-all shadow-lg shadow-cyan-500/15 cursor-pointer whitespace-nowrap"
            >
              <GitCompare className="w-4 h-4" />
              <span>Check Equivalence</span>
            </button>
          </div>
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

        {/* Sample Equivalence Tests */}
        <div className="pt-3 border-t border-white/10 space-y-2.5">
          <div className="text-xs font-medium text-slate-400">Sample Equivalence Tests</div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {EQUIVALENCE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  onExpr1Change(preset.expr1);
                  onExpr2Change(preset.expr2);
                  onCheckEquivalence(preset.expr1, preset.expr2);
                }}
                className="text-left rounded-xl glass-surface-subtle p-3.5 hover:border-cyan-400/40 hover:bg-white/[0.05] transition-all cursor-pointer space-y-1.5"
              >
                <div className="text-xs font-semibold text-white">{preset.title}</div>
                <div className="font-mono text-xs text-cyan-300">
                  {preset.expr1} &nbsp;vs&nbsp; {preset.expr2}
                </div>
                <div className="text-[11px] text-slate-400">{preset.description}</div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison Verdict & Tables */}
      {equivalenceResult && !error && (
        <>
          <section
            className={`rounded-2xl glass-panel p-6 border ${
              equivalenceResult.isEquivalent ? 'border-emerald-400/40' : 'border-rose-400/40'
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-start gap-4">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                    equivalenceResult.isEquivalent
                      ? 'bg-emerald-500/15 border border-emerald-400/35 text-emerald-300'
                      : 'bg-rose-500/15 border border-rose-400/35 text-rose-300'
                  }`}
                >
                  {equivalenceResult.isEquivalent ? (
                    <CheckCircle2 className="w-6 h-6" />
                  ) : (
                    <XCircle className="w-6 h-6" />
                  )}
                </div>

                <div className="space-y-1">
                  <div className="text-xs text-slate-400">Comparison Result</div>
                  <h2
                    className={`font-display text-2xl font-bold ${
                      equivalenceResult.isEquivalent ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {equivalenceResult.isEquivalent ? 'EQUIVALENT' : 'NOT EQUIVALENT'}
                  </h2>
                  <p className="text-sm text-slate-200 leading-relaxed max-w-3xl">
                    {equivalenceResult.explanation}
                  </p>
                </div>
              </div>

              <div className="rounded-xl glass-surface-subtle px-5 py-3.5 shrink-0 tabular-nums">
                <div className="text-xs text-slate-400">Rows Matching</div>
                <div className="font-mono text-xl font-bold text-white">
                  {equivalenceResult.totalRows - equivalenceResult.differingRows.length} /{' '}
                  {equivalenceResult.totalRows}
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  {equivalenceResult.differingRows.length} differing row(s)
                </div>
              </div>
            </div>
          </section>

          {/* Differing Rows Highlight (if NOT EQUIVALENT) */}
          {equivalenceResult.differingRows.length > 0 && (
            <section className="rounded-2xl glass-panel p-5 space-y-3 border border-rose-400/25">
              <h3 className="font-display text-sm font-semibold text-rose-300">
                Counterexample Rows Where Outputs Differ
              </h3>
              <div className="flex flex-wrap gap-3">
                {equivalenceResult.differingRows.map((row) => (
                  <div
                    key={row.rowIndex}
                    className="rounded-xl bg-rose-500/10 border border-rose-400/25 px-4 py-2.5 font-mono text-xs space-y-1"
                  >
                    <div className="text-slate-300">
                      Row {row.rowIndex}:{' '}
                      {equivalenceResult.combinedVariables
                        .map((v) => `${v}=${row.assignments[v] ? 'T' : 'F'}`)
                        .join(', ')}
                    </div>
                    <div className="text-rose-200">
                      Expr 1 = <span className="font-bold">{row.expr1Value ? 'T' : 'F'}</span>{' '}
                      &nbsp;≠&nbsp; Expr 2 ={' '}
                      <span className="font-bold">{row.expr2Value ? 'T' : 'F'}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Unified Comparison Truth Table */}
          <section className="rounded-2xl glass-panel overflow-hidden">
            <div className="px-5 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-white">
                Combined Truth Table Comparison
              </h3>
              <span className="font-mono text-xs text-slate-400">
                Variables: {equivalenceResult.combinedVariables.join(', ')} ({equivalenceResult.totalRows}{' '}
                rows)
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-center border-collapse font-mono text-sm tabular-nums">
                <thead>
                  <tr className="bg-[#0b1126] border-b border-indigo-400/20 text-xs">
                    <th className="py-3.5 px-4 text-slate-400 w-14 border-r border-white/[0.06]">
                      Row
                    </th>
                    {equivalenceResult.combinedVariables.map((v) => (
                      <th
                        key={v}
                        className="py-3.5 px-4 text-slate-200 font-semibold border-r border-white/[0.06]"
                      >
                        {v}
                      </th>
                    ))}
                    <th className="py-3.5 px-5 text-cyan-300 font-bold border-r border-white/[0.06]">
                      {equivalenceResult.expr1.normalizedExpression}
                    </th>
                    <th className="py-3.5 px-5 text-violet-300 font-bold border-r border-white/[0.06]">
                      {equivalenceResult.expr2.normalizedExpression}
                    </th>
                    <th className="py-3.5 px-4 text-slate-300 font-semibold">Comparison</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {equivalenceResult.rows.map((row) => (
                    <tr
                      key={row.rowIndex}
                      className={
                        row.matches
                          ? 'hover:bg-white/[0.03]'
                          : 'bg-rose-500/12 hover:bg-rose-500/18'
                      }
                    >
                      <td className="py-3 px-4 text-xs text-slate-500 border-r border-white/[0.06]">
                        {row.rowIndex}
                      </td>
                      {equivalenceResult.combinedVariables.map((v) => (
                        <td
                          key={v}
                          className="py-3 px-4 text-slate-200 border-r border-white/[0.06]"
                        >
                          {row.assignments[v] ? 'T' : 'F'}
                        </td>
                      ))}
                      <td
                        className={`py-3 px-5 font-semibold border-r border-white/[0.06] ${
                          row.expr1Value ? 'text-emerald-300' : 'text-rose-300'
                        }`}
                      >
                        {row.expr1Value ? 'T' : 'F'}
                      </td>
                      <td
                        className={`py-3 px-5 font-semibold border-r border-white/[0.06] ${
                          row.expr2Value ? 'text-emerald-300' : 'text-rose-300'
                        }`}
                      >
                        {row.expr2Value ? 'T' : 'F'}
                      </td>
                      <td
                        className={`py-3 px-4 text-xs font-semibold ${
                          row.matches ? 'text-emerald-300' : 'text-rose-300'
                        }`}
                      >
                        {row.matches ? 'MATCH' : 'DIFFER'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Individual Truth Tables Side-by-Side */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[
              { label: 'Expression 1 Table', data: equivalenceResult.expr1, accent: 'text-cyan-300' },
              {
                label: 'Expression 2 Table',
                data: equivalenceResult.expr2,
                accent: 'text-violet-300',
              },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl glass-panel overflow-hidden">
                <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-400">{item.label}</span>
                  <span className={`font-mono text-sm font-semibold ${item.accent}`}>
                    {item.data.normalizedExpression}
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-center font-mono text-xs tabular-nums">
                    <thead>
                      <tr className="bg-[#0b1126] border-b border-white/10 text-slate-300">
                        {item.data.variables.map((v) => (
                          <th key={v} className="py-2.5 px-3">
                            {v}
                          </th>
                        ))}
                        <th className={`py-2.5 px-3 ${item.accent}`}>Result</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {item.data.rows.map((r) => (
                        <tr key={r.rowIndex}>
                          {item.data.variables.map((v) => (
                            <td key={v} className="py-2 px-3 text-slate-300">
                              {r.assignments[v] ? 'T' : 'F'}
                            </td>
                          ))}
                          <td
                            className={`py-2 px-3 font-bold ${
                              r.result ? 'text-emerald-300' : 'text-rose-300'
                            }`}
                          >
                            {r.result ? 'T' : 'F'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </section>
        </>
      )}
    </div>
  );
};
