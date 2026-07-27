/**
 * Web Worker for color extraction.
 * Receives raw pixel data (Uint8ClampedArray) and returns extracted hex colors.
 * Runs off the main thread to avoid UI jank.
 */

// Handle messages from the main thread
self.onmessage = (e: MessageEvent<{ pixels: Uint8ClampedArray; count: number; width: number; height: number }>) => {
  const { pixels, count } = e.data;

  try {
    const colors = quantize(pixels, count);
    self.postMessage({ colors });
  } catch (err) {
    self.postMessage({ error: (err as Error).message });
  }
};

/**
 * Pure quantization logic — no DOM needed, works on pixel data only.
 */
function quantize(pixels: Uint8ClampedArray, count: number): string[] {
  const bucketSize = 32; // 256 / 8 = 8×8×8 buckets
  const bucketMap = new Map<number, { r: number; g: number; b: number; count: number }>();

  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];
    const a = pixels[i + 3];

    // Skip transparent pixels
    if (a < 128) continue;

    // Bucket index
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

  // Step 2: Calculate average color for each bucket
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

  // Step 3: Sort by frequency (descending)
  quantized.sort((a, b) => b.count - a.count);

  // Step 4: Take top candidates and spread them by hue diversity
  const topCandidates = quantized.slice(0, Math.min(count * 3, quantized.length));

  // Sort by hue for a balanced palette
  topCandidates.sort((a, b) => rgbToHue(a.r, a.g, a.b) - rgbToHue(b.r, b.g, b.b));

  // Pick evenly-spaced colors from hue-sorted list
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
    // Fill remaining slots if duplicates
    if (result.length < count) {
      for (const c of topCandidates) {
        if (!result.includes(c.hex)) result.push(c.hex);
        if (result.length >= count) break;
      }
    }
  }

  return result.slice(0, count);
}

/** Convert RGB to hex string */
function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
}

/** Calculate approximate hue from RGB (0-360) */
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
