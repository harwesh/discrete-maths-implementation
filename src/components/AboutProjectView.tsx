import React from 'react';
import { CAPSTONE_METADATA } from '../data/presets';

export const AboutProjectView: React.FC = () => {
  return (
    <div className="space-y-6 pb-8">
      <div>
        <div className="text-xs text-cyan-300 font-medium mb-1">
          Academic Capstone Documentation
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight text-balance">
          {CAPSTONE_METADATA.title}
        </h1>
      </div>

      {/* Team & Course Metadata */}
      <section className="rounded-2xl glass-panel p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="space-y-1">
          <div className="text-xs text-slate-400">Course Name</div>
          <div className="font-display font-semibold text-white">
            {CAPSTONE_METADATA.courseName}
          </div>
        </div>
        <div className="space-y-1">
          <div className="text-xs text-slate-400">Course Code</div>
          <div className="font-mono font-semibold text-cyan-300">
            {CAPSTONE_METADATA.courseCode}
          </div>
        </div>
        <div className="space-y-1">
          <div className="text-xs text-slate-400">Submitted By (Students)</div>
          <div className="font-display font-semibold text-white">
            1. {CAPSTONE_METADATA.students[0]}
          </div>
          <div className="font-display font-semibold text-white">
            2. {CAPSTONE_METADATA.students[1]}
          </div>
        </div>
        <div className="space-y-1">
          <div className="text-xs text-slate-400">Project Supervisor</div>
          <div className="font-display font-semibold text-violet-200">
            {CAPSTONE_METADATA.supervisor}
          </div>
        </div>
      </section>

      {/* Abstract & Problem Statement */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl glass-panel p-6 space-y-3">
          <h2 className="font-display text-lg font-semibold text-white">Abstract</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Propositional logic forms the mathematical foundation for digital circuit design,
            automated theorem proving, formal software verification, and discrete mathematics
            education. Manually constructing truth tables for compound formulas with multiple
            variables and nested connectives is error-prone and time-consuming, as the evaluation
            space grows exponentially as 2ⁿ. This capstone project presents a real-time web-based
            computation platform that parses arbitrary propositional formulas using Dijkstra&apos;s
            Shunting-yard algorithm, evaluates postfix notation over all 2ⁿ truth-value
            assignments, classifies formulas semantically, and verifies logical equivalence between
            expression pairs.
          </p>
        </div>

        <div className="rounded-2xl glass-panel p-6 space-y-3">
          <h2 className="font-display text-lg font-semibold text-white">Problem Statement</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Students and instructors studying Discrete Mathematics (UBA0422) frequently encounter
            ambiguities in operator precedence—especially between negation (~), conjunction (&amp;),
            disjunction (|), right-associative implication (→), and biconditional (↔). Static
            reference tables cannot verify arbitrary user formulas, highlight counterexamples when
            two formulas are non-equivalent, or expose the intermediate stack transformations used by
            compilers and logic engines.
          </p>
        </div>
      </section>

      {/* Project Objectives */}
      <section className="rounded-2xl glass-panel p-6 space-y-3">
        <h2 className="font-display text-lg font-semibold text-white">Project Objectives</h2>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-slate-300">
          <li>1. Read logical formulas entered as plain text with syntax validation.</li>
          <li>2. Convert infix formulas into unambiguous postfix notation via Shunting-yard.</li>
          <li>3. Generate complete 2ⁿ truth tables with optional intermediate sub-expressions.</li>
          <li>4. Classify formulas automatically into Tautology, Contradiction, or Contingency.</li>
          <li>5. Check logical equivalence between two expressions and isolate differing rows.</li>
          <li>6. Provide step-by-step pedagogical tracing, analytics charts, CSV, and PDF exports.</li>
        </ul>
      </section>

      {/* Systematic Architecture & Modules */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl glass-panel p-6 space-y-3">
          <h2 className="font-display text-lg font-semibold text-white">
            Systematic Architecture
          </h2>
          <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
            <p>
              <strong className="text-cyan-300">Lexical &amp; Syntax Analyzer:</strong> Scans raw
              character streams into typed tokens (variables, parentheses, unary/binary operators)
              using a deterministic state validator to detect mismatched brackets or missing
              operands.
            </p>
            <p>
              <strong className="text-cyan-300">Shunting-Yard Compiler:</strong> Enforces strict
              precedence (~ &gt; &amp; &gt; | &gt; → &gt; ↔) and associativity rules to produce
              Reverse Polish Notation.
            </p>
            <p>
              <strong className="text-cyan-300">Combinatorial Stack Evaluator:</strong> Generates
              canonical descending binary truth vectors and evaluates postfix tokens on an operand
              stack while recording sub-expression columns.
            </p>
          </div>
        </div>

        <div className="rounded-2xl glass-panel p-6 space-y-3">
          <h2 className="font-display text-lg font-semibold text-white">System Modules</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-300">
            {[
              'Module 1: Expression Parser (Shunting-yard)',
              'Module 2: Truth Table Generator (2ⁿ rows)',
              'Module 3: Semantic Logical Analysis',
              'Module 4: Equivalence Checker (A ≡ B)',
              'Module 5: 7-Stage Step-by-Step Solver',
              'Module 6: Example Library & Presets',
              'Module 7: Chart.js Session Dashboard',
              'Module 8: History, CSV & PDF Reporting',
            ].map((mod) => (
              <div key={mod} className="rounded-xl glass-surface-subtle p-3 text-slate-200">
                {mod}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Advantages, Future Scope, Conclusion */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="rounded-2xl glass-panel p-6 space-y-2.5">
          <h2 className="font-display text-base font-semibold text-white">Advantages</h2>
          <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
            <li>• Zero manual calculation errors across large multi-variable expressions.</li>
            <li>• Instant feedback on syntax errors and precedence resolution.</li>
            <li>• Interactive visualizations and downloadable academic PDF reports.</li>
          </ul>
        </div>

        <div className="rounded-2xl glass-panel p-6 space-y-2.5">
          <h2 className="font-display text-base font-semibold text-white">Future Scope</h2>
          <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
            <li>• Conversion to Conjunctive Normal Form (CNF) and Disjunctive Normal Form (DNF).</li>
            <li>• Karnaugh Map (K-Map) minimization and digital logic gate circuit diagrams.</li>
            <li>• Natural deduction proof assistant and predicate logic quantifier extensions.</li>
          </ul>
        </div>

        <div className="rounded-2xl glass-panel p-6 space-y-2.5">
          <h2 className="font-display text-base font-semibold text-white">Conclusion</h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            The platform successfully bridges theoretical Discrete Mathematics with modern web
            software engineering, delivering an accurate, responsive, and examiner-ready tool for
            automated truth table generation, formula classification, and equivalence verification.
          </p>
        </div>
      </section>
    </div>
  );
};
