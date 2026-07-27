import { Check, Sparkles } from 'lucide-react';
import { useSettings } from '@/lib/settings-context';

interface UpgradeDialogProps {
  open: boolean;
  onClose: () => void;
}

const features = [
  'Export palette to CSS, Tailwind & JSON',
  'Unlimited downloads',
  'Save unlimited favorite palettes',
  'Full Trending palettes catalog',
  'Advanced WCAG accessibility checker',
  'Priority access to new features',
];

export function UpgradeDialog({ open, onClose }: UpgradeDialogProps) {
  const { unlockPro } = useSettings();

  if (!open) return null;

  const handleSubscribe = () => {
    // Demo unlock — real Stripe checkout will plug in here.
    unlockPro();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm fade-in"
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        className="w-full sm:max-w-md bg-card border border-border rounded-t-2xl sm:rounded-2xl p-6 flex flex-col gap-5 shadow-2xl"
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary to-chart-3 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-primary-foreground" />
            </div>
            <div>
              <h2 className="text-base font-bold font-display tracking-tight">Full Palette</h2>
              <p className="text-[11px] text-muted-foreground">Unlock the complete TAYF experience</p>
            </div>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-lg leading-none">✕</button>
        </div>

        <div className="rounded-xl bg-secondary/50 border border-border p-4 flex items-baseline gap-2">
          <span className="text-3xl font-bold font-display text-foreground">9.99 $</span>
          <span className="text-xs text-muted-foreground">· one-time · lifetime access</span>
        </div>

        <ul className="flex flex-col gap-2.5">
          {features.map(f => (
            <li key={f} className="flex items-start gap-2 text-sm text-foreground">
              <Check className="w-4 h-4 mt-0.5 text-primary shrink-0" />
              <span>{f}</span>
            </li>
          ))}
        </ul>

        <div className="flex flex-col gap-2">
          <button
            onClick={handleSubscribe}
            className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-medium font-display text-sm transition-all hover:opacity-90 active:scale-[0.98]"
          >
            Unlock Full Palette — 9.99 $
          </button>
          <button
            onClick={onClose}
            className="w-full py-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Maybe later
          </button>
        </div>

        <p className="text-[10px] text-muted-foreground text-center leading-relaxed">
          Demo mode — secure checkout will be enabled with the next release. No charge will be made.
        </p>
      </div>
    </div>
  );
}
