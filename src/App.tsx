import { useState, useCallback } from 'react';
import { Menu, Sigma } from 'lucide-react';
import { ActivePage, AnalysisResult, EquivalenceResult, HistoryEntry } from './types/logic';
import {
  analyzeExpression,
  checkLogicalEquivalence,
  LogicSyntaxError,
} from './engine/logicEngine';
import {
  addEquivalenceToHistory,
  addSingleAnalysisToHistory,
  appendDemoSessionData,
  clearAllHistory,
  deleteHistoryItem,
  loadHistory,
} from './utils/storage';
import { Sidebar } from './components/Sidebar';
import { HomeView } from './components/HomeView';
import { ExpressionWorkspace } from './components/ExpressionWorkspace';
import { TruthTableView } from './components/TruthTableView';
import { LogicalAnalysisView } from './components/LogicalAnalysisView';
import { EquivalenceCheckerView } from './components/EquivalenceCheckerView';
import { StepByStepSolverView } from './components/StepByStepSolverView';
import { ExampleLibraryView } from './components/ExampleLibraryView';
import { DashboardView } from './components/DashboardView';
import { HistoryView } from './components/HistoryView';
import { AboutProjectView } from './components/AboutProjectView';

const DEFAULT_EXPRESSION = 'p | q & ~r';
const DEFAULT_EQ_1 = '~(p & q)';
const DEFAULT_EQ_2 = '~p | ~q';

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Single expression state
  const [expression, setExpression] = useState<string>(DEFAULT_EXPRESSION);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(() => {
    try {
      return analyzeExpression(DEFAULT_EXPRESSION);
    } catch {
      return null;
    }
  });
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  // Equivalence checker state
  const [eqExpr1, setEqExpr1] = useState<string>(DEFAULT_EQ_1);
  const [eqExpr2, setEqExpr2] = useState<string>(DEFAULT_EQ_2);
  const [equivalenceResult, setEquivalenceResult] = useState<EquivalenceResult | null>(() => {
    try {
      return checkLogicalEquivalence(DEFAULT_EQ_1, DEFAULT_EQ_2);
    } catch {
      return null;
    }
  });
  const [equivalenceError, setEquivalenceError] = useState<string | null>(null);

  // Persistent localStorage history (starts clean with real session entries)
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());

  const handleAnalyzeExpression = useCallback(
    (overrideExpr?: string, navigateTo?: ActivePage) => {
      const targetExpr = overrideExpr !== undefined ? overrideExpr : expression;
      if (overrideExpr !== undefined) {
        setExpression(overrideExpr);
      }

      try {
        const result = analyzeExpression(targetExpr);
        setAnalysis(result);
        setAnalysisError(null);
        setHistory(addSingleAnalysisToHistory(result));
        if (navigateTo) {
          setActivePage(navigateTo);
        }
      } catch (err) {
        const message =
          err instanceof LogicSyntaxError || err instanceof Error
            ? err.message
            : 'Unable to parse the entered expression.';
        setAnalysisError(message);
      }
    },
    [expression]
  );

  const handleCheckEquivalence = useCallback(
    (override1?: string, override2?: string) => {
      const target1 = override1 !== undefined ? override1 : eqExpr1;
      const target2 = override2 !== undefined ? override2 : eqExpr2;
      if (override1 !== undefined) setEqExpr1(override1);
      if (override2 !== undefined) setEqExpr2(override2);

      try {
        const result = checkLogicalEquivalence(target1, target2);
        setEquivalenceResult(result);
        setEquivalenceError(null);
        setHistory(addEquivalenceToHistory(result));
      } catch (err) {
        const message =
          err instanceof LogicSyntaxError || err instanceof Error
            ? err.message
            : 'Unable to compare the entered expressions.';
        setEquivalenceError(message);
      }
    },
    [eqExpr1, eqExpr2]
  );

  const handleSelectExample = (expr: string, targetPage: ActivePage = 'truth-table') => {
    handleAnalyzeExpression(expr, targetPage);
  };

  const handleSelectEquivalencePreset = (e1: string, e2: string) => {
    handleCheckEquivalence(e1, e2);
    setActivePage('equivalence');
  };

  const handleViewHistoryEntry = (entry: HistoryEntry) => {
    if (entry.type === 'SINGLE' && entry.analysis) {
      setExpression(entry.analysis.normalizedExpression);
      setAnalysis(entry.analysis);
      setAnalysisError(null);
      setActivePage('truth-table');
    } else if (entry.type === 'EQUIVALENCE' && entry.equivalence) {
      setEqExpr1(entry.equivalence.expr1.normalizedExpression);
      setEqExpr2(entry.equivalence.expr2.normalizedExpression);
      setEquivalenceResult(entry.equivalence);
      setEquivalenceError(null);
      setActivePage('equivalence');
    }
  };

  const handleDeleteHistoryEntry = (id: string) => {
    setHistory(deleteHistoryItem(id));
  };

  const handleClearHistory = () => {
    setHistory(clearAllHistory());
  };

  const handleLoadDemoSession = () => {
    setHistory(appendDemoSessionData());
  };

  return (
    <div className="min-h-screen logic-canvas-bg text-slate-100 flex">
      {/* Navigation Sidebar */}
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        historyCount={history.length}
        activeExpression={analysis?.normalizedExpression || expression}
      />

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-[#090e21]/90 backdrop-blur-md border-b border-indigo-400/15 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-lg text-slate-200 hover:bg-white/5"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => setActivePage('home')}
            className="flex items-center gap-2 font-display font-bold text-sm text-white"
          >
            <Sigma className="w-4 h-4 text-cyan-300" />
            <span>LogicEngine</span>
          </button>

          <span className="text-xs font-mono text-slate-400">UBA0422</span>
        </header>

        <main className="flex-1 w-full max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 lg:pt-8">
          {activePage === 'home' && (
            <HomeView
              onNavigate={setActivePage}
              onLoadExpression={(expr, target) => handleAnalyzeExpression(expr, target)}
            />
          )}

          {activePage === 'input' && (
            <ExpressionWorkspace
              expression={expression}
              onExpressionChange={(val) => {
                setExpression(val);
                if (analysisError) setAnalysisError(null);
              }}
              onAnalyze={(expr) => handleAnalyzeExpression(expr)}
              analysis={analysis}
              error={analysisError}
              onNavigate={setActivePage}
            />
          )}

          {activePage === 'truth-table' && (
            <TruthTableView
              expression={expression}
              onExpressionChange={(val) => {
                setExpression(val);
                if (analysisError) setAnalysisError(null);
              }}
              onAnalyze={(expr) => handleAnalyzeExpression(expr)}
              analysis={analysis}
              error={analysisError}
              onNavigate={setActivePage}
            />
          )}

          {activePage === 'analysis' && (
            <LogicalAnalysisView analysis={analysis} onNavigate={setActivePage} />
          )}

          {activePage === 'equivalence' && (
            <EquivalenceCheckerView
              expr1={eqExpr1}
              expr2={eqExpr2}
              onExpr1Change={(val) => {
                setEqExpr1(val);
                if (equivalenceError) setEquivalenceError(null);
              }}
              onExpr2Change={(val) => {
                setEqExpr2(val);
                if (equivalenceError) setEquivalenceError(null);
              }}
              onCheckEquivalence={(e1, e2) => handleCheckEquivalence(e1, e2)}
              equivalenceResult={equivalenceResult}
              error={equivalenceError}
            />
          )}

          {activePage === 'solver' && (
            <StepByStepSolverView analysis={analysis} onNavigate={setActivePage} />
          )}

          {activePage === 'examples' && (
            <ExampleLibraryView
              onSelectExample={handleSelectExample}
              onSelectEquivalencePreset={handleSelectEquivalencePreset}
            />
          )}

          {activePage === 'dashboard' && (
            <DashboardView
              history={history}
              onLoadDemoSession={handleLoadDemoSession}
              onClearHistory={handleClearHistory}
              onOpenHistoryEntry={handleViewHistoryEntry}
              onNavigate={setActivePage}
            />
          )}

          {activePage === 'history' && (
            <HistoryView
              history={history}
              onViewEntry={handleViewHistoryEntry}
              onDeleteEntry={handleDeleteHistoryEntry}
              onClearHistory={handleClearHistory}
            />
          )}

          {activePage === 'about' && <AboutProjectView />}
        </main>
      </div>
    </div>
  );
}
