/**
 * Color extraction from images.
 * Uses a Web Worker for off-main-thread quantization, with a main-thread fallback.
 */
import { rgbToHex } from '@/lib/color-utils';

const MAX_DIM = 150;

/** Create a worker instance, returning null if it fails */
let _worker: Worker | null = null;
function getWorker(): Worker | null {
  if (_worker) return _worker;
  try {
    _worker = new Worker(
      new URL('./extract-colors.worker.ts', import.meta.url),
      { type: 'module' }
    );
  } catch {
    _worker = null;
  }
  return _worker;
}

/**
 * Extract dominant colors from an image file.
 * Uses a Web Worker by default, falls back to main thread.
 */
export async function extractColorsFromFile(file: File, count = 5): Promise<string[]> {
  const bitmap = await createImageBitmap(file);

  // Resize to small working size
  const { width, height } = resizeKeepAspectRatio(bitmap.width, bitmap.height, MAX_DIM);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    bitmap.close();
    return [];
  }

  ctx.drawImage(bitmap, 0, 0, width, height);
  const imageData = ctx.getImageData(0, 0, width, height);
  bitmap.close();

    const worker = getWorker();
  if (worker) {
    return extractViaWorker(worker, imageData, count);
  }

  // Fallback: process on main thread
  return extractOnMainThread(imageData.data, count);
}

/**
 * Extract colors via Web Worker — keeps UI responsive.
 */
function extractViaWorker(worker: Worker, imageData: ImageData, count: number): Promise<string[]> {
  // Clone pixel data BEFORE transferring — the transfer will detach the original buffer,
  // so the fallback path needs its own copy.
  const pixelCopy = new Uint8ClampedArray(imageData.data);
  const copyBuffer = pixelCopy.buffer as ArrayBuffer;

  return new Promise((resolve) => {
    const handler = (e: MessageEvent<{ colors?: string[]; error?: string }>) => {
      worker.removeEventListener('message', handler);
      if (e.data.error) {
        // Worker failed — fallback to main thread using the preserved copy
        console.warn('[Worker] Error:', e.data.error, '— falling back to main thread');
        resolve(extractOnMainThread(pixelCopy, count));
      } else {
        resolve(e.data.colors || []);
      }
    };
    worker.addEventListener('message', handler);

    // Transfer the buffer copy for zero-copy; original imageData.data stays intact
    worker.postMessage(
      { pixels: pixelCopy, count, width: imageData.width, height: imageData.height },
      [copyBuffer]
    );
  });
}

/**
 * Fallback: process pixels on the main thread if the worker is unavailable.
 */
function extractOnMainThread(pixels: Uint8ClampedArray, count: number): string[] {
  return quantizeSync(pixels, count);
}

/**
 * Pure quantization — shared logic between worker and main-thread fallback.
 */
function quantizeSync(pixels: Uint8ClampedArray, count: number): string[] {
  const bucketSize = 32;
  const bucketMap = new Map<number, { r: number; g: number; b: number; count: number }>();

  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];
    const a = pixels[i + 3];

    if (a < 128) continue;

    const br = Math.floor(r / bucketSize);
    const bg = Math.floor(g / bucketSize);
    const bb = Math.floor(b / bucketSize);
    const key = (br << 16) | (bg << 8) | bb;

    const existing = bucketMap.get(key);
    if (existing) {
      existing.r += r;
      existing.g += g;
      existing.b += b;
      existing.count += 1;
    } else {
      bucketMap.set(key, { r, g, b, count: 1 });
    }
  }

  if (bucketMap.size === 0) return [];

  const quantized: { hex: string; count: number; r: number; g: number; b: number }[] = [];
  for (const { r, g, b, count: c } of bucketMap.values()) {
    const avgR = Math.round(r / c);
    const avgG = Math.round(g / c);
    const avgB = Math.round(b / c);
    quantized.push({
      hex: rgbToHex(avgR, avgG, avgB),
      count: c,
      r: avgR,
      g: avgG,
      b: avgB,
    });
  }

  quantized.sort((a, b) => b.count - a.count);

  const topCandidates = quantized.slice(0, Math.min(count * 3, quantized.length));
  topCandidates.sort((a, b) => rgbToHue(a.r, a.g, a.b) - rgbToHue(b.r, b.g, b.b));

  const result: string[] = [];
  if (topCandidates.length <= count) {
    for (const c of topCandidates) {
      if (!result.includes(c.hex)) result.push(c.hex);
    }
  } else {
    const step = topCandidates.length / count;
    for (let i = 0; i < count; i++) {
      const idx = Math.min(Math.round(i * step), topCandidates.length - 1);
      if (!result.includes(topCandidates[idx].hex)) {
        result.push(topCandidates[idx].hex);
      }
    }
    if (result.length < count) {
      for (const c of topCandidates) {
        if (!result.includes(c.hex)) result.push(c.hex);
        if (result.length >= count) break;
      }
    }
  }

  return result.slice(0, count);
}

function rgbToHue(r: number, g: number, b: number): number {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max === min) return 0;
  const d = max - min;
  let h = 0;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
  else if (max === g) h = ((b - r) / d + 2) / 6;
  else h = ((r - g) / d + 4) / 6;
  return h * 360;
}

function resizeKeepAspectRatio(w: number, h: number, max: number): { width: number; height: number } {
  if (w <= max && h <= max) return { width: w, height: h };
  const ratio = Math.min(max / w, max / h);
  return {
    width: Math.round(w * ratio),
    height: Math.round(h * ratio),
  };
}
