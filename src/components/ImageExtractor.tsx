import { useState, useCallback, useRef, useEffect } from 'react';
import { ImageUp, Loader2, X, Palette } from 'lucide-react';
import { extractColorsFromFile } from '@/lib/extract-colors';

interface ImageExtractorProps {
  onColorsExtracted: (colors: string[]) => void;
}

export function ImageExtractor({ onColorsExtracted }: ImageExtractorProps) {
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [extractedColors, setExtractedColors] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const prevPreviewRef = useRef<string | null>(null);

  // Revoke previous blob URL when preview changes or component unmounts
  useEffect(() => {
    return () => {
      if (prevPreviewRef.current) {
        URL.revokeObjectURL(prevPreviewRef.current);
      }
    };
  }, []);

  const processFile = useCallback(
    async (file: File) => {
      if (!file.type.startsWith('image/')) return;

      setProcessing(true);
      const blobUrl = URL.createObjectURL(file);

      // Revoke previous preview blob URL
      if (prevPreviewRef.current) {
        URL.revokeObjectURL(prevPreviewRef.current);
      }
      prevPreviewRef.current = blobUrl;
      setPreview(blobUrl);

      try {
        const colors = await extractColorsFromFile(file, 6);
        setExtractedColors(colors);
        onColorsExtracted(colors);
      } catch (err) {
        console.error('Color extraction failed:', err);
      } finally {
        setProcessing(false);
      }
    },
    [onColorsExtracted]
  );

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) processFile(file);
      e.target.value = '';
    },
    [processFile]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
  }, []);

  const reset = useCallback(() => {
    setPreview(null);
    setExtractedColors([]);
    setProcessing(false);
  }, []);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-medium tracking-wider text-muted-foreground uppercase font-display flex items-center gap-1.5">
          <ImageUp className="w-3 h-3" />
          Extract from Image
        </h3>
      </div>

      {preview ? (
        <div className="relative rounded-xl overflow-hidden bg-card border border-border">
          <div className="relative w-full h-40 md:h-48 flex items-center justify-center bg-black/20">
            <img
              src={preview}
              alt="Uploaded preview"
              className="max-w-full max-h-full object-contain"
            />

            {processing && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <div className="flex flex-col items-center gap-2">
                  <Loader2 className="w-6 h-6 text-primary animate-spin" />
                  <span className="text-xs text-white/80 font-medium">
                    Extracting colors...
                  </span>
                </div>
              </div>
            )}

            <button
              onClick={reset}
              className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/40 hover:bg-black/60 flex items-center justify-center text-white/80 hover:text-white transition-all"
              aria-label="Remove image"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {extractedColors.length > 0 && !processing && (
            <div className="p-2">
              <div className="flex rounded-lg overflow-hidden h-10">
                {extractedColors.map((hex, i) => (
                  <div
                    key={i}
                    className="flex-1 flex items-center justify-center"
                    style={{ backgroundColor: hex }}
                  >
                    <span className="text-[9px] font-mono font-medium text-white/90 drop-shadow-md">
                      {hex}
                    </span>
                  </div>
                ))}
              </div>
              <p className="mt-1.5 text-[9px] text-muted-foreground text-center">
                {extractedColors.length} colors extracted &mdash; applied as palette
              </p>
            </div>
          )}
        </div>
      ) : (
        <div
          onClick={() => fileInputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`
            relative flex flex-col items-center justify-center gap-2.5
            p-6 md:p-8 rounded-xl border-2 border-dashed cursor-pointer
            transition-all duration-200 touch-target
            ${
              dragging
                ? 'border-primary bg-primary/10 scale-[1.02]'
                : 'border-border bg-card/50 hover:bg-card hover:border-muted-foreground/30'
            }
          `}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
            aria-label="Upload image for color extraction"
          />

          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
            <ImageUp className="w-5 h-5 text-primary" />
          </div>

          <div className="text-center">
            <p className="text-sm font-medium text-foreground font-display">
              Upload an image
            </p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Drag & drop or click to browse
            </p>
          </div>

          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground/60">
            <Palette className="w-3 h-3" />
            <span>Extracts dominant colors from your photos and designs</span>
          </div>
        </div>
      )}
    </div>
  );
}
