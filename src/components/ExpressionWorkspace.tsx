import React, { useRef } from 'react';
import {
  Play,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Table2,
  ShieldCheck,
  ListOrdered,
  ArrowRight,
} from 'lucide-react';
import { AnalysisResult, ActivePage } from '../types/logic';
import { OPERATOR_PRECEDENCE_LIST } from '../engine/logicEngine';

interface ExpressionWorkspaceProps {
  expression: string;
  onExpressionChange: (value: string) => void;
  onAnalyze: (expr?: string) => void;
  analysis: AnalysisResult | null;
  error: string | null;
  onNavigate: (page: ActivePage) => void;
}

const OPERATOR_BUTTONS = [
  { label: 'NOT', symbol: '~', insert: '~' },
  { label: 'AND', symbol: '&', insert: ' & ' },
  { label: 'OR', symbol: '|', insert: ' | ' },
  { label: 'IMPLIES', symbol: '->', insert: ' -> ' },
  { label: 'BICONDITIONAL', symbol: '<->', insert: ' <-> ' },
  { label: 'LEFT PAREN', symbol: '(', insert: '(' },
  { label: 'RIGHT PAREN', symbol: ')', insert: ')' },
];

const QUICK_EXAMPLES = [
  'p | q & ~r',
  'p -> q',
  'p <-> q',
  'p & ~p',
  'p | ~p',
  '(p -> q) & (q -> r) -> (p -> r)',
];

