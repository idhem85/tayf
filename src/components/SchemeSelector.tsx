import type { SchemeMode } from '@/lib/color-utils';

const schemes: { mode: SchemeMode; label: string; icon: string }[] = [
  { mode: 'analogous', label: 'Analogous', icon: '◐' },
  { mode: 'complement', label: 'Complementary', icon: '◑' },
  { mode: 'triad', label: 'Triadic', icon: '△' },
  { mode: 'monochrome', label: 'Mono', icon: '▬' },
  { mode: 'split-complement', label: 'Split', icon: '⋈' },
];

interface SchemeSelectorProps {
  value: SchemeMode;
  onChange: (mode: SchemeMode) => void;
}

export function SchemeSelector({ value, onChange }: SchemeSelectorProps) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-xs font-medium tracking-wider text-muted-foreground uppercase font-display">
        Harmony
      </h3>
      <div className="flex flex-wrap gap-2">
        {schemes.map(s => (
          <button
            key={s.mode}
            onClick={() => onChange(s.mode)}
            className={`px-3 md:px-3 py-2.5 md:py-2 rounded-lg text-xs md:text-xs font-medium transition-all active:scale-95 font-display touch-target ${
              value === s.mode
                ? 'bg-primary text-primary-foreground shadow-md shadow-primary/25'
                : 'bg-secondary text-secondary-foreground hover:bg-accent'
            }`}
          >
            <span className="mr-1.5">{s.icon}</span>
            {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}
