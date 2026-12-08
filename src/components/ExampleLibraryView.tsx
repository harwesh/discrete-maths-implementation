import React from 'react';
import { ArrowRight } from 'lucide-react';
import { EXAMPLE_FORMULAS, EQUIVALENCE_PRESETS } from '../data/presets';
import { ActivePage } from '../types/logic';

interface ExampleLibraryViewProps {
  onSelectExample: (expr: string, targetPage?: ActivePage) => void;
  onSelectEquivalencePreset: (expr1: string, expr2: string) => void;
}

export const ExampleLibraryView: React.FC<ExampleLibraryViewProps> = ({
  onSelectExample,
  onSelectEquivalencePreset,
}) => {
  return (
    <div className="space-y-8 pb-8">
      <div>
        <div className="text-xs text-cyan-300 font-medium mb-1">
          Curated Discrete Mathematics Formulas
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Example Library
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Click any propositional expression below to insert it automatically and generate its
          complete truth table.
        </p>
      </div>

      {/* Single Expression Examples */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {EXAMPLE_FORMULAS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectExample(item.expression, 'truth-table')}
            className="text-left rounded-2xl glass-panel p-5 hover:border-cyan-400/40 hover:bg-white/[0.04] transition-all duration-150 flex flex-col justify-between gap-4 cursor-pointer group"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-400">{item.category}</span>
                <span className="text-cyan-300 inline-flex items-center gap-1 opacity-80 group-hover:opacity-100">
                  <span>Generate</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>

              <div className="font-display font-semibold text-base text-white">{item.title}</div>

              <div className="rounded-lg bg-[#070b18]/85 border border-indigo-400/20 px-3.5 py-2.5 font-mono text-sm text-cyan-200">
                {item.expression}
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">{item.description}</p>
            </div>
          </button>
        ))}
      </section>

      {/* Equivalence Presets */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">
            Logical Equivalence Test Pairs
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Click a pair to open the Equivalence Checker and compare both truth tables side by side.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {EQUIVALENCE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectEquivalencePreset(preset.expr1, preset.expr2)}
              className="text-left rounded-2xl glass-panel p-5 hover:border-violet-400/45 hover:bg-white/[0.04] transition-all cursor-pointer space-y-2.5"
            >
              <div className="text-xs text-violet-300 font-medium">{preset.expectedNote}</div>
              <div className="font-display font-semibold text-base text-white">{preset.title}</div>
              <div className="rounded-lg bg-[#070b18]/85 border border-violet-400/20 px-3 py-2 font-mono text-xs text-violet-200">
                {preset.expr1} &nbsp;≡?&nbsp; {preset.expr2}
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{preset.description}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
