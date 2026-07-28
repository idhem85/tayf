import { createFileRoute } from '@tanstack/react-router';
import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { ColorInput } from '@/components/ColorInput';
import { HslSliders } from '@/components/HslSliders';
import { PaletteDisplay } from '@/components/PaletteDisplay';
import { SchemeSelector } from '@/components/SchemeSelector';
import { PreviewMockup } from '@/components/PreviewMockup';
import { ExportPanel } from '@/components/ExportPanel';
import { TrendingPalettes } from '@/components/TrendingPalettes';
import { HeaderMenu } from '@/components/HeaderMenu';
import { SettingsDialog } from '@/components/SettingsDialog';
import { UpgradeDialog } from '@/components/UpgradeDialog';
import { BottomNav } from '@/components/BottomNav';
import { ShareButton } from '@/components/ShareButton';
import { SaveButton } from '@/components/SaveButton';
import { SavedPalettes } from '@/components/SavedPalettes';
import { ImageExtractor } from '@/components/ImageExtractor';
import { OnboardingDialog, hasSeenOnboarding } from '@/components/OnboardingDialog';
import { useFavorites } from '@/hooks/use-favorites';
import { getColorInfo, generateScheme, type SchemeMode } from '@/lib/color-utils';
import { useSettings } from '@/lib/settings-context';
import { useIsMobile } from '@/hooks/use-mobile';
import { useSwipe, useSectionNavigation } from '@/hooks/use-swipe';
import { decodePaletteFromParams, getPalettePageTitle, getPalettePageDescription, type PaletteState } from '@/lib/palette-url';
import tayfLogo from '@/assets/tayf-logo.png';

export const Route = createFileRoute('/')({
  component: Index,
  head: () => ({
    meta: [
      { title: 'TAYF — Color Spectrum & Palette Generator' },
      { name: 'description', content: 'TAYF Color Spectrum: generate beautiful, harmonious color palettes. Explore analogous, complementary, triadic and monochromatic schemes with real-time preview and export.' },
      { property: 'og:title', content: 'TAYF — Color Spectrum' },
      { property: 'og:description', content: 'Generate beautiful color palettes with real-time preview, WCAG contrast checking, and export to CSS/Tailwind/JSON.' },
    ],
  }),
});

