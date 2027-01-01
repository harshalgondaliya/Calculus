import React, { useMemo } from 'react';
import katex from 'katex';

interface KaTeXProps {
  latex: string;
  display?: boolean;
  className?: string;
}

export const KaTeX: React.FC<KaTeXProps> = ({ latex, display = false, className = '' }) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: display,
        throwOnError: false,
        strict: 'ignore',
        trust: false, // Prevents javascript: or HTML injection inside math
      });
    } catch {
      return '';
    }
  }, [latex, display]);

  if (!html) {
    return <code className={className}>{latex}</code>;
  }

  return display ? (
    <div
      className={`overflow-x-auto ${className}`}
      aria-label={latex}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  ) : (
    <span
      className={className}
      aria-label={latex}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
