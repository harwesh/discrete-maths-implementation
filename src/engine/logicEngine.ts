import {
  AnalysisResult,
  EquivalenceResult,
  EquivalenceRow,
  FormulaClassification,
  LogicalOperator,
  OperatorMeta,
  ShuntingYardStep,
  SubExpressionColumn,
  Token,
  TruthTableRow,
} from '../types/logic';

export const MAX_VARIABLES = 8; // 2^8 = 256 rows max for smooth UI & PDF rendering

export const OPERATORS: Record<LogicalOperator, OperatorMeta> = {
  '~': {
    symbol: '~',
    name: 'Negation (NOT)',
    mathematicalSymbol: '¬',
    precedence: 5,
    associativity: 'RIGHT',
    arity: 1,
    description: 'Inverts the truth value of its operand (T becomes F, F becomes T).',
  },
  '&': {
    symbol: '&',
    name: 'Conjunction (AND)',
    mathematicalSymbol: '∧',
    precedence: 4,
    associativity: 'LEFT',
    arity: 2,
    description: 'True only when both operands are True.',
  },
  '|': {
    symbol: '|',
    name: 'Disjunction (OR)',
    mathematicalSymbol: '∨',
    precedence: 3,
    associativity: 'LEFT',
    arity: 2,
    description: 'True when at least one operand is True.',
  },
  '->': {
    symbol: '->',
    name: 'Implication (IF-THEN)',
    mathematicalSymbol: '→',
    precedence: 2,
    associativity: 'RIGHT',
    arity: 2,
    description: 'False only when the antecedent is True and the consequent is False.',
  },
  '<->': {
    symbol: '<->',
    name: 'Biconditional (IFF)',
    mathematicalSymbol: '↔',
    precedence: 1,
    associativity: 'LEFT',
    arity: 2,
    description: 'True when both operands share the exact same truth value.',
  },
};

export const OPERATOR_PRECEDENCE_LIST: OperatorMeta[] = [
  OPERATORS['~'],
  OPERATORS['&'],
  OPERATORS['|'],
  OPERATORS['->'],
  OPERATORS['<->'],
];

export function isOperator(val: string): val is LogicalOperator {
  return val === '~' || val === '&' || val === '|' || val === '->' || val === '<->';
}

export class LogicSyntaxError extends Error {
  position?: number;
  constructor(message: string, position?: number) {
    super(message);
    this.name = 'LogicSyntaxError';
    this.position = position;
  }
}

/**
 * Tokenizes a raw propositional logic string into canonical tokens.
 * Supports standard ASCII symbols (~, &, |, ->, <->) as well as Unicode/common variants (¬, !, ∧, &&, ∨, ||, →, =>, ↔, <=>).
 */
