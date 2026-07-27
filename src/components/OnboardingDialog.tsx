import { useState, useCallback, useEffect } from 'react';
import {
  Palette,
  Sliders,
  Eye,
  Download,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  X,
} from 'lucide-react';

const STORAGE_KEY = 'tayf:onboarding-seen';

export function hasSeenOnboarding(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markOnboardingSeen() {
  try {
    localStorage.setItem(STORAGE_KEY, 'true');
  } catch { /* ignore */ }
}

interface Slide {
  icon: typeof Palette;
  title: string;
  description: string;
  color: string;
  bgGradient: string;
}

const slides: Slide[] = [
  {
    icon: Palette,
    title: 'Discover Color Harmonies',
    description:
      'Pick a base color and explore 5 harmony schemes — Analogous, Complementary, Triadic, Monochrome, and Split-Complement. TAYF generates a full palette instantly.',
    color: '#3D8B8B',
    bgGradient: 'from-[#3D8B8B]/20 via-[#3D8B8B]/5 to-transparent',
  },
  {
    icon: Sliders,
    title: 'Fine-Tune Every Shade',
    description:
      'Adjust Hue, Saturation, and Lightness with precision sliders. See real-time updates as you tweak — perfect for dialing in that exact color.',
    color: '#533483',
    bgGradient: 'from-[#533483]/20 via-[#533483]/5 to-transparent',
  },
  {
    icon: Eye,
    title: 'Preview & Check Accessibility',
    description:
      'See your palette in a live UI mockup. TAYF automatically checks WCAG contrast ratios (AA/AAA) so your designs are readable by everyone.',
    color: '#E94560',
    bgGradient: 'from-[#E94560]/20 via-[#E94560]/5 to-transparent',
  },
  {
    icon: Download,
    title: 'Share & Export',
    description:
      'Copy any color, share your palette via link, or export to CSS, Tailwind, or JSON. Install TAYF as a PWA for quick access anytime, even offline.',
    color: '#F2994A',
    bgGradient: 'from-[#F2994A]/20 via-[#F2994A]/5 to-transparent',
  },
];

interface OnboardingDialogProps {
  open: boolean;
  onClose: () => void;
}

export function OnboardingDialog({ open, onClose }: OnboardingDialogProps) {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<'left' | 'right'>('right');
  const totalSteps = slides.length;
  const isLastStep = step === totalSteps - 1;

  // Reset step when dialog opens
  useEffect(() => {
    if (open) setStep(0);
  }, [open]);

  const goNext = useCallback(() => {
    if (isLastStep) {
      markOnboardingSeen();
      onClose();
      return;
    }
    setDirection('right');
    setStep(s => s + 1);
  }, [isLastStep, onClose]);

  const goPrev = useCallback(() => {
    if (step === 0) return;
    setDirection('left');
    setStep(s => s - 1);
  }, [step]);

  const skip = useCallback(() => {
    markOnboardingSeen();
    onClose();
  }, [onClose]);

  if (!open) return null;

  const slide = slides[step];

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 backdrop-blur-md fade-in">
      <div
        className="relative w-full h-full sm:h-auto sm:max-w-lg sm:max-h-[85vh] sm:rounded-2xl bg-card border-0 sm:border sm:border-border shadow-2xl flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={skip}
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-muted-foreground hover:text-foreground transition-all"
          aria-label="Skip onboarding"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Slide content */}
        <div className="flex-1 flex flex-col">
          {/* Visual section */}
          <div
            className={`relative flex items-center justify-center h-1/2 sm:h-56 bg-gradient-to-b ${slide.bgGradient}`}
          >
            {/* Decorative circles */}
            <div
              className="absolute w-48 h-48 sm:w-64 sm:h-64 rounded-full opacity-10"
              style={{ backgroundColor: slide.color, transform: 'translate(-30%, -20%)' }}
            />
            <div
              className="absolute w-32 h-32 sm:w-40 sm:h-40 rounded-full opacity-15"
              style={{ backgroundColor: slide.color, transform: 'translate(40%, 30%)' }}
            />

            {/* Animated icon */}
            <div
              className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl flex items-center justify-center shadow-2xl transition-all duration-500"
              style={{
                backgroundColor: `${slide.color}20`,
                border: `2px solid ${slide.color}40`,
              }}
            >
              <slide.icon
                className="w-10 h-10 sm:w-12 sm:h-12 transition-all duration-500"
                style={{ color: slide.color }}
              />
            </div>
          </div>

          {/* Text section */}
          <div className="flex-1 flex flex-col px-6 sm:px-8 pb-6 sm:pb-8 pt-4 sm:pt-6 gap-3">
            {/* Step indicator */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
                {String(step + 1).padStart(2, '0')} / {String(totalSteps).padStart(2, '0')}
              </span>
              <div className="h-px flex-1 bg-border" />
            </div>

            {/* Title */}
            <h2
              className="text-xl sm:text-2xl font-bold font-display tracking-tight text-foreground"
            >
              {slide.title}
            </h2>

            {/* Description */}
            <p className="text-sm text-muted-foreground leading-relaxed">
              {slide.description}
            </p>

            {/* Spacer */}
            <div className="flex-1" />

            {/* Progress dots & navigation */}
            <div className="flex items-center justify-between gap-4 pt-2">
              {/* Dots */}
              <div className="flex items-center gap-2">
                {slides.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setDirection(i > step ? 'right' : 'left');
                      setStep(i);
                    }}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === step
                        ? 'w-6 bg-primary'
                        : 'w-1.5 bg-muted-foreground/30 hover:bg-muted-foreground/50'
                    }`}
                    aria-label={`Go to step ${i + 1}`}
                  />
                ))}
              </div>

              {/* Navigation buttons */}
              <div className="flex items-center gap-2">
                {step > 0 && (
                  <button
                    onClick={goPrev}
                    className="w-10 h-10 rounded-xl bg-secondary text-secondary-foreground flex items-center justify-center hover:bg-accent transition-all active:scale-95"
                    aria-label="Previous step"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                )}

                <button
                  onClick={goNext}
                  className="h-10 px-5 rounded-xl bg-primary text-primary-foreground font-medium text-sm font-display flex items-center gap-2 hover:opacity-90 transition-all active:scale-95 shadow-lg shadow-primary/25"
                >
                  {isLastStep ? (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Get Started
                    </>
                  ) : (
                    <>
                      Next
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Skip link */}
            {!isLastStep && (
              <button
                onClick={skip}
                className="text-[11px] text-muted-foreground hover:text-foreground transition-colors self-center mt-1"
              >
                Skip tutorial
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
