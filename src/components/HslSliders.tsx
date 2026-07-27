import { useCallback } from 'react';
import type { HSL } from '@/lib/color-utils';
import { hslToRgb, rgbToHex } from '@/lib/color-utils';

interface HslSlidersProps {
  hsl: HSL;
  onChange: (hex: string) => void;
}

export function HslSliders({ hsl, onChange }: HslSlidersProps) {
  const update = useCallback((h: number, s: number, l: number) => {
    const { r, g, b } = hslToRgb(h, s, l);
    onChange(rgbToHex(r, g, b));
  }, [onChange]);

  const sliders = [
    { label: 'Hue', value: hsl.h, max: 360, unit: '°',
      bg: `linear-gradient(to right, hsl(0,${hsl.s}%,${hsl.l}%), hsl(60,${hsl.s}%,${hsl.l}%), hsl(120,${hsl.s}%,${hsl.l}%), hsl(180,${hsl.s}%,${hsl.l}%), hsl(240,${hsl.s}%,${hsl.l}%), hsl(300,${hsl.s}%,${hsl.l}%), hsl(360,${hsl.s}%,${hsl.l}%))`,
      change: (v: number) => update(v, hsl.s, hsl.l) },
    { label: 'Saturation', value: hsl.s, max: 100, unit: '%',
      bg: `linear-gradient(to right, hsl(${hsl.h},0%,${hsl.l}%), hsl(${hsl.h},100%,${hsl.l}%))`,
      change: (v: number) => update(hsl.h, v, hsl.l) },
    { label: 'Lightness', value: hsl.l, max: 100, unit: '%',
      bg: `linear-gradient(to right, hsl(${hsl.h},${hsl.s}%,0%), hsl(${hsl.h},${hsl.s}%,50%), hsl(${hsl.h},${hsl.s}%,100%))`,
      change: (v: number) => update(hsl.h, hsl.s, v) },
  ];

  return (
    <div className="flex flex-col gap-4 md:gap-4">
      <h3 className="text-xs font-medium tracking-wider text-muted-foreground uppercase font-display">
        Adjust HSL
      </h3>
      {sliders.map(s => (
        <div key={s.label} className="flex flex-col gap-1.5">
          <div className="flex justify-between text-xs md:text-xs">
            <span className="text-muted-foreground">{s.label}</span>
            <span className="font-mono text-foreground">{s.value}{s.unit}</span>
          </div>
          <input
            type="range"
            min={0}
            max={s.max}
            value={s.value}
            onChange={e => s.change(+e.target.value)}
            className="slider-track w-full"
            style={{ background: s.bg }}
          />
        </div>
      ))}
    </div>
  );
}
