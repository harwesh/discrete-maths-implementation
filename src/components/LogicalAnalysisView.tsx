import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import {
  CheckCircle2,
  XCircle,
  Scale,
  Table2,
  ListOrdered,
  Download,
  FileText,
} from 'lucide-react';
import { AnalysisResult, ActivePage } from '../types/logic';
import { exportAnalysisToPDF, exportTruthTableToCSV } from '../utils/exportUtils';

ChartJS.register(ArcElement, Tooltip, Legend);

interface LogicalAnalysisViewProps {
  analysis: AnalysisResult | null;
  onNavigate: (page: ActivePage) => void;
}

export const LogicalAnalysisView: React.FC<LogicalAnalysisViewProps> = ({
  analysis,
  onNavigate,
}) => {
  if (!analysis) {
    return (
      <div className="rounded-2xl glass-panel p-10 text-center space-y-4">
        <h2 className="font-display text-xl font-semibold text-white">
          No Expression Analysed Yet
        </h2>
        <p className="text-sm text-slate-400 max-w-md mx-auto">
          Enter a propositional logic formula in the Expression Input module to classify it as a
          Tautology, Contradiction, or Contingency.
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

  const truePct = Math.round((analysis.trueCount / analysis.totalRows) * 1000) / 10;
  const falsePct = Math.round((analysis.falseCount / analysis.totalRows) * 1000) / 10;

  const badgeConfig = {
    TAUTOLOGY: {
      title: 'TAUTOLOGY',
      subtitle: 'Logically Valid · Always True',
      icon: CheckCircle2,
      borderClass: 'border-emerald-400/35',
      bgClass: 'bg-emerald-500/12',
      textClass: 'text-emerald-300',
    },
    CONTRADICTION: {
      title: 'CONTRADICTION',
      subtitle: 'Unsatisfiable · Always False',
      icon: XCircle,
      borderClass: 'border-rose-400/35',
      bgClass: 'bg-rose-500/12',
      textClass: 'text-rose-300',
    },
    CONTINGENCY: {
      title: 'CONTINGENCY',
      subtitle: 'Satisfiable · Mixed True & False',
      icon: Scale,
      borderClass: 'border-cyan-400/35',
      bgClass: 'bg-cyan-500/12',
      textClass: 'text-cyan-300',
    },
  }[analysis.classification];

  const ClassificationIcon = badgeConfig.icon;

  const chartData = {
    labels: ['True (T)', 'False (F)'],
    datasets: [
      {
        data: [analysis.trueCount, analysis.falseCount],
        backgroundColor: ['rgba(52, 211, 153, 0.85)', 'rgba(251, 113, 133, 0.85)'],
        borderColor: ['rgba(16, 185, 129, 1)', 'rgba(244, 63, 94, 1)'],
        borderWidth: 1.5,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '66%',
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          color: '#cbd5e1',
          padding: 16,
          font: { family: "'DM Sans', sans-serif", size: 12 },
        },
      },
    },
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <div className="text-xs text-cyan-300 font-medium mb-1">
            Module 3 · Semantic Formula Classification
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Logical Analysis
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => exportTruthTableToCSV(analysis, false)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/15 text-slate-200 text-xs font-medium cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4 text-cyan-300" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => exportAnalysisToPDF(analysis)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-500/20 hover:bg-violet-500/30 border border-violet-400/35 text-violet-100 text-xs font-medium cursor-pointer whitespace-nowrap"
          >
            <FileText className="w-4 h-4 text-violet-300" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {/* Primary Classification Hero Card */}
      <section className={`rounded-2xl glass-panel p-6 md:p-8 border ${badgeConfig.borderClass}`}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-5">
            <div className="flex items-start gap-4">
              <div
                className={`w-12 h-12 rounded-xl ${badgeConfig.bgClass} border ${badgeConfig.borderClass} flex items-center justify-center ${badgeConfig.textClass} shrink-0`}
              >
                <ClassificationIcon className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs text-slate-400">{badgeConfig.subtitle}</div>
                <h2 className={`font-display text-2xl sm:text-3xl font-bold ${badgeConfig.textClass}`}>
                  {badgeConfig.title}
                </h2>
              </div>
            </div>

            <div className="rounded-xl glass-surface-subtle p-4 space-y-1">
              <div className="text-xs text-slate-400">Analysed Expression</div>
              <div className="font-mono text-lg text-white font-semibold break-all">
                {analysis.normalizedExpression}
              </div>
              <div className="font-mono text-xs text-slate-400 pt-1">
                Postfix: <span className="text-cyan-300">{analysis.postfixExpression}</span>
              </div>
            </div>

            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              {analysis.classificationExplanation}
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('truth-table')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/15 text-sm font-medium text-white cursor-pointer"
              >
                <Table2 className="w-4 h-4 text-cyan-300" />
                <span>Inspect Truth Table</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('solver')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/15 text-sm font-medium text-white cursor-pointer"
              >
                <ListOrdered className="w-4 h-4 text-violet-300" />
                <span>Open Step-by-Step Solver</span>
              </button>
            </div>
          </div>

          {/* True / False Doughnut Chart */}
          <div className="lg:col-span-4 rounded-xl glass-surface-subtle p-5 flex flex-col items-center">
            <div className="text-xs font-medium text-slate-300 mb-3">
              Output Truth Distribution
            </div>
            <div className="w-full h-52">
              <Doughnut data={chartData} options={chartOptions} />
            </div>
          </div>
        </div>
      </section>

      {/* Quantitative Metrics Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl glass-panel p-5 space-y-1">
          <div className="text-xs text-slate-400">Total Truth Table Rows</div>
          <div className="font-mono text-2xl font-bold text-white tabular-nums">
            {analysis.totalRows}
          </div>
          <div className="text-xs text-slate-400 tabular-nums">
            2^{analysis.variables.length} combinations
          </div>
        </div>

        <div className="rounded-xl glass-panel p-5 space-y-1">
          <div className="text-xs text-slate-400">True Results (T)</div>
          <div className="font-mono text-2xl font-bold text-emerald-300 tabular-nums">
            {analysis.trueCount}
          </div>
          <div className="text-xs text-emerald-300/80 tabular-nums">{truePct}% of rows</div>
        </div>

        <div className="rounded-xl glass-panel p-5 space-y-1">
          <div className="text-xs text-slate-400">False Results (F)</div>
          <div className="font-mono text-2xl font-bold text-rose-300 tabular-nums">
            {analysis.falseCount}
          </div>
          <div className="text-xs text-rose-300/80 tabular-nums">{falsePct}% of rows</div>
        </div>

        <div className="rounded-xl glass-panel p-5 space-y-1">
          <div className="text-xs text-slate-400">Classification Result</div>
          <div className={`font-display text-xl font-bold ${badgeConfig.textClass}`}>
            {analysis.classification}
          </div>
          <div className="text-xs text-slate-400">
            Variables: {analysis.variables.join(', ')}
          </div>
        </div>
      </section>

      {/* Classification Definitions Reference */}
      <section className="rounded-2xl glass-panel p-6 space-y-4">
        <h3 className="font-display text-base font-semibold text-white">
          Propositional Classification Criteria
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div
            className={`rounded-xl glass-surface-subtle p-4 space-y-1.5 ${
              analysis.classification === 'TAUTOLOGY' ? 'border-emerald-400/40' : ''
            }`}
          >
            <div className="font-display font-semibold text-emerald-300">Tautology</div>
            <p className="text-xs text-slate-300 leading-relaxed">
              A compound proposition that is True for every possible truth-value assignment
              (Example: <span className="font-mono text-white">p | ~p</span>).
            </p>
          </div>
          <div
            className={`rounded-xl glass-surface-subtle p-4 space-y-1.5 ${
              analysis.classification === 'CONTRADICTION' ? 'border-rose-400/40' : ''
            }`}
          >
            <div className="font-display font-semibold text-rose-300">Contradiction</div>
            <p className="text-xs text-slate-300 leading-relaxed">
              A compound proposition that is False for every possible truth-value assignment
              (Example: <span className="font-mono text-white">p &amp; ~p</span>).
            </p>
          </div>
          <div
            className={`rounded-xl glass-surface-subtle p-4 space-y-1.5 ${
              analysis.classification === 'CONTINGENCY' ? 'border-cyan-400/40' : ''
            }`}
          >
            <div className="font-display font-semibold text-cyan-300">Contingency</div>
            <p className="text-xs text-slate-300 leading-relaxed">
              A formula that yields at least one True and at least one False outcome across its
              truth table (Example: <span className="font-mono text-white">p -&gt; q</span>).
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
