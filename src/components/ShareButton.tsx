import { useState, useCallback } from 'react';
import { Share2, Check, Link } from 'lucide-react';
import { generateShareUrl, type PaletteState } from '@/lib/palette-url';
import { useIsMobile } from '@/hooks/use-mobile';

interface ShareButtonProps {
  paletteState: PaletteState;
  variant?: 'icon' | 'full';
}

export function ShareButton({ paletteState, variant = 'icon' }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);
  const isMobile = useIsMobile();

  const handleShare = useCallback(async () => {
    const url = generateShareUrl(paletteState);

    // On mobile, try the native Web Share API first
    if (isMobile && navigator.share) {
      try {
        await navigator.share({
          title: `TAYF — ${paletteState.hex} palette`,
          text: `Check out this ${paletteState.scheme} color palette: ${paletteState.colors.slice(0, 3).join(', ')}`,
          url,
        });
        return;
      } catch {
        // User cancelled or share failed — fall back to copy
      }
    }

    // Fallback: copy link to clipboard
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Final fallback for older browsers
      const ta = document.createElement('textarea');
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }

    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [paletteState, isMobile]);

  if (variant === 'full') {
    return (
      <button
        onClick={handleShare}
        className={`
          flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium
          transition-all active:scale-[0.97] touch-target
          ${copied
            ? 'bg-success text-success-foreground'
            : 'bg-secondary text-secondary-foreground hover:bg-accent'
          }
        `}
        aria-label={copied ? 'Link copied' : 'Share palette'}
      >
        {copied ? (
          <>
            <Check className="w-4 h-4" />
            <span>Link copied!</span>
          </>
        ) : (
          <>
            <Link className="w-4 h-4" />
            <span>Share</span>
          </>
        )}
      </button>
    );
  }

  return (
    <button
      onClick={handleShare}
      className={`
        w-9 h-9 rounded-lg flex items-center justify-center transition-all active:scale-90
        ${copied
          ? 'bg-success/20 text-success'
          : 'bg-secondary/60 hover:bg-secondary text-muted-foreground hover:text-foreground'
        }
      `}
      aria-label={copied ? 'Link copied' : 'Share palette'}
      title="Share palette link"
    >
      {copied ? (
        <Check className="w-4 h-4" />
      ) : (
        <Share2 className="w-4 h-4" />
      )}
    </button>
  );
}
