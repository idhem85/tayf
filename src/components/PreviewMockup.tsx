import { useState } from 'react';
import { toast } from 'sonner';
import { contrastRatio, getWcagRating } from '@/lib/color-utils';
import { useSettings } from '@/lib/settings-context';

interface PreviewMockupProps {
  colors: string[];
  onSelectColor?: (hex: string) => void;
}

export function PreviewMockup({ colors, onSelectColor }: PreviewMockupProps) {
  const [hoverPrimary, setHoverPrimary] = useState(false);
  const [hoverSecondary, setHoverSecondary] = useState(false);
  const { format } = useSettings();

  if (colors.length < 3) return null;

  const bg = colors[0];
  const primary = colors[2];
  const accent = colors[colors.length - 1];
  const textOnBg = contrastRatio(bg, '#FFFFFF') > contrastRatio(bg, '#000000') ? '#FFFFFF' : '#000000';
  const textOnPrimary = contrastRatio(primary, '#FFFFFF') > contrastRatio(primary, '#000000') ? '#FFFFFF' : '#000000';
  const textOnAccent = contrastRatio(accent, '#FFFFFF') > contrastRatio(accent, '#000000') ? '#FFFFFF' : '#000000';

  const ratio = contrastRatio(bg, textOnBg);
  const wcag = getWcagRating(ratio);

  const vibrate = (pattern: number | number[]) => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(pattern); } catch { /* noop */ }
    }
  };

  const handlePrimary = async () => {
    vibrate(10);
    try {
      await navigator.clipboard.writeText(primary);
      toast.success(`Primary copied · ${primary}`);
    } catch {
      vibrate([20, 40, 20]);
      toast.error('Copy failed');
    }
  };

  const handleSecondary = () => {
    vibrate([8, 20, 8]);
    if (onSelectColor) {
      onSelectColor(accent);
      toast.success(`Base set to ${accent}`);
    } else {
      toast.message(`Accent · ${accent}`);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-medium tracking-wider text-muted-foreground uppercase font-display">
          Live Preview
        </h3>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-muted-foreground">
            Contrast {ratio.toFixed(1)}:1
          </span>
          <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${wcag.aa ? 'bg-success text-success-foreground' : 'bg-destructive text-destructive-foreground'}`}>
            {wcag.aaa ? 'AAA' : wcag.aa ? 'AA' : 'Fail'}
          </span>
        </div>
      </div>

      <div
        className="rounded-xl p-5 transition-colors duration-300 color-swatch-shadow"
        style={{ backgroundColor: bg, color: textOnBg }}
      >
        <h4 className="text-lg font-bold font-display mb-2" style={{ color: textOnBg }}>
          Preview Heading
        </h4>
        <p className="text-sm mb-4 opacity-80" style={{ color: textOnBg }}>
          This mockup shows how your palette looks in a real interface. Tap a button to try it.
        </p>
        <div className="flex gap-2 flex-wrap">
          <button
            type="button"
            onClick={handlePrimary}
            onMouseEnter={() => setHoverPrimary(true)}
            onMouseLeave={() => setHoverPrimary(false)}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 active:scale-95 cursor-pointer"
            style={{
              backgroundColor: primary,
              color: textOnPrimary,
              filter: hoverPrimary ? 'brightness(1.1)' : 'brightness(1)',
              boxShadow: hoverPrimary ? `0 4px 12px ${primary}66` : 'none',
            }}
            title={`Copy ${primary}`}
          >
            Primary Action
          </button>
          <button
            type="button"
            onClick={handleSecondary}
            onMouseEnter={() => setHoverSecondary(true)}
            onMouseLeave={() => setHoverSecondary(false)}
            className="px-4 py-2 rounded-lg text-sm font-medium border-2 transition-all duration-200 active:scale-95 cursor-pointer"
            style={{
              borderColor: accent,
              color: hoverSecondary ? textOnAccent : accent,
              backgroundColor: hoverSecondary ? accent : 'transparent',
            }}
            title={onSelectColor ? `Use ${accent} as base` : accent}
          >
            Secondary
          </button>
        </div>
        <div className="mt-4 flex gap-2">
          {colors.map((c, i) => (
            <div
              key={i}
              className="h-3 flex-1 rounded-full first:rounded-l-full last:rounded-r-full"
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
