export type LogicalOperator = '~' | '&' | '|' | '->' | '<->';

export type TokenType = 'VARIABLE' | 'OPERATOR' | 'LPAREN' | 'RPAREN';

export interface Token {
  type: TokenType;
  value: string;
  position: number;
}

export interface OperatorMeta {
  symbol: LogicalOperator;
  name: string;
  mathematicalSymbol: string;
  precedence: number;
  associativity: 'LEFT' | 'RIGHT';
  arity: 1 | 2;
  description: string;
}

export interface ShuntingYardStep {
  stepNumber: number;
  token: string;
  tokenType: TokenType;
  action: string;
  operatorStack: string[];
  outputQueue: string[];
}

export interface SubExpressionColumn {
  id: string;
  label: string;
}

export interface TruthTableRow {
  rowIndex: number;
  assignments: Record<string, boolean>;
  intermediates: Record<string, boolean>;
  result: boolean;
}

export type FormulaClassification = 'TAUTOLOGY' | 'CONTRADICTION' | 'CONTINGENCY';

export interface AnalysisResult {
  originalExpression: string;
  normalizedExpression: string;
  tokens: Token[];
  variables: string[];
  operatorsUsed: LogicalOperator[];
  postfixTokens: string[];
  postfixExpression: string;
  shuntingYardSteps: ShuntingYardStep[];
  intermediateColumns: SubExpressionColumn[];
  rows: TruthTableRow[];
  totalRows: number;
  trueCount: number;
  falseCount: number;
  classification: FormulaClassification;
  classificationExplanation: string;
  timestamp: string;
}

export interface EquivalenceRow {
  rowIndex: number;
  assignments: Record<string, boolean>;
  expr1Value: boolean;
  expr2Value: boolean;
  matches: boolean;
}

export interface EquivalenceResult {
  expr1: AnalysisResult;
  expr2: AnalysisResult;
  combinedVariables: string[];
  rows: EquivalenceRow[];
  totalRows: number;
  isEquivalent: boolean;
  differingRows: EquivalenceRow[];
  explanation: string;
  timestamp: string;
}

export interface HistoryEntry {
  id: string;
  type: 'SINGLE' | 'EQUIVALENCE';
  expression: string;
  secondaryExpression?: string;
  variables: string[];
  classification?: FormulaClassification;
  isEquivalent?: boolean;
  totalRows: number;
  trueCount?: number;
  falseCount?: number;
  postfixExpression?: string;
  analysis?: AnalysisResult;
  equivalence?: EquivalenceResult;
  timestamp: string;
  isDemo?: boolean;
}

export type ActivePage =
  | 'home'
  | 'input'
  | 'truth-table'
  | 'analysis'
  | 'equivalence'
  | 'solver'
  | 'examples'
  | 'dashboard'
  | 'history'
  | 'about';
