import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CodeBlockProps {
  title?: string;
  language?: string;
  code: string;
}

export function CodeBlock({ title, language = 'routeros', code }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const lines = code.split('\n');

  const renderHighlightedLine = (line: string) => {
    const trimmed = line.trimStart();
    if (trimmed.startsWith('#') || trimmed.startsWith('!')) {
      return <span className="text-slate-400 italic">{line}</span>;
    }
    // Highlight RFC-5737 doc IPs and keywords subtly
    const parts = line.split(/(\b(?:192\.0\.2\.\d+(?:\/\d+)?|198\.51\.100\.\d+(?:\/\d+)?|203\.0\.113\.\d+(?:\/\d+)?|2001:db8::\/\d+|<REDACTED>)\b)/g);
    return parts.map((part, idx) => {
      if (part === '<REDACTED>') {
        return (
          <span key={idx} className="text-amber-300 font-semibold">
            {part}
          </span>
        );
      }
      if (/^(192\.0\.2\.|198\.51\.100\.|203\.0\.113\.|2001:db8::)/.test(part)) {
        return (
          <span key={idx} className="text-sky-300">
            {part}
          </span>
        );
      }
      return <span key={idx}>{part}</span>;
    });
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-xs font-mono text-sky-400 uppercase tracking-wider shrink-0">
            {language}
          </span>
          {title && (
            <>
              <span className="text-slate-600" aria-hidden="true">/</span>
              <span className="text-xs text-slate-300 truncate">{title}</span>
            </>
          )}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Copy ${title || 'configuration'} snippet`}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="overflow-x-auto p-4 text-xs leading-relaxed font-mono">
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, i) => (
              <tr key={i}>
                <td className="select-none pr-4 text-right text-slate-600 w-8 align-top tabular-nums">
                  {i + 1}
                </td>
                <td className="whitespace-pre text-slate-100">{renderHighlightedLine(line)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
