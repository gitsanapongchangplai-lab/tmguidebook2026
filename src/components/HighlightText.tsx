import React from 'react';

interface HighlightTextProps {
  text: string;
  query?: string;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const HighlightText: React.FC<HighlightTextProps> = ({ text, query }) => {
  const clean = (query || '').trim().replace(/^#/, '');
  if (!clean) return <>{text}</>;

  const terms = clean
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);

  if (terms.length === 0) return <>{text}</>;

  const pattern = new RegExp(`(${terms.map(escapeRegExp).join('|')})`, 'gi');
  const parts = text.split(pattern);

  return (
    <>
      {parts.map((part, idx) => {
        const isMatch = terms.some((term) => part.toLowerCase() === term.toLowerCase());
        if (!isMatch) return <React.Fragment key={idx}>{part}</React.Fragment>;
        return (
          <mark
            key={idx}
            className="rounded-xs bg-[var(--accent-gold-bg)] px-0.5 text-[var(--text-primary)] underline decoration-[var(--accent-gold)] decoration-2 underline-offset-2"
          >
            {part}
          </mark>
        );
      })}
    </>
  );
};
