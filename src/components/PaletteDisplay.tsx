import { useState, useCallback } from 'react';
import { getColorInfo, contrastRatio } from '@/lib/color-utils';
import { useSettings, simulateCvd } from '@/lib/settings-context';

interface PaletteDisplayProps {
  colors: string[];
  onSelectColor?: (hex: string) => void;
}

export function PaletteDisplay({ colors, onSelectColor }: PaletteDisplayProps) {
  const { format, colorBlindness } = useSettings();
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const formatValue = (hex: string) => {
    const info = getColorInfo(hex);
    if (format === 'rgb') return `rgb(${info.rgb.r}, ${info.rgb.g}, ${info.rgb.b})`;
    if (format === 'hsl') return `hsl(${info.hsl.h}, ${info.hsl.s}%, ${info.hsl.l}%)`;
    return info.hex;
  };

  const copyToClipboard = useCallback(async (hex: string, index: number) => {
    const text = formatValue(hex);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 1500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [format]);

  const textColor = (hex: string) => {
    const ratioWhite = contrastRatio(hex, '#FFFFFF');
    const ratioBlack = contrastRatio(hex, '#000000');
    return ratioWhite > ratioBlack ? '#FFFFFF' : '#000000';
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-medium tracking-wider text-muted-foreground uppercase font-display">
          Palette
        </h3>
        {colorBlindness !== 'none' && (
          <span className="text-[9px] font-mono text-primary uppercase tracking-wider">
            CVD: {colorBlindness}
          </span>
        )}
      </div>

      {/* Horizontal strip - taller on mobile for better touch target */}
      <div className="flex rounded-xl overflow-hidden h-28 md:h-28 color-swatch-shadow">
        {colors.map((hex, i) => {
          const displayHex = simulateCvd(hex, colorBlindness);
          return (
            <button
              key={i}
              className={`flex-1 flex items-end justify-center pb-2 md:pb-3 transition-all hover:flex-[1.3] active:scale-[0.98] ${
                copiedIndex === i ? 'copy-flash' : ''
              }`}
              style={{ backgroundColor: displayHex, color: textColor(displayHex) }}
              onClick={() => copyToClipboard(hex, i)}
              onDoubleClick={() => onSelectColor?.(hex)}
              title="Tap to copy · Double-tap to set as base"
            >
              <span className="text-[9px] md:text-[10px] font-mono font-medium opacity-90 tracking-wider">
                {copiedIndex === i ? '✓ Copied' : formatValue(hex).toUpperCase()}
              </span>
            </button>
          );
        })}
      </div>

      {/* Detail cards - single column on mobile, multi on desktop */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
        {colors.map((hex, i) => {
          const info = getColorInfo(hex);
          const swatch = simulateCvd(hex, colorBlindness);
          return (
            <div
              key={i}
              className="flex items-center gap-3 p-3 md:p-3 rounded-lg bg-card hover:bg-accent/50 transition-colors cursor-pointer group touch-target"
              onClick={() => copyToClipboard(hex, i)}
            >
              <div
                className="w-8 h-8 md:w-8 md:h-8 rounded-md shrink-0 color-swatch-shadow"
                style={{ backgroundColor: swatch }}
              />
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="font-mono text-xs text-foreground">{formatValue(hex)}</span>
                <span className="font-mono text-[10px] text-muted-foreground truncate">
                  {format !== 'hex' && `${info.hex} · `}
                  {format !== 'rgb' && `rgb(${info.rgb.r},${info.rgb.g},${info.rgb.b})`}
                </span>
              </div>
              <span className="ml-auto text-[10px] text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                {copiedIndex === i ? '✓' : 'Copy'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