export function tokenizeExpression(rawInput: string): {
  tokens: Token[];
  normalizedExpression: string;
} {
  const input = rawInput.trim();
  if (!input) {
    throw new LogicSyntaxError('Please enter a logical expression to analyse.');
  }

  const tokens: Token[] = [];
  let i = 0;

  while (i < input.length) {
    const ch = input[i];

    // Skip whitespace
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    // Multi-character operators first
    if (input.startsWith('<->', i) || input.startsWith('<=>', i)) {
      tokens.push({ type: 'OPERATOR', value: '<->', position: i });
      i += 3;
      continue;
    }

    if (input.startsWith('->', i) || input.startsWith('=>', i)) {
      tokens.push({ type: 'OPERATOR', value: '->', position: i });
      i += 2;
      continue;
    }

    if (input.startsWith('&&', i)) {
      tokens.push({ type: 'OPERATOR', value: '&', position: i });
      i += 2;
      continue;
    }

    if (input.startsWith('||', i)) {
      tokens.push({ type: 'OPERATOR', value: '|', position: i });
      i += 2;
      continue;
    }

    // Single-character operators
    if (ch === '~' || ch === '!' || ch === '¬') {
      tokens.push({ type: 'OPERATOR', value: '~', position: i });
      i++;
      continue;
    }

    if (ch === '&' || ch === '∧' || ch === '^') {
      tokens.push({ type: 'OPERATOR', value: '&', position: i });
      i++;
      continue;
    }

    if (ch === '|' || ch === '∨') {
      tokens.push({ type: 'OPERATOR', value: '|', position: i });
      i++;
      continue;
    }

    if (ch === '→') {
      tokens.push({ type: 'OPERATOR', value: '->', position: i });
      i++;
      continue;
    }

    if (ch === '↔') {
      tokens.push({ type: 'OPERATOR', value: '<->', position: i });
      i++;
      continue;
    }

    if (ch === '(' || ch === '[' || ch === '{') {
      tokens.push({ type: 'LPAREN', value: '(', position: i });
      i++;
      continue;
    }

    if (ch === ')' || ch === ']' || ch === '}') {
      tokens.push({ type: 'RPAREN', value: ')', position: i });
      i++;
      continue;
    }

    // Variables: letter followed by optional letters/digits/underscores
    if (/[a-zA-Z]/.test(ch)) {
      const start = i;
      let ident = '';
      while (i < input.length && /[a-zA-Z0-9_]/.test(input[i])) {
        ident += input[i];
        i++;
      }
      tokens.push({ type: 'VARIABLE', value: ident, position: start });
      continue;
    }

    throw new LogicSyntaxError(
      `Unexpected symbol "${ch}" at character position ${i + 1}. Valid operators are ~, &, |, ->, <-> and parentheses ( ).`,
      i
    );
  }

  validateTokenSequence(tokens);

  // Format clean normalized spacing
  const normalizedExpression = formatTokensAsExpression(tokens);

  return { tokens, normalizedExpression };
}

function formatTokensAsExpression(tokens: Token[]): string {
  let out = '';
  for (let i = 0; i < tokens.length; i++) {
    const curr = tokens[i];
    const prev = i > 0 ? tokens[i - 1] : null;
    if (curr.type === 'VARIABLE') {
      if (prev && (prev.type === 'OPERATOR' && prev.value !== '~')) {
        out += ' ';
      }
      out += curr.value;
    } else if (curr.type === 'LPAREN') {
      if (prev && prev.type === 'OPERATOR' && prev.value !== '~') {
        out += ' ';
      }
      out += '(';
    } else if (curr.type === 'RPAREN') {
      out += ')';
    } else if (curr.type === 'OPERATOR') {
      if (curr.value === '~') {
        if (prev && prev.type === 'OPERATOR' && prev.value !== '~') {
          out += ' ';
        }
        out += '~';
      } else {
        out += ` ${curr.value} `;
      }
    }
  }
  return out.trim();
}

/**
 * Validates infix token sequence grammar using a finite-state expectation check
 * and parenthesis balance verification.
 */
