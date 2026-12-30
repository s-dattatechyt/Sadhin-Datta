export function HighlightSampleText({ text }: { text?: string | null }) {
  if (!text) return null;
  return <>{text}</>;
}
