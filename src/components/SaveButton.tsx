import { useState, useCallback } from 'react';
import { Heart, Loader2 } from 'lucide-react';
import { useSettings } from '@/lib/settings-context';

interface SaveButtonProps {
  isSaved: boolean;
  onToggle: () => boolean;
}

export function SaveButton({ isSaved, onToggle }: SaveButtonProps) {
  const [animating, setAnimating] = useState(false);

  const handleClick = useCallback(() => {
    setAnimating(true);
    onToggle();
    // Brief animation feedback
    setTimeout(() => setAnimating(false), 400);
  }, [onToggle]);

  return (
    <button
      onClick={handleClick}
      className={`
        w-9 h-9 rounded-lg flex items-center justify-center transition-all active:scale-90
        ${animating ? 'scale-110' : ''}
        ${isSaved
          ? 'bg-primary/15 text-primary'
          : 'bg-secondary/60 hover:bg-secondary text-muted-foreground hover:text-foreground'
        }
      `}
      aria-label={isSaved ? 'Remove from favorites' : 'Save to favorites'}
      title={isSaved ? 'Remove from favorites' : 'Save to favorites'}
    >
      <Heart
        className={`w-4 h-4 transition-all duration-200 ${
          isSaved ? 'fill-primary scale-110' : ''
        } ${animating && !isSaved ? 'scale-125' : ''}`}
      />
    </button>
  );
}