function validateTokenSequence(tokens: Token[]): void {
  if (tokens.length === 0) {
    throw new LogicSyntaxError('Expression cannot be empty.');
  }

  let depth = 0;
  // expectOperand = true at start, after '(', or after any operator (~, &, |, ->, <->)
  let expectOperand = true;

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];

    if (expectOperand) {
      if (token.type === 'VARIABLE') {
        expectOperand = false;
      } else if (token.type === 'LPAREN') {
        depth++;
        expectOperand = true;
      } else if (token.type === 'OPERATOR' && token.value === '~') {
        // Unary NOT stays in expectOperand state
        expectOperand = true;
      } else if (token.type === 'RPAREN') {
        if (i > 0 && tokens[i - 1].type === 'LPAREN') {
          throw new LogicSyntaxError(
            `Empty parentheses "()" found at position ${token.position + 1}.`,
            token.position
          );
        }
        throw new LogicSyntaxError(
          `Unexpected closing parenthesis ")" at position ${token.position + 1}. An operand was expected before ")".`,
          token.position
        );
      } else {
        throw new LogicSyntaxError(
          `Unexpected operator "${token.value}" at position ${token.position + 1}. Expected a variable, "(", or "~".`,
          token.position
        );
      }
    } else {
      // Currently expecting a binary operator or ')'
      if (token.type === 'OPERATOR' && token.value !== '~') {
        expectOperand = true;
      } else if (token.type === 'RPAREN') {
        depth--;
        if (depth < 0) {
          throw new LogicSyntaxError(
            `Unmatched closing parenthesis ")" at position ${token.position + 1}.`,
            token.position
          );
        }
        expectOperand = false;
      } else if (token.type === 'OPERATOR' && token.value === '~') {
        throw new LogicSyntaxError(
          `Missing binary operator before "~" at position ${token.position + 1}.`,
          token.position
        );
      } else if (token.type === 'VARIABLE') {
        throw new LogicSyntaxError(
          `Missing logical operator between "${tokens[i - 1].value}" and "${token.value}" at position ${token.position + 1}.`,
          token.position
        );
      } else if (token.type === 'LPAREN') {
        throw new LogicSyntaxError(
          `Missing logical operator before "(" at position ${token.position + 1}.`,
          token.position
        );
      }
    }
  }

  if (expectOperand) {
    const last = tokens[tokens.length - 1];
    throw new LogicSyntaxError(
      `Incomplete expression: expected a variable or sub-expression after "${last.value}".`,
      last.position
    );
  }

  if (depth > 0) {
    throw new LogicSyntaxError(
      `Unclosed parenthesis: ${depth} opening "(" ${depth === 1 ? 'has' : 'have'} no matching ")".`
    );
  }
}

/**
 * Extracts unique variables sorted alphabetically for consistent truth table alignment.
 */
export function extractVariables(tokens: Token[]): string[] {
  const seen = new Set<string>();
  for (const token of tokens) {
    if (token.type === 'VARIABLE') {
      seen.add(token.value);
    }
  }
  const variables = Array.from(seen).sort((a, b) => a.localeCompare(b));
  if (variables.length > MAX_VARIABLES) {
    throw new LogicSyntaxError(
      `Expression contains ${variables.length} unique variables (${2 ** variables.length} rows). The maximum supported limit is ${MAX_VARIABLES} variables (${2 ** MAX_VARIABLES} rows).`
    );
  }
  return variables;
}

export function extractOperators(tokens: Token[]): LogicalOperator[] {
  const seen = new Set<LogicalOperator>();
  for (const token of tokens) {
    if (token.type === 'OPERATOR' && isOperator(token.value)) {
      seen.add(token.value);
    }
  }
  return Array.from(seen);
}

/**
 * Converts infix tokens to postfix notation using Dijkstra's Shunting-yard algorithm,
 * recording every stack and queue transition.
 */