function Index() {
  // Initial state: read from URL params if present
  function getInitialState(): { hex: string; scheme: SchemeMode; custom: string[] | null } {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const decoded = decodePaletteFromParams(params);
      if (decoded) {
        return {
          hex: decoded.hex,
          scheme: decoded.scheme,
          custom: decoded.colors.length > 0 ? decoded.colors : null,
        };
      }
    }
    return { hex: '#3D8B8B', scheme: 'analogous' as SchemeMode, custom: null };
  }

  const initial = getInitialState();

  const [baseHex, setBaseHex] = useState(initial.hex);
  const [scheme, setScheme] = useState<SchemeMode>(initial.scheme);
  const [customPalette, setCustomPalette] = useState<string[] | null>(initial.custom);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const { paletteSize } = useSettings();
  const isMobile = useIsMobile();
  const mainRef = useRef<HTMLDivElement>(null);
  const { activeSection, setActiveSection, goTo, goNext, goPrev } = useSectionNavigation();
  const { favorites, isSaved, toggle, remove, rename, clearAll } = useFavorites();
  const isInitialMount = useRef(true);

  // Show onboarding on first visit (skip if URL has palette params = shared link)
  useEffect(() => {
    if (!hasSeenOnboarding() && !window.location.search.includes('h=')) {
      // Small delay so the app renders first
      const timer = setTimeout(() => setOnboardingOpen(true), 600);
      return () => clearTimeout(timer);
    }
  }, []);

  const colorInfo = useMemo(() => getColorInfo(baseHex), [baseHex]);
  const generatedColors = useMemo(() => generateScheme(baseHex, scheme, paletteSize), [baseHex, scheme, paletteSize]);
  const displayColors = customPalette ?? generatedColors;

  // Sync URL with current palette state (replaceState to avoid history spam)
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    const params = new URLSearchParams();
    params.set('h', baseHex);
    params.set('s', scheme);
    if (customPalette && customPalette.length > 0) {
      params.set('c', customPalette.join(','));
    }
    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState(null, '', newUrl);

    // Update dynamic meta tags for social sharing
    const paletteState: PaletteState = { hex: baseHex, scheme, colors: displayColors };
    document.title = getPalettePageTitle(paletteState);
    const desc = getPalettePageDescription(paletteState);

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', document.title);

    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', desc);

    const twitterTitle = document.querySelector('meta[name="twitter:title"]');
    if (twitterTitle) twitterTitle.setAttribute('content', document.title);

    const twitterDesc = document.querySelector('meta[name="twitter:description"]');
    if (twitterDesc) twitterDesc.setAttribute('content', desc);
  }, [baseHex, scheme, customPalette, displayColors]);

  const handleBaseChange = useCallback((hex: string) => {
    setBaseHex(hex);
    setCustomPalette(null);
  }, []);

  const handleImageExtract = useCallback((colors: string[]) => {
    setCustomPalette(colors);
    if (colors.length > 0) setBaseHex(colors[0]);
  }, []);

  const handleTrendingSelect = useCallback((colors: string[]) => {
    setCustomPalette(colors);
    if (colors.length > 0) setBaseHex(colors[0]);
  }, []);

  const handleSwatchSelect = useCallback((hex: string) => {
    setBaseHex(hex);
    setCustomPalette(null);
  }, []);

  const handleSchemeChange = useCallback((s: SchemeMode) => {
    setScheme(s);
    setCustomPalette(null);
  }, []);

  const scrollTo = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  // Throttled scroll handler for mobile section detection
  const rafRef = useRef<number | null>(null);
  const handleScroll = useCallback(() => {
    if (!isMobile) return;
    if (rafRef.current !== null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const sections = ['color', 'palette', 'preview', 'trending'];
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight * 0.4 && rect.bottom > 0) {
            setActiveSection(id as any);
            break;
          }
        }
      }
    });
  }, [isMobile, setActiveSection]);

  // Swipe gestures for mobile
  useSwipe({
    containerRef: mainRef,
    threshold: 60,
    onSwipeLeft: goNext,
    onSwipeRight: goPrev,
  });

  const currentPaletteState: PaletteState = useMemo(
    () => ({ hex: baseHex, scheme, colors: displayColors }),
    [baseHex, scheme, displayColors]
  );

  return (
    <div className={`min-h-screen bg-background ${isMobile ? 'has-bottom-nav' : ''}`}>
      {/* Header */}
      <header className="sticky top-0 z-50 glass" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
        <div className="max-w-3xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <img
              src={tayfLogo}
              alt="TAYF Color Spectrum logo"
              className="w-9 h-9 md:w-10 md:h-10 rounded-md object-contain bg-white/95 p-0.5 shrink-0"
            />
            <div className="flex flex-col leading-tight min-w-0">
              <h1 className="text-sm md:text-base font-bold font-display text-foreground tracking-[0.2em]">TAYF</h1>
              <span className="text-[9px] md:text-[10px] font-mono text-muted-foreground tracking-wider truncate">
                {colorInfo.hex}
              </span>
            </div>
          </div>
          <HeaderMenu
            onScrollTo={scrollTo}
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenUpgrade={() => setUpgradeOpen(true)}
          />
        </div>
      </header>

      {/* Main content */}
      <main
        ref={mainRef}
        onScroll={handleScroll}
        className="max-w-3xl mx-auto px-3 md:px-4 py-4 md:py-6 flex flex-col gap-6 md:gap-8 mobile-snap-container"
      >
        {/* Color Input + Sliders */}
        <section id="color" className="flex flex-col gap-5 md:gap-6 fade-in swipe-section scroll-mt-20">
          <ColorInput value={baseHex} onChange={handleBaseChange} />
          <HslSliders hsl={colorInfo.hsl} onChange={handleBaseChange} />

          {/* Image extraction */}
          <ImageExtractor
            onColorsExtracted={handleImageExtract}
          />
        </section>

        {/* Scheme + Palette + Share */}
        <section
          id="palette"
          className="flex flex-col gap-5 md:gap-6 fade-in swipe-section scroll-mt-20"
          style={{ animationDelay: '0.05s' }}
        >
          <div className="flex items-center justify-between">
            <SchemeSelector
              value={scheme}
              onChange={handleSchemeChange}
            />
            <div className="flex items-center gap-1.5">
              <SaveButton
                isSaved={isSaved(baseHex, scheme)}
                onToggle={() => toggle(baseHex, scheme, displayColors)}
              />
              <ShareButton paletteState={currentPaletteState} variant="icon" />
            </div>
          </div>
          <PaletteDisplay colors={displayColors} onSelectColor={handleSwatchSelect} />
        </section>

        {/* Preview */}
        <section id="preview" className="fade-in swipe-section scroll-mt-20" style={{ animationDelay: '0.1s' }}>
          <PreviewMockup colors={displayColors} onSelectColor={handleSwatchSelect} />
        </section>

        {/* Export */}
        <section className="fade-in swipe-section scroll-mt-20" style={{ animationDelay: '0.15s' }}>
          <ExportPanel colors={displayColors} onUpgrade={() => setUpgradeOpen(true)} />
        </section>

        {/* Trending */}
        <section id="trending" className="fade-in swipe-section scroll-mt-20" style={{ animationDelay: '0.2s' }}>
          <TrendingPalettes onSelect={handleTrendingSelect} />
        </section>

        {/* Saved Palettes */}
        <section id="saved" className="fade-in swipe-section scroll-mt-20" style={{ animationDelay: '0.25s' }}>
          <SavedPalettes
            favorites={favorites}
            onSelect={(colors, hex, scheme) => {
              setCustomPalette(colors);
              setBaseHex(hex);
              setScheme(scheme as SchemeMode);
            }}
            onRemove={remove}
            onRename={rename}
            onClearAll={clearAll}
          />
        </section>

        {/* Spacer for bottom nav on mobile */}
        {isMobile && <div className="h-4" />}

        {/* Footer */}
        <footer className="py-4 md:py-6 text-center text-[10px] text-muted-foreground">
          TAYF · Built with precision · Colors rendered in sRGB
        </footer>
      </main>

      {/* Bottom Navigation (mobile only) */}
      <BottomNav activeSection={activeSection} onNavigate={goTo} />

      <SettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onUpgrade={() => setUpgradeOpen(true)}
      />
      <UpgradeDialog open={upgradeOpen} onClose={() => setUpgradeOpen(false)} />

      {/* Onboarding for new users */}
      <OnboardingDialog
        open={onboardingOpen}
        onClose={() => setOnboardingOpen(false)}
      />
    </div>
  );
}
