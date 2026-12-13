import Phaser from 'phaser';
import { MAX_STARS } from '../core/save';

export const STAR_COUNT = MAX_STARS;

export function starPoints(cx: number, cy: number, radius: number): Phaser.Geom.Point[] {
  const points: Phaser.Geom.Point[] = [];
  for (let i = 0; i < 10; i += 1) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? radius : radius * 0.45;
    points.push(new Phaser.Geom.Point(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r));
  }
  return points;
}

/** Draws a fixed three-star rating row; `filled` counts how many are earned. */
export function drawStarRating(
  g: Phaser.GameObjects.Graphics,
  cx: number,
  cy: number,
  radius: number,
  gap: number,
  filled: number,
): void {
  const start = cx - ((STAR_COUNT - 1) * gap) / 2;
  for (let i = 0; i < STAR_COUNT; i += 1) {
    const on = i < filled;
    const points = starPoints(start + i * gap, cy, radius);
    g.fillStyle(on ? 0xffd24a : 0x2b2213, on ? 1 : 0.4);
    g.lineStyle(2.5, on ? 0x8a5a12 : 0x6b5a3c, on ? 1 : 0.75);
    g.fillPoints(points, true);
    g.strokePoints(points, true);
  }
}
