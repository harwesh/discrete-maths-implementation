export interface ExampleFormula {
  id: string;
  expression: string;
  title: string;
  category: 'Tautology' | 'Contradiction' | 'Contingency' | 'Logical Law';
  description: string;
}

export interface EquivalencePreset {
  id: string;
  title: string;
  expr1: string;
  expr2: string;
  description: string;
  expectedNote: string;
}

export const EXAMPLE_FORMULAS: ExampleFormula[] = [
  {
    id: 'excluded-middle',
    expression: 'p | ~p',
    title: 'Law of Excluded Middle',
    category: 'Tautology',
    description: 'Every proposition is either true or its negation is true.',
  },
  {
    id: 'non-contradiction',
    expression: 'p & ~p',
    title: 'Law of Non-Contradiction',
    category: 'Contradiction',
    description: 'A proposition and its negation cannot both be true simultaneously.',
  },
  {
    id: 'material-implication',
    expression: 'p -> q',
    title: 'Material Implication',
    category: 'Contingency',
    description: 'Conditional statement: false only when p is True and q is False.',
  },
  {
    id: 'biconditional',
    expression: 'p <-> q',
    title: 'Biconditional Equivalence',
    category: 'Contingency',
    description: 'True whenever p and q share identical truth values.',
  },
  {
    id: 'disjunction',
    expression: 'p | q',
    title: 'Logical Disjunction (OR)',
    category: 'Contingency',
    description: 'True when at least one of p or q is True.',
  },
  {
    id: 'conjunction',
    expression: 'p & q',
    title: 'Logical Conjunction (AND)',
    category: 'Contingency',
    description: 'True strictly when both p and q are True.',
  },
  {
    id: 'negated-conjunction',
    expression: '~(p & q)',
    title: 'NAND / Negated Conjunction',
    category: 'Contingency',
    description: 'False only when both p and q are True; core to De Morgan’s Law.',
  },
  {
    id: 'hypothetical-syllogism',
    expression: '(p -> q) & (q -> r) -> (p -> r)',
    title: 'Hypothetical Syllogism',
    category: 'Tautology',
    description: 'Transitive inference chain across three propositional variables.',
  },
  {
    id: 'precedence-demo',
    expression: 'p | q & ~r',
    title: 'Operator Precedence Demo',
    category: 'Contingency',
    description: 'Demonstrates NOT (~) before AND (&) before OR (|) in postfix p q r ~ & |.',
  },
];

export const EQUIVALENCE_PRESETS: EquivalencePreset[] = [
  {
    id: 'demorgan-1',
    title: "De Morgan's First Law",
    expr1: '~(p & q)',
    expr2: '~p | ~q',
    description: 'The negation of a conjunction equals the disjunction of the negations.',
    expectedNote: 'Logically Equivalent',
  },
  {
    id: 'converse-fallacy',
    title: 'Implication vs Converse',
    expr1: 'p -> q',
    expr2: 'q -> p',
    description: 'Tests whether a conditional statement is equivalent to its converse.',
    expectedNote: 'Not Equivalent',
  },
  {
    id: 'implication-identity',
    title: 'Conditional Disjunction Identity',
    expr1: 'p -> q',
    expr2: '~p | q',
    description: 'Expresses material implication strictly using negation and disjunction.',
    expectedNote: 'Logically Equivalent',
  },
];

export const CAPSTONE_METADATA = {
  title: 'Automated Truth Table Generation and Logical Expression Analysis',
  courseName: 'Discrete Mathematics',
  courseCode: 'UBA0422',
  students: ['G.P.S. Harwesh', 'Abinesh'],
  supervisor: 'Noah Anthony Daniel Renai P',
};
