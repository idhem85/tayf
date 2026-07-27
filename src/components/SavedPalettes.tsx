import { useState, useCallback, useRef, useEffect } from 'react';
import { Trash2, Heart, BookmarkX, Clock, PencilLine, Check } from 'lucide-react';
import { useSettings, simulateCvd } from '@/lib/settings-context';
import type { SavedPalette } from '@/hooks/use-favorites';

interface SavedPalettesProps {
  favorites: SavedPalette[];
  onSelect: (colors: string[], hex: string, scheme: string) => void;
  onRemove: (id: string) => void;
  onRename: (id: string, newName: string) => void;
  onClearAll: () => void;
}

export function SavedPalettes({
  favorites,
  onSelect,
  onRemove,
  onRename,
  onClearAll,
}: SavedPalettesProps) {
  const { colorBlindness } = useSettings();
  const [editingId, setEditingId] = useState<string | null>(null);

  if (favorites.length === 0) {
    return (
      <div className="flex flex-col gap-3">
        <h3 className="text-xs font-medium tracking-wider text-muted-foreground uppercase font-display">
          Saved Palettes
        </h3>
        <div className="flex flex-col items-center justify-center py-8 px-4 rounded-xl bg-card/50 border border-dashed border-border">
          <Heart className="w-8 h-8 text-muted-foreground/40 mb-2" />
          <p className="text-xs text-muted-foreground text-center">
            Save your favorite palettes to access them later
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-medium tracking-wider text-muted-foreground uppercase font-display flex items-center gap-1.5">
          <BookmarkX className="w-3 h-3" />
          Saved Palettes
          <span className="ml-1 text-[10px] font-mono text-muted-foreground/60">
            {favorites.length}
          </span>
        </h3>
        <button
          onClick={onClearAll}
          className="text-[10px] text-muted-foreground hover:text-destructive transition-colors flex items-center gap-1"
        >
          <Trash2 className="w-3 h-3" />
          Clear all
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
        {favorites.map((palette) => {
          const swatches = colorBlindness !== 'none'
            ? palette.colors.map((c) => simulateCvd(c, colorBlindness))
            : palette.colors;

          const isEditing = editingId === palette.id;

          return (
            <div
              key={palette.id}
              role="button"
              tabIndex={0}
              className="group relative flex flex-col rounded-lg bg-card hover:bg-accent/50 transition-all active:scale-[0.97] overflow-hidden cursor-pointer"
              onClick={() => {
                if (!isEditing) {
                  onSelect(palette.colors, palette.hex, palette.scheme);
                }
              }}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && !isEditing) {
                  e.preventDefault();
                  onSelect(palette.colors, palette.hex, palette.scheme);
                }
              }}
            >
              {/* Color strip */}
              <div className="flex h-12 overflow-hidden">
                {swatches.map((c, i) => (
                  <div
                    key={i}
                    className="flex-1"
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>

              {/* Info + actions */}
              <div className="px-2 py-1.5 flex items-center justify-between gap-1 min-w-0">
                <div
                  className="flex flex-col min-w-0 gap-0.5 flex-1"
                  onClick={(e) => {
                    if (isEditing) e.stopPropagation();
                  }}
                >
                  {isEditing ? (
                    <InlineNameEditor
                      currentName={palette.name}
                      onSave={(newName) => {
                        onRename(palette.id, newName);
                        setEditingId(null);
                      }}
                      onCancel={() => setEditingId(null)}
                    />
                  ) : (
                    <>
                      <span
                        className="text-[10px] font-mono text-foreground truncate"
                        title={palette.name}
                      >
                        {palette.name}
                      </span>
                      <span className="text-[9px] text-muted-foreground truncate font-display">
                        {palette.hex} · {palette.scheme}
                      </span>
                    </>
                  )}
                </div>

                {/* Actions: Edit + Delete */}
                <div className="flex items-center gap-0.5 shrink-0">
                  {!isEditing && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingId(palette.id);
                      }}
                      className="w-7 h-7 rounded-md bg-black/10 hover:bg-black/25 dark:bg-white/5 dark:hover:bg-white/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                      aria-label={`Rename ${palette.name}`}
                      title="Rename"
                    >
                      <PencilLine className="w-3 h-3 text-muted-foreground" />
                    </button>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemove(palette.id);
                    }}
                    className="w-7 h-7 rounded-md bg-black/10 hover:bg-black/25 dark:bg-white/5 dark:hover:bg-white/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                    aria-label={`Remove ${palette.name}`}
                    title="Remove"
                  >
                    <Trash2 className="w-3 h-3 text-muted-foreground" />
                  </button>
                </div>
              </div>

              {/* Saved time */}
              <div className="px-2 pb-1.5 flex items-center gap-1">
                <Clock className="w-2.5 h-2.5 text-muted-foreground/50" />
                <span className="text-[8px] text-muted-foreground/50">
                  {formatTimeAgo(palette.savedAt)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Inline input for renaming a palette */
function InlineNameEditor({
  currentName,
  onSave,
  onCancel,
}: {
  currentName: string;
  onSave: (name: string) => void;
  onCancel: () => void;
}) {
  const [value, setValue] = useState(currentName);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  const submit = useCallback(() => {
    const trimmed = value.trim();
    if (trimmed && trimmed !== currentName) {
      onSave(trimmed);
    } else {
      onCancel();
    }
  }, [value, currentName, onSave, onCancel]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        submit();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onCancel();
      }
    },
    [submit, onCancel]
  );

  return (
    <div className="flex items-center gap-1 min-w-0">
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={submit}
        onKeyDown={handleKeyDown}
        maxLength={40}
        className="w-full min-w-0 px-1 py-0.5 text-[10px] font-mono bg-input rounded border border-primary/50 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
      />
      <button
        onClick={(e) => {
          e.stopPropagation();
          submit();
        }}
        className="shrink-0 w-5 h-5 rounded flex items-center justify-center bg-primary/20 hover:bg-primary/30 text-primary transition-all"
        aria-label="Confirm rename"
      >
        <Check className="w-3 h-3" />
      </button>
    </div>
  );
}

function formatTimeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'yesterday';
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
}