export const ExpressionWorkspace: React.FC<ExpressionWorkspaceProps> = ({
  expression,
  onExpressionChange,
  onAnalyze,
  analysis,
  error,
  onNavigate,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const insertToken = (snippet: string) => {
    const el = inputRef.current;
    if (!el) {
      onExpressionChange(expression + snippet);
      return;
    }
    const start = el.selectionStart ?? expression.length;
    const end = el.selectionEnd ?? expression.length;
    const next = expression.slice(0, start) + snippet + expression.slice(end);
    onExpressionChange(next);
    window.requestAnimationFrame(() => {
      el.focus();
      const cursor = start + snippet.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAnalyze(expression);
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <div className="text-xs text-cyan-300 font-medium mb-1">
            Expression Input & Shunting-Yard Parser
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Logical Expression Input &amp; Module 1 Parser
          </h1>
        </div>

        {analysis && !error && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('truth-table')}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 text-cyan-200 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              <Table2 className="w-3.5 h-3.5" />
              <span>View Truth Table</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('analysis')}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-violet-500/15 hover:bg-violet-500/25 border border-violet-400/30 text-violet-200 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Classification</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('solver')}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/15 text-slate-200 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
            >
              <ListOrdered className="w-3.5 h-3.5" />
              <span>Step-by-Step</span>
            </button>
          </div>
        )}
      </div>

      {/* Expression Input Card */}
      <section className="rounded-2xl glass-panel p-6 space-y-5">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <label htmlFor="logic-expr-input" className="text-sm font-medium text-slate-200">
              Propositional Logic Formula
            </label>
            <span className="text-xs text-slate-400">
              Variables: letters (p, q, r...) &nbsp;·&nbsp; Operators: ~, &amp;, |, -&gt;, &lt;-&gt;
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              ref={inputRef}
              id="logic-expr-input"
              type="text"
              value={expression}
              onChange={(e) => onExpressionChange(e.target.value)}
              placeholder="e.g. p | q & ~r"
              spellCheck={false}
              autoComplete="off"
              className="flex-1 px-4 py-3.5 rounded-xl bg-[#070b18]/90 border border-indigo-400/25 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/25 font-mono text-base text-white placeholder:text-slate-500"
            />
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onExpressionChange('')}
                className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/12 text-slate-300 hover:text-white text-sm font-medium transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Clear</span>
              </button>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-semibold text-sm transition-all shadow-lg shadow-cyan-500/20 cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Generate</span>
              </button>
            </div>
          </div>
        </form>

        {/* Validation Error Alert */}
        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl bg-rose-500/12 border border-rose-400/30 px-4 py-3.5 text-sm text-rose-200"
          >
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-rose-100">Syntax Validation Error</div>
              <div className="text-rose-200/90 mt-0.5">{error}</div>
            </div>
          </div>
        )}

        {/* Clickable Operator Buttons */}
        <div className="space-y-2.5">
          <div className="text-xs font-medium text-slate-400">Insert Logical Operators</div>
          <div className="flex flex-wrap gap-2">
            {OPERATOR_BUTTONS.map((btn) => (
              <button
                key={btn.label}
                type="button"
                onClick={() => insertToken(btn.insert)}
                className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white/[0.05] hover:bg-cyan-500/15 border border-indigo-300/15 hover:border-cyan-400/35 text-sm text-slate-200 hover:text-cyan-100 transition-all duration-150 cursor-pointer whitespace-nowrap"
              >
                <span className="text-xs text-slate-400">{btn.label}</span>
                <span className="font-mono font-semibold text-cyan-300">({btn.symbol})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Example Expressions */}
        <div className="space-y-2.5 pt-2 border-t border-white/10">
          <div className="text-xs font-medium text-slate-400">Quick Example Expressions</div>
          <div className="flex flex-wrap gap-2">
            {QUICK_EXAMPLES.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => {
                  onExpressionChange(ex);
                  onAnalyze(ex);
                }}
                className="px-3.5 py-2 rounded-lg bg-[#080d1d] hover:bg-violet-500/15 border border-indigo-400/20 hover:border-violet-400/40 font-mono text-xs text-slate-200 hover:text-violet-100 transition-colors cursor-pointer whitespace-nowrap"
              >
                {ex}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Module 1: Expression Parser Output */}
      {analysis && !error && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Parser Telemetry & Shunting-Yard Output */}
          <section className="lg:col-span-7 rounded-2xl glass-panel p-6 space-y-5">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-white">
                  Module 1: Shunting-Yard Expression Parser
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Tokenization, operator associativity, and infix-to-postfix conversion
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300">
                <CheckCircle2 className="w-4 h-4" />
                <span>Valid Syntax</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl glass-surface-subtle p-4 space-y-1.5">
                <div className="text-xs text-slate-400">Original Expression (Normalized)</div>
                <div className="font-mono text-base font-semibold text-white break-all">
                  {analysis.normalizedExpression}
                </div>
              </div>

              <div className="rounded-xl glass-surface-subtle p-4 space-y-1.5">
                <div className="text-xs text-slate-400">Postfix Expression (RPN)</div>
                <div className="font-mono text-base font-semibold text-cyan-300 break-all">
                  {analysis.postfixExpression}
                </div>
              </div>

              <div className="rounded-xl glass-surface-subtle p-4 space-y-1.5">
                <div className="text-xs text-slate-400">Identified Variables (n = {analysis.variables.length})</div>
                <div className="font-mono text-sm text-violet-200">
                  {analysis.variables.join(', ')} &nbsp;·&nbsp; 2^{analysis.variables.length} ={' '}
                  {analysis.totalRows} rows
                </div>
              </div>

              <div className="rounded-xl glass-surface-subtle p-4 space-y-1.5">
                <div className="text-xs text-slate-400">Parsing Status</div>
                <div className="text-sm font-medium text-emerald-300">
                  Parsed {analysis.tokens.length} tokens into {analysis.postfixTokens.length} postfix
                  symbols
                </div>
              </div>
            </div>

            {/* Token Stream */}
            <div className="space-y-2">
              <div className="text-xs font-medium text-slate-400">Tokenized Infix Sequence</div>
              <div className="flex flex-wrap gap-2">
                {analysis.tokens.map((tok, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg bg-[#080d1d] border border-white/10 px-2.5 py-1.5 font-mono text-xs flex items-center gap-1.5"
                  >
                    <span className="text-white font-semibold">{tok.value}</span>
                    <span className="text-[10px] text-slate-400">
                      {tok.type === 'VARIABLE'
                        ? 'VAR'
                        : tok.type === 'OPERATOR'
                        ? 'OP'
                        : 'PAREN'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => onNavigate('truth-table')}
                className="inline-flex items-center gap-2 text-sm font-medium text-cyan-300 hover:text-cyan-200 cursor-pointer"
              >
                <span>Inspect Full {analysis.totalRows}-Row Truth Table</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </section>

          {/* Operator Precedence Reference Table */}
          <section className="lg:col-span-5 rounded-2xl glass-panel p-6 space-y-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-white">
                Operator Precedence &amp; Associativity
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Applied by the Shunting-yard algorithm (highest to lowest)
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-slate-400 border-b border-white/10">
                    <th className="py-2.5 pr-2">Rank</th>
                    <th className="py-2.5 px-2">Operator</th>
                    <th className="py-2.5 px-2">Symbol</th>
                    <th className="py-2.5 pl-2">Associativity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {OPERATOR_PRECEDENCE_LIST.map((op, idx) => {
                    const isUsed = analysis.operatorsUsed.includes(op.symbol);
                    return (
                      <tr key={op.symbol} className={isUsed ? 'bg-cyan-500/8' : ''}>
                        <td className="py-2.5 pr-2 font-mono tabular-nums text-slate-300">
                          {idx + 1}
                        </td>
                        <td className="py-2.5 px-2 text-slate-200 font-medium">
                          {op.name}
                          {isUsed && (
                            <span className="ml-2 text-[11px] text-cyan-300">· used</span>
                          )}
                        </td>
                        <td className="py-2.5 px-2 font-mono text-cyan-300 font-semibold">
                          {op.symbol} ({op.mathematicalSymbol})
                        </td>
                        <td className="py-2.5 pl-2 text-slate-300">
                          {op.associativity === 'RIGHT' ? 'Right-to-Left' : 'Left-to-Right'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
