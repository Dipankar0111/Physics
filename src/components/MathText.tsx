import React from 'react';
import katex from 'katex';

interface MathTextProps {
  text: string;
  className?: string;
}

function renderKatexToHtml(latex: string, displayMode: boolean): string {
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

export const MathBlock: React.FC<{ latex: string; className?: string }> = ({
  latex,
  className = '',
}) => {
  const html = renderKatexToHtml(latex, true);
  return (
    <div
      className={`overflow-x-auto py-1 ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

function renderInlineSegments(line: string, keyPrefix: string): React.ReactNode[] {
  // Match $$...$$, \[...\], $...$, \(...\), **bold**, `code`
  const tokenRegex =
    /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\$[^$\n]+?\$|\\\([\s\S]+?\\\)|\*\*[^*]+?\*\*|`[^`]+?`)/g;
  const parts = line.split(tokenRegex);

  return parts.map((part, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (!part) return null;

    if (
      (part.startsWith('$$') && part.endsWith('$$')) ||
      (part.startsWith('\\[') && part.endsWith('\\]'))
    ) {
      const inner = part.slice(2, -2);
      return (
        <span
          key={key}
          className="block my-2 overflow-x-auto"
          dangerouslySetInnerHTML={{ __html: renderKatexToHtml(inner, true) }}
        />
      );
    }

    if (
      (part.startsWith('$') && part.endsWith('$')) ||
      (part.startsWith('\\(') && part.endsWith('\\)'))
    ) {
      const inner = part.startsWith('$') ? part.slice(1, -1) : part.slice(2, -2);
      return (
        <span
          key={key}
          className="inline-block align-middle"
          dangerouslySetInnerHTML={{ __html: renderKatexToHtml(inner, false) }}
        />
      );
    }

    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={key} className="font-semibold text-slate-900 dark:text-slate-100">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={key}
          className="px-1.5 py-0.5 text-[0.85em] rounded bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-300 font-mono"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

export const MathText: React.FC<MathTextProps> = ({ text, className = '' }) => {
  if (!text) return null;

  // Split into blocks by double newline or display math blocks
  const lines = text.split('\n');
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Multi-line $$ ... $$ block
    if (trimmed.startsWith('$$') && (!trimmed.endsWith('$$') || trimmed === '$$')) {
      const blockLines: string[] = [];
      if (trimmed !== '$$') blockLines.push(trimmed.slice(2));
      i++;
      while (i < lines.length && !lines[i].trim().endsWith('$$')) {
        blockLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) {
        const last = lines[i].trim();
        if (last !== '$$') blockLines.push(last.slice(0, -2));
        i++;
      }
      elements.push(
        <MathBlock
          key={`mb-${i}`}
          latex={blockLines.join('\n')}
          className="my-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 px-4 py-2"
        />
      );
      continue;
    }

    if (trimmed.startsWith('### ')) {
      elements.push(
        <h4
          key={`h4-${i}`}
          className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-5 mb-2"
        >
          {renderInlineSegments(trimmed.slice(4), `h4-${i}`)}
        </h4>
      );
      i++;
      continue;
    }

    if (trimmed.startsWith('## ')) {
      elements.push(
        <h3
          key={`h3-${i}`}
          className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100 mt-6 mb-2.5 pb-1.5 border-b border-slate-200 dark:border-slate-800"
        >
          {renderInlineSegments(trimmed.slice(3), `h3-${i}`)}
        </h3>
      );
      i++;
      continue;
    }

    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      const listItems: string[] = [];
      while (
        i < lines.length &&
        (lines[i].trim().startsWith('- ') || lines[i].trim().startsWith('* '))
      ) {
        listItems.push(lines[i].trim().slice(2));
        i++;
      }
      elements.push(
        <ul key={`ul-${i}`} className="list-disc pl-5 space-y-1.5 my-2.5 text-slate-700 dark:text-slate-300">
          {listItems.map((item, idx) => (
            <li key={`li-${i}-${idx}`} className="leading-relaxed">
              {renderInlineSegments(item, `li-${i}-${idx}`)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    elements.push(
      <p key={`p-${i}`} className="leading-relaxed text-slate-700 dark:text-slate-300 my-2.5">
        {renderInlineSegments(trimmed, `p-${i}`)}
      </p>
    );
    i++;
  }

  return <div className={`space-y-1 ${className}`}>{elements}</div>;
};