export function shuntingYard(tokens: Token[]): {
  postfixTokens: string[];
  steps: ShuntingYardStep[];
} {
  const outputQueue: string[] = [];
  const operatorStack: string[] = [];
  const steps: ShuntingYardStep[] = [];
  let stepNumber = 1;

  for (const token of tokens) {
    if (token.type === 'VARIABLE') {
      outputQueue.push(token.value);
      steps.push({
        stepNumber: stepNumber++,
        token: token.value,
        tokenType: token.type,
        action: `Append operand "${token.value}" directly to output queue`,
        operatorStack: [...operatorStack],
        outputQueue: [...outputQueue],
      });
    } else if (token.type === 'OPERATOR' && isOperator(token.value)) {
      const o1 = OPERATORS[token.value];
      const popped: string[] = [];

      while (operatorStack.length > 0) {
        const top = operatorStack[operatorStack.length - 1];
        if (!isOperator(top)) break;
        const o2 = OPERATORS[top];

        const shouldPop =
          (o1.associativity === 'LEFT' && o1.precedence <= o2.precedence) ||
          (o1.associativity === 'RIGHT' && o1.precedence < o2.precedence);

        if (shouldPop) {
          operatorStack.pop();
          outputQueue.push(top);
          popped.push(top);
        } else {
          break;
        }
      }

      operatorStack.push(token.value);
      const popNote =
        popped.length > 0
          ? `Pop higher/equal precedence [${popped.join(', ')}] to output, then push "${token.value}"`
          : `Push operator "${token.value}" (precedence ${o1.precedence}, ${o1.associativity.toLowerCase()}-associative) onto stack`;

      steps.push({
        stepNumber: stepNumber++,
        token: token.value,
        tokenType: token.type,
        action: popNote,
        operatorStack: [...operatorStack],
        outputQueue: [...outputQueue],
      });
    } else if (token.type === 'LPAREN') {
      operatorStack.push('(');
      steps.push({
        stepNumber: stepNumber++,
        token: '(',
        tokenType: token.type,
        action: 'Push left parenthesis "(" onto operator stack as a scope boundary',
        operatorStack: [...operatorStack],
        outputQueue: [...outputQueue],
      });
    } else if (token.type === 'RPAREN') {
      const popped: string[] = [];
      while (operatorStack.length > 0 && operatorStack[operatorStack.length - 1] !== '(') {
        const op = operatorStack.pop()!;
        outputQueue.push(op);
        popped.push(op);
      }
      if (operatorStack[operatorStack.length - 1] === '(') {
        operatorStack.pop();
      }
      steps.push({
        stepNumber: stepNumber++,
        token: ')',
        tokenType: token.type,
        action:
          popped.length > 0
            ? `Pop [${popped.join(', ')}] to output until matching "(" is reached and discarded`
            : 'Match and discard opening "(" from operator stack',
        operatorStack: [...operatorStack],
        outputQueue: [...outputQueue],
      });
    }
  }

  if (operatorStack.length > 0) {
    const flushed: string[] = [];
    while (operatorStack.length > 0) {
      const op = operatorStack.pop()!;
      outputQueue.push(op);
      flushed.push(op);
    }
    steps.push({
      stepNumber: stepNumber++,
      token: 'END',
      tokenType: 'OPERATOR',
      action: `Flush remaining operators [${flushed.join(', ')}] from stack to output queue`,
      operatorStack: [],
      outputQueue: [...outputQueue],
    });
  }

  return { postfixTokens: outputQueue, steps };
}

interface StackFrame {
  value: boolean;
  label: string;
  precedence: number;
}

/**
 * Evaluates a postfix expression against a single variable assignment map,
 * also tracking intermediate sub-expression values for educational inspection.
 */
