import { AnalysisResult, EquivalenceResult, HistoryEntry } from '../types/logic';
import { analyzeExpression, checkLogicalEquivalence } from '../engine/logicEngine';

const STORAGE_KEY = 'logic_capstone_history_v1';
const MAX_HISTORY_ITEMS = 60;

export function loadHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistory(entries: HistoryEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(0, MAX_HISTORY_ITEMS)));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function addSingleAnalysisToHistory(analysis: AnalysisResult): HistoryEntry[] {
  const current = loadHistory();
  const entry: HistoryEntry = {
    id: `single_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    type: 'SINGLE',
    expression: analysis.normalizedExpression,
    variables: analysis.variables,
    classification: analysis.classification,
    totalRows: analysis.totalRows,
    trueCount: analysis.trueCount,
    falseCount: analysis.falseCount,
    postfixExpression: analysis.postfixExpression,
    analysis,
    timestamp: analysis.timestamp,
    isDemo: false,
  };
  const updated = [entry, ...current].slice(0, MAX_HISTORY_ITEMS);
  saveHistory(updated);
  return updated;
}

export function addEquivalenceToHistory(equivalence: EquivalenceResult): HistoryEntry[] {
  const current = loadHistory();
  const entry: HistoryEntry = {
    id: `equiv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    type: 'EQUIVALENCE',
    expression: equivalence.expr1.normalizedExpression,
    secondaryExpression: equivalence.expr2.normalizedExpression,
    variables: equivalence.combinedVariables,
    isEquivalent: equivalence.isEquivalent,
    totalRows: equivalence.totalRows,
    equivalence,
    timestamp: equivalence.timestamp,
    isDemo: false,
  };
  const updated = [entry, ...current].slice(0, MAX_HISTORY_ITEMS);
  saveHistory(updated);
  return updated;
}

export function deleteHistoryItem(id: string): HistoryEntry[] {
  const updated = loadHistory().filter((item) => item.id !== id);
  saveHistory(updated);
  return updated;
}

export function clearAllHistory(): HistoryEntry[] {
  saveHistory([]);
  return [];
}

/**
 * Generates real mathematically computed demonstration entries (explicitly flagged isDemo: true)
 * when the user clicks "Load Demonstration Session" for charts/examiner review.
 */
export function appendDemoSessionData(): HistoryEntry[] {
  const demoExpressions = ['p | ~p', 'p & ~p', 'p -> q', 'p | q & ~r', '(p -> q) & (q -> r) -> (p -> r)'];
  const current = loadHistory();
  const newEntries: HistoryEntry[] = [];

  for (const expr of demoExpressions) {
    const analysis = analyzeExpression(expr);
    newEntries.push({
      id: `demo_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      type: 'SINGLE',
      expression: analysis.normalizedExpression,
      variables: analysis.variables,
      classification: analysis.classification,
      totalRows: analysis.totalRows,
      trueCount: analysis.trueCount,
      falseCount: analysis.falseCount,
      postfixExpression: analysis.postfixExpression,
      analysis,
      timestamp: new Date().toISOString(),
      isDemo: true,
    });
  }

  const eq = checkLogicalEquivalence('~(p & q)', '~p | ~q');
  newEntries.push({
    id: `demo_eq_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    type: 'EQUIVALENCE',
    expression: eq.expr1.normalizedExpression,
    secondaryExpression: eq.expr2.normalizedExpression,
    variables: eq.combinedVariables,
    isEquivalent: eq.isEquivalent,
    totalRows: eq.totalRows,
    equivalence: eq,
    timestamp: new Date().toISOString(),
    isDemo: true,
  });

  const updated = [...newEntries, ...current].slice(0, MAX_HISTORY_ITEMS);
  saveHistory(updated);
  return updated;
}
