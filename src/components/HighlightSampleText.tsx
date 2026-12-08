import React from 'react';
import { splitSampleTokens } from '../utils/portfolioLogic';

export function HighlightSampleText({ text }: { text?: string | null }) {
  if (!text) return null;
  const tokens = splitSampleTokens(text);
  return (
    <>
      {tokens.map((tok, idx) =>
        tok.isSampleWord ? (
          <span key={idx} className="text-red-600 dark:text-red-400 font-semibold">
            {tok.text}
          </span>
        ) : (
          <React.Fragment key={idx}>{tok.text}</React.Fragment>
        )
      )}
    </>
  );
}
