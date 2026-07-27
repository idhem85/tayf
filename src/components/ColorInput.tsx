import { useState, useCallback } from 'react';
import { parseColorInput } from '@/lib/color-utils';

interface ColorInputProps {
  value: string;
  onChange: (hex: string) => void;
}

export function ColorInput({ value, onChange }: ColorInputProps) {
  const [textValue, setTextValue] = useState(value);
  const [error, setError] = useState(false);

  const handleTextChange = useCallback((text: string) => {
    setTextValue(text);
    const parsed = parseColorInput(text);
    if (parsed) {
      setError(false);
      onChange(parsed);
    } else {
      setError(text.length > 2);
    }
  }, [onChange]);

  const handleNativeChange = useCallback((hex: string) => {
    onChange(hex);
    setTextValue(hex);
    setError(false);
  }, [onChange]);

  const randomColor = useCallback(() => {
    const hex = '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
    onChange(hex);
    setTextValue(hex);
    setError(false);
  }, [onChange]);

  return (
    <div className="flex flex-col gap-3">
      <label className="text-xs font-medium tracking-wider text-muted-foreground uppercase font-display">
        Base Color
      </label>
      <div className="flex items-center gap-3">
        <button
          onClick={() => document.getElementById('native-picker')?.click()}
          className="relative h-12 w-12 shrink-0 rounded-lg overflow-hidden color-swatch-shadow transition-transform active:scale-95"
          style={{ backgroundColor: value }}
          aria-label="Pick color"
        >
          <input
            id="native-picker"
            type="color"
            value={value}
            onChange={e => handleNativeChange(e.target.value)}
            className="absolute inset-0 opacity-0 cursor-pointer"
          />
        </button>
        <div className="relative flex-1">
          <input
            type="text"
            value={textValue}
            onChange={e => handleTextChange(e.target.value)}
            placeholder="#FF5733 or rgb(255,87,51)"
            className={`w-full h-12 px-4 rounded-lg bg-input text-foreground font-mono text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 transition-all ${
              error ? 'focus:ring-destructive ring-1 ring-destructive' : 'focus:ring-ring'
            }`}
          />
          {error && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-destructive">
              Invalid
            </span>
          )}
        </div>
        <button
          onClick={randomColor}
          className="h-12 px-4 rounded-lg bg-secondary text-secondary-foreground text-sm font-medium transition-all hover:bg-accent active:scale-95 font-display"
          aria-label="Random color"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="1" y="1" width="22" height="22" rx="4" />
            <circle cx="8" cy="8" r="1.5" fill="currentColor" />
            <circle cx="16" cy="8" r="1.5" fill="currentColor" />
            <circle cx="8" cy="16" r="1.5" fill="currentColor" />
            <circle cx="16" cy="16" r="1.5" fill="currentColor" />
            <circle cx="12" cy="12" r="1.5" fill="currentColor" />
          </svg>
        </button>
      </div>
    </div>
  );
}
