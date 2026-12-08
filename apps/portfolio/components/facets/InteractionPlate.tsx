/*
 * InteractionPlate — Apple Pro Display XDR mockup PNG.
 *
 * Tightly cropped (no external padding) — the device fills nearly the
 * full canvas of the source image, so the rendered display extends as
 * close to the viewport edges as possible.
 *
 * Source: 02 - Apple Pro Display XDR - Horizontal Mockup copy.png
 *   - 3994 × 3060 px (~1.305 aspect, close to 4:3)
 *   - RGBA, transparent background
 *   - White screen area (treat as transparent for content overlay)
 */

import Image from "next/image";

export function InteractionPlate({ className }: { className?: string }) {
  return (
    <Image
      className={className}
      src="/mockups/studio-display.webp"
      alt="Apple Pro Display XDR — interaction work shown on screen"
      width={3994}
      height={3060}
      priority
      sizes="(min-width: 1024px) 1400px, 96vw"
    />
  );
}

/*
 * Screen bounds in fractional coordinates of the mockup PNG.
 * Measured by alpha-mask scan of the 3994×3060 source — re-measure if
 * the mockup swaps. Numbers reflect the transparent rectangle inside
 * the bezel (the actual screen area), not the device silhouette.
 *
 *   inner screen rect: left=203 top=212 right=3782 bottom=2226 (px)
 *   →                  5.08% / 6.93% / 89.63% / 65.85% (fractions)
 *   →                  3580×2015 px, aspect 1.776 (≈16:9)
 */
export const SCREEN_BOUNDS = {
  imageWidth: 3994,
  imageHeight: 3060,
  aspectRatio: 3994 / 3060, // device aspect, ~1.305
  left: 0.0508,
  top: 0.0693,
  width: 0.8963,
  height: 0.6585,
};
