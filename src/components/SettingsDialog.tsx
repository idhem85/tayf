import { Moon, Sun, Sparkles } from 'lucide-react';
import { useSettings, type ColorFormat, type ColorBlindness } from '@/lib/settings-context';

interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
  onUpgrade: () => void;
}

export function SettingsDialog({ open, onClose, onUpgrade }: SettingsDialogProps) {
  const s = useSettings();
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm fade-in"
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        className="w-full sm:max-w-md bg-card border border-border rounded-t-2xl sm:rounded-2xl p-5 flex flex-col gap-5 shadow-2xl max-h-[85vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold font-display tracking-tight">Réglages</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-lg leading-none">✕</button>
        </div>

        {/* Theme */}
        <Section label="Apparence">
          <div className="grid grid-cols-2 gap-2">
            <ToggleCard active={s.theme === 'dark'} onClick={() => s.setTheme('dark')} icon={<Moon className="w-4 h-4" />} label="Dark" />
            <ToggleCard active={s.theme === 'light'} onClick={() => s.setTheme('light')} icon={<Sun className="w-4 h-4" />} label="Light" />
          </div>
        </Section>

        {/* Default format */}
        <Section label="Format par défaut" hint="Format affiché et copié en priorité.">
          <div className="grid grid-cols-3 gap-2">
            {(['hex', 'rgb', 'hsl'] as ColorFormat[]).map(f => (
              <button
                key={f}
                onClick={() => s.setFormat(f)}
                className={`py-2 rounded-lg text-xs font-mono uppercase transition-all ${
                  s.format === f ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </Section>

        {/* Palette size */}
        <Section label={`Nombre de couleurs · ${s.paletteSize}`} hint="Entre 3 et 8.">
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={3}
              max={8}
              step={1}
              value={s.paletteSize}
              onChange={e => s.setPaletteSize(Number(e.target.value))}
              className="slider-track flex-1"
              style={{ background: 'linear-gradient(to right, var(--color-primary), var(--color-primary))' }}
            />
            <span className="font-mono text-xs text-muted-foreground w-6 text-right">{s.paletteSize}</span>
          </div>
        </Section>

        {/* Reduced motion */}
        <Section label="Animations réduites" hint="Désactive les transitions pour plus de confort visuel.">
          <Switch checked={s.reducedMotion} onChange={s.setReducedMotion} />
        </Section>

        {/* Color blindness */}
        <Section label="Simulation daltonisme" hint="Aperçu de la palette telle que perçue.">
          <div className="grid grid-cols-2 gap-2">
            {([
              ['none', 'Aucun'],
              ['protanopia', 'Protanopie'],
              ['deuteranopia', 'Deutéranopie'],
              ['tritanopia', 'Tritanopie'],
            ] as [ColorBlindness, string][]).map(([key, label]) => (
              <button
                key={key}
                onClick={() => s.setColorBlindness(key)}
                className={`py-2 rounded-lg text-xs font-medium transition-all ${
                  s.colorBlindness === key ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </Section>

        {/* Pro plan */}
        <Section label="Plan">
          {s.isPro ? (
            <div className="flex items-center justify-between p-3 rounded-lg bg-gradient-to-r from-primary/20 to-chart-3/20 border border-primary/30">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium">Full Palette actif</span>
              </div>
              <button onClick={s.resetPro} className="text-[10px] text-muted-foreground hover:text-foreground underline">Reset</button>
            </div>
          ) : (
            <button
              onClick={() => { onClose(); onUpgrade(); }}
              className="w-full p-3 rounded-lg bg-gradient-to-r from-primary to-chart-3 text-primary-foreground text-sm font-medium font-display flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
            >
              <Sparkles className="w-4 h-4" />
              Passer à Full Palette
            </button>
          )}
        </Section>
      </div>
    </div>
  );
}

function Section({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground font-display">{label}</h3>
        {hint && <p className="text-[10px] text-muted-foreground mt-0.5">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

function ToggleCard({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
        active ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function Switch({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`w-12 h-7 rounded-full transition-colors relative ${checked ? 'bg-primary' : 'bg-secondary'}`}
      aria-pressed={checked}
    >
      <span
        className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-background transition-transform ${checked ? 'translate-x-5' : ''}`}
      />
    </button>
  );
}
