import { trendingPalettes } from '@/lib/color-utils';

interface TrendingPalettesProps {
  onSelect: (colors: string[]) => void;
}

export function TrendingPalettes({ onSelect }: TrendingPalettesProps) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-xs font-medium tracking-wider text-muted-foreground uppercase font-display">
        Trending Palettes
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {trendingPalettes.map(p => (
          <button
            key={p.name}
            onClick={() => onSelect(p.colors)}
            className="flex flex-col gap-1.5 p-2 rounded-lg bg-card hover:bg-accent/50 transition-all active:scale-[0.97] group"
          >
            <div className="flex rounded-md overflow-hidden h-8">
              {p.colors.map((c, i) => (
                <div key={i} className="flex-1" style={{ backgroundColor: c }} />
              ))}
            </div>
            <span className="text-[10px] text-muted-foreground group-hover:text-foreground transition-colors font-display">
              {p.name}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
