import { useEffect, useRef, useState } from 'react';
import { Menu, Palette, Eye, Flame, Settings as SettingsIcon, Sparkles, Lock, Download } from 'lucide-react';
import { useSettings } from '@/lib/settings-context';
import { useInstallPrompt } from '@/hooks/use-register-sw';
import { useIsMobile } from '@/hooks/use-mobile';

interface HeaderMenuProps {
  onScrollTo: (id: string) => void;
  onOpenSettings: () => void;
  onOpenUpgrade: () => void;
}

export function HeaderMenu({ onScrollTo, onOpenSettings, onOpenUpgrade }: HeaderMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { isPro } = useSettings();
  const { isInstallable, install } = useInstallPrompt();
  const isMobile = useIsMobile();

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const go = (id: string) => { setOpen(false); onScrollTo(id); };

  // On mobile with bottom nav, only show settings & upgrade in header, not nav items
  const items = isMobile
    ? [
        { icon: SettingsIcon, label: 'Réglages', onClick: () => { setOpen(false); onOpenSettings(); } },
        { icon: isPro ? Sparkles : Lock, label: isPro ? 'Full Palette' : 'Full Palette', onClick: () => { setOpen(false); onOpenUpgrade(); }, badge: isPro ? 'Active' : 'Pro' },
      ]
    : [
        { icon: Palette, label: 'Palette', onClick: () => go('palette') },
        { icon: Eye, label: 'Live Preview', onClick: () => go('preview') },
        { icon: Flame, label: 'Trending Palettes', onClick: () => go('trending') },
      ];

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(o => !o)}
        aria-label="Menu"
        aria-expanded={open}
        className="w-9 h-9 md:w-10 md:h-10 rounded-lg bg-secondary/60 hover:bg-secondary text-foreground flex items-center justify-center transition-colors"
      >
        <Menu className="w-4 h-4 md:w-[18px] md:h-[18px]" />
      </button>

      {open && (
        <div className="absolute right-0 top-11 md:top-12 w-56 rounded-xl bg-card border border-border shadow-2xl overflow-hidden z-[80] fade-in py-1.5">
          {items.map(({ icon: Icon, label, onClick, badge }) => (
            <button
              key={label}
              onClick={onClick}
              className="w-full flex items-center gap-3 px-3 py-2.5 md:py-3 text-sm text-foreground hover:bg-secondary/70 transition-colors text-left touch-target"
            >
              <Icon className="w-4 h-4 text-muted-foreground shrink-0" />
              <span>{label}</span>
              {badge && (
                <span className="ml-auto text-[9px] font-semibold text-primary uppercase tracking-wider">
                  {badge}
                </span>
              )}
            </button>
          ))}

          {/* Desktop-only items below divider */}
          {!isMobile && (
            <>
              <div className="my-1 h-px bg-border" />

              {/* PWA Install Button */}
              {isInstallable && (
                <>
                  <button
                    onClick={() => { setOpen(false); install(); }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 md:py-3 text-sm text-foreground hover:bg-secondary/70 transition-colors text-left touch-target"
                  >
                    <Download className="w-4 h-4 text-primary shrink-0" />
                    <span>Install App</span>
                    <span className="ml-auto text-[9px] font-semibold text-primary uppercase tracking-wider">PWA</span>
                  </button>
                  <div className="my-1 h-px bg-border" />
                </>
              )}

              <button
                onClick={() => { setOpen(false); onOpenSettings(); }}
                className="w-full flex items-center gap-3 px-3 py-2.5 md:py-3 text-sm text-foreground hover:bg-secondary/70 transition-colors text-left touch-target"
              >
                <SettingsIcon className="w-4 h-4 text-muted-foreground shrink-0" />
                Réglages
              </button>

              <button
                onClick={() => { setOpen(false); onOpenUpgrade(); }}
                className="w-full flex items-center gap-3 px-3 py-2.5 md:py-3 text-sm text-foreground hover:bg-secondary/70 transition-colors text-left touch-target"
              >
                {isPro ? (
                  <>
                    <Sparkles className="w-4 h-4 text-primary shrink-0" />
                    <span>Full Palette</span>
                    <span className="ml-auto text-[9px] font-semibold text-primary uppercase tracking-wider">Active</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4 text-muted-foreground shrink-0" />
                    <span>Full Palette</span>
                    <span className="ml-auto text-[9px] font-semibold text-muted-foreground uppercase tracking-wider">Pro</span>
                  </>
                )}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
