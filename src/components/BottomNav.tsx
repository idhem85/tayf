import { Palette, Eye, Flame, Droplets } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import type { SectionId } from '@/hooks/use-swipe';
import { SECTIONS } from '@/hooks/use-swipe';

interface BottomNavProps {
  activeSection: SectionId;
  onNavigate: (section: SectionId) => void;
}

const iconMap: Record<string, typeof Droplets> = {
  Droplets,
  Palette,
  Eye,
  Flame,
};

export function BottomNav({ activeSection, onNavigate }: BottomNavProps) {
  const isMobile = useIsMobile();

  // Only render on mobile
  if (!isMobile) return null;

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden"
      style={{
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      <div className="bg-card/95 backdrop-blur-xl border-t border-border">
        <div className="flex items-center justify-around py-1">
          {SECTIONS.map(({ id, label, icon }) => {
            const Icon = iconMap[icon];
            const isActive = activeSection === id;
            return (
              <button
                key={id}
                onClick={() => onNavigate(id)}
                className={`
                  flex flex-col items-center gap-0.5 py-2 px-3 min-w-[64px]
                  transition-all duration-200 relative
                  ${isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}
                `}
                aria-label={label}
                aria-current={isActive ? 'true' : undefined}
              >
                {/* Active indicator */}
                {isActive && (
                  <span className="absolute -top-px left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-primary" />
                )}
                <Icon className="w-5 h-5" />
                <span className="text-[9px] font-medium tracking-wider uppercase font-display">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
