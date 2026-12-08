import React from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from 'chart.js';
import { Sparkles, Terminal, GitCompare, Trash2 } from 'lucide-react';
import { ActivePage, HistoryEntry } from '../types/logic';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

interface DashboardViewProps {
  history: HistoryEntry[];
  onLoadDemoSession: () => void;
  onClearHistory: () => void;
  onOpenHistoryEntry: (entry: HistoryEntry) => void;
  onNavigate: (page: ActivePage) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  history,
  onLoadDemoSession,
  onClearHistory,
  onOpenHistoryEntry,
  onNavigate,
}) => {
  const singleAnalyses = history.filter((h) => h.type === 'SINGLE');
  const equivalenceChecks = history.filter((h) => h.type === 'EQUIVALENCE');

  const tautologyCount = singleAnalyses.filter((h) => h.classification === 'TAUTOLOGY').length;
  const contradictionCount = singleAnalyses.filter(
    (h) => h.classification === 'CONTRADICTION'
  ).length;
  const contingencyCount = singleAnalyses.filter((h) => h.classification === 'CONTINGENCY').length;

  const totalTrueRows = singleAnalyses.reduce((acc, item) => acc + (item.trueCount ?? 0), 0);
  const totalFalseRows = singleAnalyses.reduce((acc, item) => acc + (item.falseCount ?? 0), 0);
  const hasDemoItems = history.some((h) => h.isDemo);

  const classificationData = {
    labels: ['Tautology', 'Contradiction', 'Contingency'],
    datasets: [
      {
        data: [tautologyCount, contradictionCount, contingencyCount],
        backgroundColor: [
          'rgba(52, 211, 153, 0.85)',
          'rgba(251, 113, 133, 0.85)',
          'rgba(34, 211, 238, 0.85)',
        ],
        borderColor: ['#10b981', '#f43f5e', '#06b6d4'],
        borderWidth: 1.5,
      },
    ],
  };

  const distributionData = {
    labels: ['True Outcomes (T)', 'False Outcomes (F)'],
    datasets: [
      {
        label: 'Evaluated Truth Rows',
        data: [totalTrueRows, totalFalseRows],
        backgroundColor: ['rgba(52, 211, 153, 0.78)', 'rgba(251, 113, 133, 0.78)'],
        borderColor: ['#10b981', '#f43f5e'],
        borderWidth: 1.5,
        borderRadius: 8,
      },
    ],
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '64%',
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          color: '#cbd5e1',
          padding: 14,
          font: { family: "'DM Sans', sans-serif", size: 12 },
        },
      },
    },
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      x: {
        ticks: { color: '#cbd5e1', font: { family: "'DM Sans', sans-serif", size: 12 } },
        grid: { color: 'rgba(148, 163, 184, 0.08)' },
      },
      y: {
        beginAtZero: true,
        ticks: { color: '#94a3b8', precision: 0 },
        grid: { color: 'rgba(148, 163, 184, 0.1)' },
      },
    },
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <div className="text-xs text-cyan-300 font-medium mb-1">
            Session Analytics &amp; Visualization
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Analysis Dashboard
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Metrics below reflect real expressions analysed in this session.
            {hasDemoItems ? ' Entries marked "(Demo Data)" were loaded via Demonstration Sample.' : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onLoadDemoSession}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-500/18 hover:bg-violet-500/28 border border-violet-400/35 text-violet-100 text-xs font-medium cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4 text-violet-300" />
            <span>Load Demonstration Sample</span>
          </button>

          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-rose-500/15 border border-white/12 hover:border-rose-400/30 text-slate-300 hover:text-rose-200 text-xs font-medium cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-4 h-4" />
              <span>Reset Session</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          {
            label: 'Total Expressions Analysed',
            value: singleAnalyses.length,
            accent: 'text-white',
          },
          { label: 'Total Tautologies', value: tautologyCount, accent: 'text-emerald-300' },
          { label: 'Total Contradictions', value: contradictionCount, accent: 'text-rose-300' },
          { label: 'Total Contingencies', value: contingencyCount, accent: 'text-cyan-300' },
          { label: 'Equivalence Checks', value: equivalenceChecks.length, accent: 'text-violet-300' },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-2xl glass-panel p-5 space-y-1.5">
            <div className="text-xs text-slate-400">{kpi.label}</div>
            <div className={`font-mono text-3xl font-bold tabular-nums ${kpi.accent}`}>
              {kpi.value}
            </div>
          </div>
        ))}
      </section>

      {history.length === 0 ? (
        <section className="rounded-2xl glass-panel p-10 text-center space-y-4">
          <h2 className="font-display text-xl font-semibold text-white">
            No Session Analyses Recorded Yet
          </h2>
          <p className="text-sm text-slate-400 max-w-lg mx-auto">
            Analyse expressions in the Expression Input or Equivalence Checker modules to populate
            live Chart.js analytics, or load the labeled Demonstration Sample to preview charts.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('input')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-semibold text-sm cursor-pointer"
            >
              <Terminal className="w-4 h-4" />
              <span>Analyse Expression</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('equivalence')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.06] border border-white/15 text-white font-medium text-sm cursor-pointer"
            >
              <GitCompare className="w-4 h-4" />
              <span>Check Equivalence</span>
            </button>
          </div>
        </section>
      ) : (
        <>
          {/* Charts Grid */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl glass-panel p-6 space-y-4">
              <div>
                <h2 className="font-display text-base font-semibold text-white">
                  Tautology vs Contradiction vs Contingency
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Formula classification breakdown across {singleAnalyses.length} expression(s)
                </p>
              </div>
              <div className="h-64">
                {singleAnalyses.length > 0 ? (
                  <Doughnut data={classificationData} options={doughnutOptions} />
                ) : (
                  <div className="h-full flex items-center justify-center text-sm text-slate-400">
                    Analyse at least one single expression to view classification breakdown.
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-2xl glass-panel p-6 space-y-4">
              <div>
                <h2 className="font-display text-base font-semibold text-white">
                  True vs False Output Row Distribution
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Aggregate truth outcomes across {totalTrueRows + totalFalseRows} evaluated rows
                </p>
              </div>
              <div className="h-64">
                {totalTrueRows + totalFalseRows > 0 ? (
                  <Bar data={distributionData} options={barOptions} />
                ) : (
                  <div className="h-full flex items-center justify-center text-sm text-slate-400">
                    No evaluated truth table rows yet.
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Recent Session History */}
          <section className="rounded-2xl glass-panel overflow-hidden">
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-white">
                Recent Expression Analysis History
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('history')}
                className="text-xs font-medium text-cyan-300 hover:text-cyan-200 cursor-pointer"
              >
                Open Full History
              </button>
            </div>

            <div className="divide-y divide-white/[0.06]">
              {history.slice(0, 8).map((entry) => (
                <div
                  key={entry.id}
                  className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 hover:bg-white/[0.02]"
                >
                  <div className="space-y-0.5">
                    <div className="font-mono text-sm text-white">
                      {entry.type === 'SINGLE'
                        ? entry.expression
                        : `${entry.expression}  ≡?  ${entry.secondaryExpression}`}
                      {entry.isDemo && (
                        <span className="ml-2 font-sans text-xs text-violet-300">(Demo Data)</span>
                      )}
                    </div>
                    <div className="text-xs text-slate-400">
                      {entry.type === 'SINGLE'
                        ? `${entry.classification} · ${entry.totalRows} rows`
                        : `${entry.isEquivalent ? 'EQUIVALENT' : 'NOT EQUIVALENT'} · ${
                            entry.totalRows
                          } rows`}
                      <span className="mx-2" aria-hidden="true">·</span>
                      <span>{new Date(entry.timestamp).toLocaleTimeString()}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenHistoryEntry(entry)}
                    className="self-start sm:self-auto px-3.5 py-1.5 rounded-lg bg-white/[0.06] hover:bg-cyan-500/20 border border-white/10 text-xs text-cyan-200 cursor-pointer"
                  >
                    Inspect
                  </button>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
};
