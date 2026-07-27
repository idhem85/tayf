import { useEffect, useRef, useCallback, useState } from 'react';

interface SwipeOptions {
  /** Minimum distance in px to trigger a swipe (default: 50) */
  threshold?: number;
  /** CSS selector for the swipe container */
  containerRef: React.RefObject<HTMLElement | null>;
  /** Called on swipe left */
  onSwipeLeft?: () => void;
  /** Called on swipe right */
  onSwipeRight?: () => void;
  /** Allow vertical scrolling while detecting horizontal swipes */
  allowVertical?: boolean;
}

/**
 * Hook to detect horizontal swipe gestures on a container element.
 * Ignores swipes with significant vertical movement to avoid conflicts with scrolling.
 */
export function useSwipe({
  threshold = 50,
  containerRef,
  onSwipeLeft,
  onSwipeRight,
  allowVertical = true,
}: SwipeOptions) {
  const startX = useRef(0);
  const startY = useRef(0);
  const isSwiping = useRef(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleTouchStart = (e: TouchEvent) => {
      startX.current = e.touches[0].clientX;
      startY.current = e.touches[0].clientY;
      isSwiping.current = false;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!startX.current) return;

      const deltaX = e.touches[0].clientX - startX.current;
      const deltaY = e.touches[0].clientY - startY.current;

      // If vertical movement is significant, don't treat as a swipe
      if (allowVertical && Math.abs(deltaY) > Math.abs(deltaX)) {
        return;
      }

      if (Math.abs(deltaX) > threshold && !isSwiping.current) {
        isSwiping.current = true;

        if (deltaX > 0) {
          onSwipeRight?.();
        } else {
          onSwipeLeft?.();
        }
      }
    };

    const handleTouchEnd = () => {
      startX.current = 0;
      startY.current = 0;
      isSwiping.current = false;
    };

    el.addEventListener('touchstart', handleTouchStart, { passive: true });
    el.addEventListener('touchmove', handleTouchMove, { passive: true });
    el.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      el.removeEventListener('touchstart', handleTouchStart);
      el.removeEventListener('touchmove', handleTouchMove);
      el.removeEventListener('touchend', handleTouchEnd);
    };
  }, [threshold, containerRef, onSwipeLeft, onSwipeRight, allowVertical]);
}

/**
 * Sections of the app that can be navigated via swipe or bottom nav.
 */
export const SECTIONS = [
  { id: 'color', label: 'Color', icon: 'Droplets' },
  { id: 'palette', label: 'Palette', icon: 'Palette' },
  { id: 'preview', label: 'Preview', icon: 'Eye' },
  { id: 'trending', label: 'Trending', icon: 'Flame' },
] as const;

export type SectionId = (typeof SECTIONS)[number]['id'];

/**
 * Hook to manage the current active section for navigation.
 */
export function useSectionNavigation() {
  const [activeSection, setActiveSection] = useState<SectionId>('color');

  const goTo = useCallback((sectionId: SectionId) => {
    setActiveSection(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const goNext = useCallback(() => {
    const idx = SECTIONS.findIndex((s) => s.id === activeSection);
    if (idx < SECTIONS.length - 1) {
      goTo(SECTIONS[idx + 1].id);
    }
  }, [activeSection, goTo]);

  const goPrev = useCallback(() => {
    const idx = SECTIONS.findIndex((s) => s.id === activeSection);
    if (idx > 0) {
      goTo(SECTIONS[idx - 1].id);
    }
  }, [activeSection, goTo]);

  return { activeSection, setActiveSection, goTo, goNext, goPrev };
}
