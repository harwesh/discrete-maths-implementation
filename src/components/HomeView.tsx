import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Table2,
  GitCompare,
  Cpu,
  Layers,
  CheckCircle2,
  ListChecks,
  GraduationCap,
} from 'lucide-react';
import { ActivePage } from '../types/logic';
import { CAPSTONE_METADATA } from '../data/presets';

interface HomeViewProps {
  onNavigate: (page: ActivePage) => void;
  onLoadExpression: (expr: string, targetPage: ActivePage) => void;
}

const ANIMATED_MATRIX_ROWS = [
  { p: 'T', q: 'T', notQ: 'F', impl: 'T', bicond: 'T' },
  { p: 'T', q: 'F', notQ: 'T', impl: 'F', bicond: 'F' },
  { p: 'F', q: 'T', notQ: 'F', impl: 'T', bicond: 'F' },
  { p: 'F', q: 'F', notQ: 'T', impl: 'T', bicond: 'T' },
];

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate, onLoadExpression }) => {
  const [highlightedRow, setHighlightedRow] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHighlightedRow((prev) => (prev + 1) % ANIMATED_MATRIX_ROWS.length);
    }, 1800);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="space-y-10 pb-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-2xl glass-panel p-7 md:p-10">
        {/* Subtle mathematical logic symbols backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-6 -top-8 grid grid-cols-3 gap-5 opacity-[0.06] font-mono text-5xl text-cyan-200 select-none"
        >
          <span>¬</span>
          <span>∧</span>
          <span>∨</span>
          <span>→</span>
          <span>↔</span>
          <span>∀</span>
          <span>∃</span>
          <span>≡</span>
          <span>⊢</span>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-stretch relative z-10">
          <div className="xl:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-cyan-300 font-medium">
                <span>{CAPSTONE_METADATA.courseName}</span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span>Course Code {CAPSTONE_METADATA.courseCode}</span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span>Capstone Project</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-bold tracking-tight text-white leading-[1.15] text-balance">
                Automated Truth Table Generation and Logical Expression Analysis
              </h1>

              <p className="text-slate-300 text-base leading-relaxed max-w-2xl">
                An interactive computational engine for propositional logic. Enter any well-formed
                formula to tokenize operators, convert infix notation to postfix via the
                Shunting-yard algorithm, enumerate all 2ⁿ truth combinations, classify formulas, and
                verify logical equivalence.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('input')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-semibold text-sm transition-all duration-150 shadow-lg shadow-cyan-500/20 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Start Analysing</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onLoadExpression('p | q & ~r', 'truth-table')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-indigo-300/20 text-white font-medium text-sm transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Table2 className="w-4 h-4 text-cyan-300" />
                <span>Generate Truth Table</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('equivalence')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-violet-500/15 hover:bg-violet-500/25 border border-violet-400/30 text-violet-100 font-medium text-sm transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <GitCompare className="w-4 h-4 text-violet-300" />
                <span>Logical Equivalence Checker</span>
              </button>
            </div>
          </div>

          {/* Animated Truth-Value Live Preview Matrix */}
          <div className="xl:col-span-5 flex flex-col justify-between rounded-xl glass-surface-subtle p-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
              <div>
                <div className="text-xs text-slate-400">Live Evaluation Matrix</div>
                <div className="font-mono text-sm text-cyan-200 mt-0.5">
                  p → q &nbsp;·&nbsp; p ↔ q
                </div>
              </div>
              <span className="font-mono text-xs text-violet-300">2² = 4 rows</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-center font-mono text-sm tabular-nums">
                <thead>
                  <tr className="text-xs text-slate-400 border-b border-white/10">
                    <th className="py-2 px-2">p</th>
                    <th className="py-2 px-2">q</th>
                    <th className="py-2 px-2">~q</th>
                    <th className="py-2 px-2 text-cyan-300">p → q</th>
                    <th className="py-2 px-2 text-violet-300">p ↔ q</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {ANIMATED_MATRIX_ROWS.map((row, idx) => {
                    const active = idx === highlightedRow;
                    return (
                      <tr
                        key={idx}
                        onClick={() => setHighlightedRow(idx)}
                        className={`cursor-pointer transition-colors duration-200 ${
                          active ? 'bg-cyan-500/12' : 'hover:bg-white/[0.03]'
                        }`}
                      >
                        <td className="py-2.5 px-2 text-slate-200">{row.p}</td>
                        <td className="py-2.5 px-2 text-slate-200">{row.q}</td>
                        <td className="py-2.5 px-2 text-slate-400">{row.notQ}</td>
                        <td
                          className={`py-2.5 px-2 font-semibold ${
                            row.impl === 'T' ? 'text-emerald-300' : 'text-rose-300'
                          }`}
                        >
                          {row.impl}
                        </td>
                        <td
                          className={`py-2.5 px-2 font-semibold ${
                            row.bicond === 'T' ? 'text-emerald-300' : 'text-rose-300'
                          }`}
                        >
                          {row.bicond}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
              <span>Active evaluation row {highlightedRow + 1} of 4</span>
              <span className="font-mono text-cyan-300">
                p={ANIMATED_MATRIX_ROWS[highlightedRow].p}, q={ANIMATED_MATRIX_ROWS[highlightedRow].q}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Features & Objectives */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl glass-panel p-6 md:p-7 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-cyan-500/15 border border-cyan-400/25 flex items-center justify-center text-cyan-300">
              <ListChecks className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-white">Project Objectives</h2>
              <p className="text-xs text-slate-400">Core discrete mathematics milestones</p>
            </div>
          </div>

          <ul className="space-y-3 text-sm text-slate-300">
            {[
              'Parse plain-text propositional formulas with full validation and variable extraction.',
              'Convert infix expressions into Reverse Polish Notation via the Shunting-yard algorithm.',
              'Generate complete 2ⁿ truth tables supporting up to 8 unique propositional variables.',
              'Classify formulas mathematically into Tautology, Contradiction, or Contingency.',
              'Compare two expressions across unified variable domains to prove or refute equivalence.',
            ].map((obj, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl glass-panel p-6 md:p-7 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-violet-500/15 border border-violet-400/25 flex items-center justify-center text-violet-300">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-white">Main Platform Features</h2>
              <p className="text-xs text-slate-400">Interactive tools built for verification</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {[
              {
                title: 'Shunting-Yard Parser',
                desc: 'Full precedence (~, &, |, →, ↔) and right-associative implication.',
                page: 'input' as ActivePage,
              },
              {
                title: 'Step-by-Step Solver',
                desc: '7-stage pedagogical breakdown of stack, queue, and row evaluation.',
                page: 'solver' as ActivePage,
              },
              {
                title: 'Equivalence Verifier',
                desc: 'Side-by-side comparison with counterexample row detection.',
                page: 'equivalence' as ActivePage,
              },
              {
                title: 'CSV & PDF Reporting',
                desc: 'Exportable truth tables, session charts, and persistent history.',
                page: 'history' as ActivePage,
              },
            ].map((feat) => (
              <button
                key={feat.title}
                type="button"
                onClick={() => onNavigate(feat.page)}
                className="text-left rounded-xl glass-surface-subtle p-4 hover:border-cyan-400/35 hover:bg-white/[0.05] transition-all duration-150 cursor-pointer"
              >
                <div className="font-display font-semibold text-sm text-white mb-1">
                  {feat.title}
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{feat.desc}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* How the System Works */}
      <section className="rounded-2xl glass-panel p-6 md:p-7 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-500/15 border border-blue-400/25 flex items-center justify-center text-blue-300">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-white">How the System Works</h2>
            <p className="text-xs text-slate-400">Four-stage computational pipeline</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              step: '01. Tokenize & Validate',
              detail:
                'Lexes variables, parentheses, and logical connectives while catching syntax errors before execution.',
            },
            {
              step: '02. Shunting-Yard',
              detail:
                'Applies operator precedence and associativity rules to transform infix formulas into unambiguous postfix.',
            },
            {
              step: '03. Stack Evaluation',
              detail:
                'Generates all 2ⁿ combinations and evaluates each row using a deterministic postfix operand stack.',
            },
            {
              step: '04. Classify & Compare',
              detail:
                'Determines Tautology, Contradiction, or Contingency, or compares outputs for equivalence.',
            },
          ].map((item) => (
            <div key={item.step} className="rounded-xl glass-surface-subtle p-4 space-y-2">
              <div className="font-display font-semibold text-sm text-cyan-300">{item.step}</div>
              <p className="text-xs text-slate-300 leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Project Team Information */}
      <section className="rounded-2xl glass-panel p-6 md:p-7">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs text-violet-300 font-medium">
              <GraduationCap className="w-4 h-4" />
              <span>Academic Submission Details</span>
            </div>
            <h2 className="font-display text-lg font-semibold text-white">
              {CAPSTONE_METADATA.courseName} ({CAPSTONE_METADATA.courseCode})
            </h2>
            <p className="text-sm text-slate-400">
              Capstone evaluation build demonstrating algorithmic propositional logic processing.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 shrink-0">
            <div className="rounded-xl glass-surface-subtle px-5 py-3.5">
              <div className="text-xs text-slate-400 mb-1">Submitted By</div>
              <div className="font-display font-semibold text-sm text-white">
                1. {CAPSTONE_METADATA.students[0]}
              </div>
              <div className="font-display font-semibold text-sm text-white">
                2. {CAPSTONE_METADATA.students[1]}
              </div>
            </div>

            <div className="rounded-xl glass-surface-subtle px-5 py-3.5">
              <div className="text-xs text-slate-400 mb-1">Project Supervisor</div>
              <div className="font-display font-semibold text-sm text-cyan-200">
                {CAPSTONE_METADATA.supervisor}
              </div>
              <div className="text-xs text-slate-400 mt-1">Department of Mathematics & CS</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
