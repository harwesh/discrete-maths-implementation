import React, { useState } from 'react';
import { AnalysisResult, ActivePage } from '../types/logic';
import { OPERATORS } from '../engine/logicEngine';

interface StepByStepSolverViewProps {
  analysis: AnalysisResult | null;
  onNavigate: (page: ActivePage) => void;
}

export const StepByStepSolverView: React.FC<StepByStepSolverViewProps> = ({
  analysis,
  onNavigate,
}) => {
  const [selectedRowIdx, setSelectedRowIdx] = useState(0);

  if (!analysis) {
    return (
      <div className="rounded-2xl glass-panel p-10 text-center space-y-4">
        <h2 className="font-display text-xl font-semibold text-white">
          No Active Expression to Solve
        </h2>
        <p className="text-sm text-slate-400 max-w-md mx-auto">
          Enter or select a formula first to walk through all seven mathematical solving stages.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('input')}
          className="px-5 py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-semibold text-sm cursor-pointer"
        >
          Go to Expression Input
        </button>
      </div>
    );
  }

  const safeRowIdx = Math.min(selectedRowIdx, analysis.rows.length - 1);
  const activeRow = analysis.rows[safeRowIdx];

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <div className="text-xs text-cyan-300 font-medium mb-1">
            Interactive Pedagogical Walkthrough
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Step-by-Step Solver
          </h1>
        </div>
        <div className="font-mono text-sm text-cyan-200">
          Target Formula: {analysis.normalizedExpression}
        </div>
      </div>

      {/* Step 1: Read the expression */}
      <section className="rounded-2xl glass-panel p-6 space-y-2.5">
        <div className="text-xs font-semibold text-cyan-300">Step 1 · Read the Expression</div>
        <p className="text-sm text-slate-300 leading-relaxed">
          The parser reads your raw input string, strips extra whitespace, normalizes operator
          spacing, and validates bracket matching and operand/operator grammar.
        </p>
        <div className="rounded-xl glass-surface-subtle p-4 flex flex-wrap items-center justify-between gap-4 font-mono text-sm">
          <div>
            <span className="text-slate-400">Raw Input: </span>
            <span className="text-slate-200">{analysis.originalExpression}</span>
          </div>
          <div>
            <span className="text-slate-400">Normalized: </span>
            <span className="text-cyan-300 font-semibold">{analysis.normalizedExpression}</span>
          </div>
        </div>
      </section>

      {/* Step 2 & Step 3 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-2xl glass-panel p-6 space-y-3">
          <div className="text-xs font-semibold text-cyan-300">Step 2 · Identify the Variables</div>
          <p className="text-sm text-slate-300 leading-relaxed">
            Every unique propositional letter/identifier is extracted and sorted alphabetically so
            truth table columns align deterministically.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {analysis.variables.map((v, i) => (
              <div
                key={v}
                className="rounded-lg bg-[#080d1d] border border-indigo-400/25 px-3.5 py-2 font-mono text-sm text-white"
              >
                <span className="text-slate-400 text-xs mr-2">Var {i + 1}:</span>
                <span className="text-cyan-300 font-semibold">{v}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl glass-panel p-6 space-y-3">
          <div className="text-xs font-semibold text-cyan-300">
            Step 3 · Identify Logical Operators
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            Each connective is mapped to its precedence rank and associativity rule before infix
            conversion begins.
          </p>
          {analysis.operatorsUsed.length === 0 ? (
            <div className="text-sm text-slate-400 italic">
              Atomic variable expression (no logical connectives).
            </div>
          ) : (
            <div className="space-y-2">
              {analysis.operatorsUsed.map((op) => {
                const meta = OPERATORS[op];
                return (
                  <div
                    key={op}
                    className="rounded-lg bg-[#080d1d] border border-white/10 px-3.5 py-2 flex items-center justify-between text-xs"
                  >
                    <span className="font-mono text-cyan-300 font-semibold">
                      {meta.symbol} ({meta.mathematicalSymbol}) — {meta.name}
                    </span>
                    <span className="text-slate-400">
                      Precedence {meta.precedence} · {meta.associativity}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Step 4: Infix to Postfix via Shunting-Yard */}
      <section className="rounded-2xl glass-panel p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-cyan-300">
              Step 4 · Convert Infix Expression into Postfix Notation
            </div>
            <p className="text-sm text-slate-300 mt-1">
              Dijkstra&apos;s Shunting-yard algorithm processes tokens left-to-right using an operator
              stack so parentheses are eliminated without ambiguity.
            </p>
          </div>
          <div className="font-mono text-sm bg-cyan-500/12 border border-cyan-400/30 rounded-xl px-4 py-2 text-cyan-200 shrink-0">
            Postfix: {analysis.postfixExpression}
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full text-left font-mono text-xs tabular-nums">
            <thead>
              <tr className="bg-[#0b1126] text-slate-400 border-b border-white/10">
                <th className="py-2.5 px-3">Step</th>
                <th className="py-2.5 px-3">Token</th>
                <th className="py-2.5 px-3 font-sans">Shunting-Yard Action</th>
                <th className="py-2.5 px-3">Operator Stack</th>
                <th className="py-2.5 px-3">Output Queue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {analysis.shuntingYardSteps.map((step) => (
                <tr key={step.stepNumber} className="hover:bg-white/[0.02]">
                  <td className="py-2.5 px-3 text-slate-400">{step.stepNumber}</td>
                  <td className="py-2.5 px-3 text-cyan-300 font-semibold">{step.token}</td>
                  <td className="py-2.5 px-3 font-sans text-slate-300">{step.action}</td>
                  <td className="py-2.5 px-3 text-violet-300">
                    [{step.operatorStack.join(' ')}]
                  </td>
                  <td className="py-2.5 px-3 text-emerald-300">
                    {step.outputQueue.join(' ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Step 5 & Step 6: Combinations + Row-by-row evaluator */}
      <section className="rounded-2xl glass-panel p-6 space-y-4">
        <div>
          <div className="text-xs font-semibold text-cyan-300">
            Step 5 &amp; Step 6 · Generate 2ⁿ Truth Combinations &amp; Evaluate Each Row
          </div>
          <p className="text-sm text-slate-300 mt-1">
            With n = {analysis.variables.length} variables, there are 2^{analysis.variables.length}{' '}
            = {analysis.totalRows} possible assignments. Select any row below to inspect its
            intermediate sub-expression values.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {analysis.rows.slice(0, 32).map((row, idx) => (
            <button
              key={row.rowIndex}
              type="button"
              onClick={() => setSelectedRowIdx(idx)}
              className={`px-3 py-1.5 rounded-lg font-mono text-xs border transition-colors cursor-pointer tabular-nums ${
                safeRowIdx === idx
                  ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200 font-semibold'
                  : 'bg-[#080d1d] border-white/10 text-slate-300 hover:border-white/25'
              }`}
            >
              Row {row.rowIndex}: {row.result ? 'T' : 'F'}
            </button>
          ))}
          {analysis.rows.length > 32 && (
            <span className="text-xs text-slate-400 self-center">
              Showing first 32 of {analysis.rows.length} rows
            </span>
          )}
        </div>

        {activeRow && (
          <div className="rounded-xl glass-surface-subtle p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
              <div className="font-mono text-sm text-white">
                Row {activeRow.rowIndex} Assignment:{' '}
                <span className="text-cyan-300">
                  {analysis.variables
                    .map((v) => `${v} = ${activeRow.assignments[v] ? 'T' : 'F'}`)
                    .join(', ')}
                </span>
              </div>
              <div
                className={`font-mono text-sm font-bold ${
                  activeRow.result ? 'text-emerald-300' : 'text-rose-300'
                }`}
              >
                Final Result: {activeRow.result ? 'T (True)' : 'F (False)'}
              </div>
            </div>

            {analysis.intermediateColumns.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {analysis.intermediateColumns.map((col, idx) => {
                  const val = activeRow.intermediates[col.label];
                  return (
                    <div
                      key={col.id}
                      className="rounded-lg bg-[#080d1d] border border-white/10 px-3.5 py-2.5 flex items-center justify-between font-mono text-xs"
                    >
                      <span className="text-slate-300">
                        {idx + 1}. {col.label}
                      </span>
                      <span className={val ? 'text-emerald-300 font-bold' : 'text-rose-300 font-bold'}>
                        {val ? 'T' : 'F'}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-xs text-slate-400">
                Single-operator or atomic formula evaluates directly in one stack operation.
              </div>
            )}
          </div>
        )}
      </section>

      {/* Step 7: Final Classification */}
      <section className="rounded-2xl glass-panel p-6 space-y-2.5">
        <div className="text-xs font-semibold text-cyan-300">Step 7 · Classify the Formula</div>
        <div className="font-display text-xl font-bold text-white">
          Classification: {analysis.classification}
        </div>
        <p className="text-sm text-slate-300 leading-relaxed">
          {analysis.classificationExplanation}
        </p>
      </section>
    </div>
  );
};