export function evaluatePostfix(
  postfixTokens: string[],
  assignments: Record<string, boolean>
): {
  result: boolean;
  intermediates: Record<string, boolean>;
  orderedLabels: string[];
} {
  const stack: StackFrame[] = [];
  const intermediates: Record<string, boolean> = {};
  const orderedLabels: string[] = [];

  for (const token of postfixTokens) {
    if (!isOperator(token)) {
      const val = assignments[token];
      if (typeof val !== 'boolean') {
        throw new Error(`Missing truth assignment for variable "${token}".`);
      }
      stack.push({ value: val, label: token, precedence: 99 });
    } else if (token === '~') {
      const operand = stack.pop();
      if (!operand) throw new Error('Invalid postfix evaluation: stack underflow on "~".');
      const result = !operand.value;
      const formattedLabel =
        operand.precedence < OPERATORS['~'].precedence
          ? `~(${operand.label})`
          : `~${operand.label}`;
      intermediates[formattedLabel] = result;
      if (!orderedLabels.includes(formattedLabel)) {
        orderedLabels.push(formattedLabel);
      }
      stack.push({
        value: result,
        label: formattedLabel,
        precedence: OPERATORS['~'].precedence,
      });
    } else {
      const right = stack.pop();
      const left = stack.pop();
      if (!left || !right) {
        throw new Error(`Invalid postfix evaluation: stack underflow on "${token}".`);
      }

      let result = false;
      switch (token) {
        case '&':
          result = left.value && right.value;
          break;
        case '|':
          result = left.value || right.value;
          break;
        case '->':
          result = !left.value || right.value;
          break;
        case '<->':
          result = left.value === right.value;
          break;
      }

      const opPrec = OPERATORS[token].precedence;
      const leftLabel =
        left.precedence < opPrec || (token === '->' && left.precedence === opPrec)
          ? `(${left.label})`
          : left.label;
      const rightLabel =
        right.precedence < opPrec || (token !== '->' && right.precedence === opPrec)
          ? `(${right.label})`
          : right.label;
      const formattedLabel = `${leftLabel} ${token} ${rightLabel}`;

      intermediates[formattedLabel] = result;
      if (!orderedLabels.includes(formattedLabel)) {
        orderedLabels.push(formattedLabel);
      }

      stack.push({
        value: result,
        label: formattedLabel,
        precedence: opPrec,
      });
    }
  }

  if (stack.length !== 1) {
    throw new Error('Malformed postfix expression: leftover operands on evaluation stack.');
  }

  const finalFrame = stack[0];
  // Remove the final expression label from intermediates so it isn't duplicated
  const subLabels = orderedLabels.filter((lbl) => lbl !== finalFrame.label);
  const filteredIntermediates: Record<string, boolean> = {};
  for (const lbl of subLabels) {
    filteredIntermediates[lbl] = intermediates[lbl];
  }

  return {
    result: finalFrame.value,
    intermediates: filteredIntermediates,
    orderedLabels: subLabels,
  };
}

/**
 * Generates all 2^n boolean combinations in canonical descending order (T...T down to F...F).
 */
export function generateCombinations(variables: string[]): Record<string, boolean>[] {
  const n = variables.length;
  const totalRows = 1 << n;
  const combinations: Record<string, boolean>[] = [];

  for (let rowIdx = 0; rowIdx < totalRows; rowIdx++) {
    const assignment: Record<string, boolean> = {};
    for (let colIdx = 0; colIdx < n; colIdx++) {
      const bitPosition = n - 1 - colIdx;
      assignment[variables[colIdx]] = ((rowIdx >> bitPosition) & 1) === 0;
    }
    combinations.push(assignment);
  }

  return combinations;
}

export function classifyFormula(
  expression: string,
  trueCount: number,
  falseCount: number,
  totalRows: number
): {
  classification: FormulaClassification;
  explanation: string;
} {
  if (trueCount === totalRows) {
    return {
      classification: 'TAUTOLOGY',
      explanation: `The expression "${expression}" evaluates to True across all ${totalRows} truth-value combinations (${trueCount}/${totalRows} True, 0 False). Because there is no assignment that falsifies it, the formula is logically valid (a Tautology).`,
    };
  }
  if (falseCount === totalRows) {
    return {
      classification: 'CONTRADICTION',
      explanation: `The expression "${expression}" evaluates to False across all ${totalRows} truth-value combinations (0 True, ${falseCount}/${totalRows} False). Because no assignment can satisfy it, the formula is unsatisfiable (a Contradiction).`,
    };
  }
  return {
    classification: 'CONTINGENCY',
    explanation: `The expression "${expression}" evaluates to True in ${trueCount} of ${totalRows} rows and False in ${falseCount} of ${totalRows} rows. Because its truth value depends on the variable assignments, it is a Contingency.`,
  };
}

/**
 * Full end-to-end propositional logic analyzer.
 */
