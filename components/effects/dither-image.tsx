"use client";

import { getImageProps } from "next/image";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";
import { hexToRgb, packRgb } from "@/lib/color";
import { BAYER, ditherIndex } from "@/lib/dither";
import { prefersReducedMotion } from "@/lib/math";

// How long the print takes to develop.
const DEVELOP_MS = 1400;

/**
 * A photo printed in the same ordered dither as the mountain range: the image
 * is sampled down to a grid of `pixel`-sized cells and each cell's brightness
 * is mapped across `tones` (darkest first) with the 8×8 Bayer matrix.
 *
 * The print develops from dark the first time it scrolls into view.
 *
 * It samples the narrowest of Next's resized copies that still gives every
 * cell its own pixel, not the full-size original: a 1374px photo decodes to
 * over 5 MB, for a grid a third as wide.
 */
export default function DitherImage({
  src,
  alt,
  tones,
  pixel = 1,
  className,
}: {
  src: string;
  alt: string;
  tones: readonly string[];
  pixel?: number;
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const toneKey = tones.join(",");
  // "url 640w, url 750w, …", or just the original if optimisation is off.
  const { srcSet = src } = getImageProps({ src, alt, fill: true }).props;

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { willReadFrequently: true });
    if (!wrap || !canvas || !ctx) return;

    const pal = new Uint32Array(
      toneKey.split(",").map((t) => packRgb(hexToRgb(t)))
    );
    const reduced = prefersReducedMotion();
    const photo = new Image();

    let cols = 0;
    let rows = 0;
    let lum = new Float32Array(0);
    let img: ImageData | null = null;
    let buf = new Uint32Array(0);
    // 0 → 1 while the print develops.
    let develop = reduced ? 1 : 0;
    let startedAt = -1;
    let raf = 0;

    const draw = () => {
      if (!img) return;
      const k = 1 - (1 - develop) ** 3;
      for (let y = 0; y < rows; y++) {
        const by = (y & 7) << 3;
        // Develops top to bottom, a little ahead of the overall fade.
        const row = Math.min(1, Math.max(0, k * 1.35 - (y / rows) * 0.35));
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x;
          buf[i] = pal[ditherIndex(lum[i] * row, pal.length, BAYER[by + (x & 7)])];
        }
      }
      ctx.putImageData(img, 0, 0);
    };

    const tick = (now: number) => {
      raf = 0;
      if (startedAt >= 0 && develop < 1) {
        develop = Math.min(1, (now - startedAt) / DEVELOP_MS);
      }
      draw();
      if (startedAt >= 0 && develop < 1) raf = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    // Sample the photo, cropped like object-fit: cover, down to one value per cell.
    const sample = () => {
      if (!photo.naturalWidth) return;
      const rect = wrap.getBoundingClientRect();
      cols = Math.max(8, Math.ceil(rect.width / pixel));
      rows = Math.max(8, Math.ceil(rect.height / pixel));
      canvas.width = cols;
      canvas.height = rows;
      canvas.style.width = `${cols * pixel}px`;
      canvas.style.height = `${rows * pixel}px`;

      const s = Math.max(cols / photo.naturalWidth, rows / photo.naturalHeight);
      const w = photo.naturalWidth * s;
      const h = photo.naturalHeight * s;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(photo, (cols - w) / 2, (rows - h) / 2, w, h);
      const data = ctx.getImageData(0, 0, cols, rows).data;

      // Luminance, stretched between the 2nd and 98th percentiles so every
      // photo uses the whole palette.
      const n = cols * rows;
      const hist = new Uint32Array(256);
      lum = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const o = i * 4;
        const v = 0.2126 * data[o] + 0.7152 * data[o + 1] + 0.0722 * data[o + 2];
        lum[i] = v;
        hist[v | 0]++;
      }
      let lo = 0;
      let hi = 255;
      for (let acc = 0; lo < 255 && (acc += hist[lo]) < n * 0.02; lo++);
      for (let acc = 0; hi > 0 && (acc += hist[hi]) < n * 0.02; hi--);
      const span = Math.max(1, hi - lo);
      for (let i = 0; i < n; i++) lum[i] = (lum[i] - lo) / span;

      img = ctx.createImageData(cols, rows);
      buf = new Uint32Array(img.data.buffer);
      draw();
    };

    const resize = new ResizeObserver(sample);
    const view = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || startedAt >= 0) return;
        startedAt = performance.now();
        view.disconnect();
        kick();
      },
      { threshold: 0.3 }
    );

    photo.onload = () => {
      sample();
      resize.observe(wrap);
      if (!reduced) view.observe(wrap);
    };
    // The narrowest copy at least as wide as the grid. The photos share the
    // cards' 4:3, so the width is the side that matters.
    const need = Math.ceil(wrap.getBoundingClientRect().width / pixel);
    const copies = srcSet.split(", ").map((entry) => {
      const [url, width] = entry.split(" ");
      return { url, width: parseInt(width) || Infinity };
    });
    photo.src = (copies.find((c) => c.width >= need) ?? copies[copies.length - 1]).url;

    return () => {
      photo.onload = null;
      cancelAnimationFrame(raf);
      resize.disconnect();
      view.disconnect();
    };
  }, [srcSet, toneKey, pixel]);

  return (
    <div
      ref={wrapRef}
      className={cn("overflow-hidden", className)}
      style={{ backgroundColor: tones[0] }}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={alt}
        className="block [image-rendering:pixelated]"
      />
    </div>
  );
}
