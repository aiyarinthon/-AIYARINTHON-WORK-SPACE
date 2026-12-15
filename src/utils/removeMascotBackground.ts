const processedCache = new Map<string, Promise<string>>();

export function getTransparentMascotUrl(src: string): Promise<string> {
  if (!src) return Promise.resolve(src);
  const existing = processedCache.get(src);
  if (existing) return existing;

  const task = new Promise<string>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';

    img.onload = () => {
      try {
        const maxDim = 900;
        const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(src);
          return;
        }

        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;

        // Sample corner background color from top-left
        const sampleIdx = (Math.min(4, w - 1) + Math.min(4, h - 1) * w) * 4;
        const bgR = data[sampleIdx];
        const bgG = data[sampleIdx + 1];
        const bgB = data[sampleIdx + 2];

        const total = w * h;
        const visited = new Uint8Array(total);
        const isBg = new Uint8Array(total);
        const queue = new Int32Array(total);
        let head = 0;
        let tail = 0;

        const enqueue = (idx: number) => {
          if (visited[idx]) return;
          visited[idx] = 1;
          queue[tail++] = idx;
        };

        // Seed flood fill from all 4 edges
        for (let x = 0; x < w; x++) {
          enqueue(x);
          enqueue((h - 1) * w + x);
        }
        for (let y = 0; y < h; y++) {
          enqueue(y * w);
          enqueue(y * w + (w - 1));
        }

        const isBackgroundPixel = (idx: number): boolean => {
          const p = idx * 4;
          const r = data[p];
          const g = data[p + 1];
          const b = data[p + 2];
          const dr = r - bgR;
          const dg = g - bgG;
          const db = b - bgB;
          const dist = Math.sqrt(dr * dr + dg * dg + db * db);
          const sat = Math.max(r, g, b) - Math.min(r, g, b);

          // Remove small corner mark in bottom-right cleanly
          const x = idx % w;
          const y = Math.floor(idx / w);
          if (x > w * 0.86 && y > h * 0.86 && sat < 24 && r > 180) {
            return true;
          }

          return dist < 34 && sat < 28;
        };

        while (head < tail) {
          const idx = queue[head++];
          if (!isBackgroundPixel(idx)) continue;
          isBg[idx] = 1;

          const x = idx % w;
          const y = (idx - x) / w;
          if (x > 0) enqueue(idx - 1);
          if (x < w - 1) enqueue(idx + 1);
          if (y > 0) enqueue(idx - w);
          if (y < h - 1) enqueue(idx + w);
        }

        // Apply transparency and soft edge anti-aliasing
        let minX = w;
        let minY = h;
        let maxX = 0;
        let maxY = 0;

        for (let idx = 0; idx < total; idx++) {
          const p = idx * 4;
          if (isBg[idx]) {
            data[p + 3] = 0;
            continue;
          }

          const x = idx % w;
          const y = (idx - x) / w;

          // Feather pixels directly touching background if low-saturation
          const touchesBg =
            (x > 0 && isBg[idx - 1]) ||
            (x < w - 1 && isBg[idx + 1]) ||
            (y > 0 && isBg[idx - w]) ||
            (y < h - 1 && isBg[idx + w]);

          if (touchesBg) {
            const r = data[p];
            const g = data[p + 1];
            const b = data[p + 2];
            const dr = r - bgR;
            const dg = g - bgG;
            const db = b - bgB;
            const dist = Math.sqrt(dr * dr + dg * dg + db * db);
            const sat = Math.max(r, g, b) - Math.min(r, g, b);
            if (sat < 26 && dist < 56) {
              data[p + 3] = Math.max(0, Math.min(255, Math.round(((dist - 24) / 32) * 255)));
            }
          }

          if (data[p + 3] > 20) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }

        ctx.putImageData(imageData, 0, 0);

        if (maxX <= minX || maxY <= minY) {
          resolve(src);
          return;
        }

        const pad = 6;
        const cx = Math.max(0, minX - pad);
        const cy = Math.max(0, minY - pad);
        const cw = Math.min(w - cx, maxX - minX + pad * 2);
        const ch = Math.min(h - cy, maxY - minY + pad * 2);

        const outCanvas = document.createElement('canvas');
        outCanvas.width = cw;
        outCanvas.height = ch;
        const outCtx = outCanvas.getContext('2d');
        if (!outCtx) {
          resolve(src);
          return;
        }
        outCtx.drawImage(canvas, cx, cy, cw, ch, 0, 0, cw, ch);
        resolve(outCanvas.toDataURL('image/png'));
      } catch {
        resolve(src);
      }
    };

    img.onerror = () => resolve(src);
    img.src = src;
  });

  processedCache.set(src, task);
  return task;
}