export function analyzeExpression(rawExpression: string): AnalysisResult {
  const { tokens, normalizedExpression } = tokenizeExpression(rawExpression);
  const variables = extractVariables(tokens);
  const operatorsUsed = extractOperators(tokens);
  const { postfixTokens, steps } = shuntingYard(tokens);

  const combinations = generateCombinations(variables);
  const rows: TruthTableRow[] = [];
  let trueCount = 0;
  let falseCount = 0;
  let intermediateLabels: string[] = [];

  combinations.forEach((assignments, idx) => {
    const evaluated = evaluatePostfix(postfixTokens, assignments);
    if (idx === 0) {
      intermediateLabels = evaluated.orderedLabels;
    }
    if (evaluated.result) trueCount++;
    else falseCount++;

    rows.push({
      rowIndex: idx + 1,
      assignments,
      intermediates: evaluated.intermediates,
      result: evaluated.result,
    });
  });

  const totalRows = rows.length;
  const { classification, explanation } = classifyFormula(
    normalizedExpression,
    trueCount,
    falseCount,
    totalRows
  );

  const intermediateColumns: SubExpressionColumn[] = intermediateLabels.map((label, i) => ({
    id: `sub_${i}`,
    label,
  }));

  return {
    originalExpression: rawExpression.trim(),
    normalizedExpression,
    tokens,
    variables,
    operatorsUsed,
    postfixTokens,
    postfixExpression: postfixTokens.join(' '),
    shuntingYardSteps: steps,
    intermediateColumns,
    rows,
    totalRows,
    trueCount,
    falseCount,
    classification,
    classificationExplanation: explanation,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Checks logical equivalence between two expressions over the union of their variables.
 */
export function checkLogicalEquivalence(
  rawExpr1: string,
  rawExpr2: string
): EquivalenceResult {
  const expr1 = analyzeExpression(rawExpr1);
  const expr2 = analyzeExpression(rawExpr2);

  const unionSet = new Set<string>([...expr1.variables, ...expr2.variables]);
  const combinedVariables = Array.from(unionSet).sort((a, b) => a.localeCompare(b));

  if (combinedVariables.length > MAX_VARIABLES) {
    throw new LogicSyntaxError(
      `Combined expressions contain ${combinedVariables.length} unique variables (${2 ** combinedVariables.length} rows). The maximum supported limit is ${MAX_VARIABLES} variables.`
    );
  }

  const combinations = generateCombinations(combinedVariables);
  const rows: EquivalenceRow[] = [];
  const differingRows: EquivalenceRow[] = [];

  combinations.forEach((assignments, idx) => {
    const val1 = evaluatePostfix(expr1.postfixTokens, assignments).result;
    const val2 = evaluatePostfix(expr2.postfixTokens, assignments).result;
    const matches = val1 === val2;

    const row: EquivalenceRow = {
      rowIndex: idx + 1,
      assignments,
      expr1Value: val1,
      expr2Value: val2,
      matches,
    };

    rows.push(row);
    if (!matches) {
      differingRows.push(row);
    }
  });

  const isEquivalent = differingRows.length === 0;
  const totalRows = rows.length;

  let explanation = '';
  if (isEquivalent) {
    explanation = `Both "${expr1.normalizedExpression}" and "${expr2.normalizedExpression}" produce identical truth values across all ${totalRows} rows of the combined variable space (${combinedVariables.join(', ')}). Therefore, (${expr1.normalizedExpression}) ≡ (${expr2.normalizedExpression}) is verified as LOGICALLY EQUIVALENT.`;
  } else {
    const firstDiff = differingRows[0];
    const assignmentSummary = combinedVariables
      .map((v) => `${v}=${firstDiff.assignments[v] ? 'T' : 'F'}`)
      .join(', ');
    explanation = `The two expressions are NOT LOGICALLY EQUIVALENT because their output columns differ in ${differingRows.length} out of ${totalRows} rows. For example, in Row ${firstDiff.rowIndex} (${assignmentSummary}), Expression 1 evaluates to ${firstDiff.expr1Value ? 'T' : 'F'} while Expression 2 evaluates to ${firstDiff.expr2Value ? 'T' : 'F'}.`;
  }

  return {
    expr1,
    expr2,
    combinedVariables,
    rows,
    totalRows,
    isEquivalent,
    differingRows,
    explanation,
    timestamp: new Date().toISOString(),
  };
}
