import React from 'react';
import katex from 'katex';
import type { EquationEntry } from '../data/physicsData';

export function renderKatex(latex: string, displayMode = false): string {
  try {
    return katex.renderToString(latex.trim(), {
      displayMode,
      throwOnError: false,
      strict: false,
    });
  } catch {
    return latex;
  }
}

interface InlineMathProps {
  latex: string;
  displayMode?: boolean;
  className?: string;
}

export const KatexFormula: React.FC<InlineMathProps> = ({
  latex,
  displayMode = false,
  className = '',
}) => {
  const html = renderKatex(latex, displayMode);
  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

interface EditorialProseProps {
  text: string;
  className?: string;
}

/**
 * Renders prose containing inline $...$ or display $$...$$ LaTeX cleanly.
 */
export const EditorialProse: React.FC<EditorialProseProps> = ({ text, className = '' }) => {
  const tokenRegex = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\*\*[^*]+?\*\*)/g;
  const parts = text.split(tokenRegex);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (!part) return null;
        if (part.startsWith('$$') && part.endsWith('$$')) {
          return (
            <span
              key={idx}
              className="block my-2"
              dangerouslySetInnerHTML={{ __html: renderKatex(part.slice(2, -2), true) }}
            />
          );
        }
        if (part.startsWith('$') && part.endsWith('$')) {
          return (
            <span
              key={idx}
              className="inline-block align-middle mx-0.5"
              dangerouslySetInnerHTML={{ __html: renderKatex(part.slice(1, -1), false) }}
            />
          );
        }
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={idx} className="font-semibold text-[#141414]">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </span>
  );
};

interface EquationCardProps {
  equation: EquationEntry;
}

/**
 * Editorial Equation Card with KaTeX formula, domain/unit tags, and symbol legend.
 */
export const EquationRenderer: React.FC<EquationCardProps> = ({ equation }) => {
  return (
    <article className="group relative rounded-xl border border-[#141414]/15 bg-[#FBF9F4] p-5 transition-all duration-300 hover:border-[#141414]/40 hover:shadow-[0_12px_30px_-14px_rgba(20,20,20,0.16)]">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] px-2 py-0.5 rounded-full border border-[#141414]/15 bg-[#EDE6D6]/70 text-[#141414]">
          {equation.domain}
        </span>
        <span className="font-mono-tech text-[11px] text-[#57524A]">
          SI: {equation.units}
        </span>
      </div>

      <h3 className="font-serif-display text-xl font-semibold text-[#141414] tracking-tight">
        {equation.name}
      </h3>

      <div className="my-4 py-3 px-4 rounded-lg bg-[#F6F2E9] border border-[#141414]/10 text-center overflow-x-auto">
        <KatexFormula latex={equation.latex} displayMode className="text-lg text-[#141414]" />
      </div>

      <p className="text-xs leading-relaxed text-[#57524A] mb-4">
        {equation.intuition}
      </p>

      {equation.symbolLegend.length > 0 && (
        <div className="pt-3 border-t border-[#141414]/10 space-y-1.5">
          <div className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#57524A]">
            Symbol Legend
          </div>
          <div className="grid grid-cols-1 gap-1.5">
            {equation.symbolLegend.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-2 text-xs text-[#141414]/85"
              >
                <span className="flex items-center gap-2">
                  <span className="inline-flex min-w-[2.2rem] justify-center px-1.5 py-0.5 rounded bg-[#EDE6D6]/60 font-mono-tech text-[11px]">
                    <KatexFormula latex={item.symbol} />
                  </span>
                  <span className="text-[#57524A]">{item.meaning}</span>
                </span>
                {item.unit && (
                  <span className="font-mono-tech text-[10px] text-[#57524A]">
                    [{item.unit}]
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </article>
  );
};
