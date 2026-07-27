import { useState, useCallback } from 'react';
import { Lock, Sparkles } from 'lucide-react';
import { exportPaletteCSS, exportPaletteTailwind, exportPaletteJSON } from '@/lib/color-utils';
import { useSettings } from '@/lib/settings-context';

type ExportFormat = 'css' | 'tailwind' | 'json';

interface ExportPanelProps {
  colors: string[];
  onUpgrade: () => void;
}

export function ExportPanel({ colors, onUpgrade }: ExportPanelProps) {
  const { isPro } = useSettings();
  const [format, setFormat] = useState<ExportFormat>('css');
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);

  const getOutput = useCallback(() => {
    switch (format) {
      case 'css': return exportPaletteCSS(colors);
      case 'tailwind': return exportPaletteTailwind(colors);
      case 'json': return exportPaletteJSON(colors);
    }
  }, [format, colors]);

  const copy = useCallback(async () => {
    await navigator.clipboard.writeText(getOutput());
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }, [getOutput]);

  const download = useCallback(() => {
    const ext = format === 'json' ? 'json' : format === 'tailwind' ? 'js' : 'css';
    const blob = new Blob([getOutput()], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tayf-palette.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  }, [format, getOutput]);

  // Locked state — paywall
  if (!isPro) {
    return (
      <button
        onClick={onUpgrade}
        className="w-full p-4 rounded-xl bg-gradient-to-r from-primary/15 via-chart-3/15 to-primary/15 border border-primary/30 text-foreground transition-all hover:border-primary/60 active:scale-[0.99] flex items-center gap-3 text-left group"
      >
        <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center shrink-0">
          <Lock className="w-4 h-4 text-primary" />
        </div>
        <div className="flex flex-col min-w-0 flex-1">
          <span className="text-sm font-semibold font-display flex items-center gap-1.5">
            Export Palette
            <Sparkles className="w-3 h-3 text-primary" />
          </span>
          <span className="text-[11px] text-muted-foreground">CSS · Tailwind · JSON — débloquer avec Full Palette</span>
        </div>
        <span className="text-[10px] font-semibold text-primary uppercase tracking-wider shrink-0 group-hover:translate-x-0.5 transition-transform">Unlock →</span>
      </button>
    );
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full py-3 rounded-xl bg-primary text-primary-foreground text-sm font-medium font-display transition-all hover:opacity-90 active:scale-[0.98] flex items-center justify-center gap-2"
      >
        <Sparkles className="w-4 h-4" />
        Export Palette
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-3 p-4 rounded-xl bg-card fade-in">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-medium tracking-wider text-muted-foreground uppercase font-display">
          Export
        </h3>
        <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground text-sm">✕</button>
      </div>
      <div className="flex gap-2">
        {(['css', 'tailwind', 'json'] as ExportFormat[]).map(f => (
          <button
            key={f}
            onClick={() => setFormat(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium uppercase transition-all ${
              format === f ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'
            }`}
          >
            {f}
          </button>
        ))}
      </div>
      <pre className="p-3 rounded-lg bg-input text-xs font-mono text-foreground overflow-x-auto max-h-40">
        {getOutput()}
      </pre>
      <div className="flex gap-2">
        <button onClick={copy} className="flex-1 py-2 rounded-lg bg-secondary text-secondary-foreground text-xs font-medium transition-all active:scale-[0.98]">
          {copied ? '✓ Copied' : 'Copy'}
        </button>
        <button onClick={download} className="flex-1 py-2 rounded-lg bg-secondary text-secondary-foreground text-xs font-medium transition-all active:scale-[0.98]">
          Download
        </button>
      </div>
    </div>
  );
}
