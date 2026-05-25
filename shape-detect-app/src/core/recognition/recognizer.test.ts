import { describe, expect, it } from 'vitest';
import type { Stroke } from '../types';
import { recognizeShape } from './recognizer';

const pointsFromCorners = (basePoints: Array<{ x: number; y: number }>, noise = 0) => {
  const points = [];

  for (let i = 0; i < basePoints.length - 1; i++) {
    const p1 = basePoints[i];
    const p2 = basePoints[i + 1];

    for (let j = 0; j < 15; j++) {
      const t = j / 15;
      const wobbleX = noise ? Math.sin((i + 1) * (j + 2)) * noise : 0;
      const wobbleY = noise ? Math.cos((i + 2) * (j + 1)) * noise : 0;

      points.push({
        x: p1.x + (p2.x - p1.x) * t + wobbleX,
        y: p1.y + (p2.y - p1.y) * t + wobbleY,
      });
    }
  }

  points.push(basePoints[basePoints.length - 1]);
  return points;
};

describe('recognizeShape', () => {
  it('should identify a messy isosceles trapezoid', async () => {
    const points = pointsFromCorners(
      [
        { x: 100, y: 200 },
        { x: 150, y: 100 },
        { x: 350, y: 100 },
        { x: 400, y: 200 },
        { x: 100, y: 200 },
      ],
      2,
    );

    const stroke: Stroke = { id: 'test-iso-trapezoid', points, color: 'black', thickness: 2 };
    const result = await recognizeShape(stroke);

    expect(result?.type).toBe('trapezoid');
  });

  it('should identify a messy right trapezoid', async () => {
    const points = pointsFromCorners(
      [
        { x: 100, y: 200 },
        { x: 100, y: 100 },
        { x: 300, y: 100 },
        { x: 400, y: 200 },
        { x: 100, y: 200 },
      ],
      2,
    );

    const stroke: Stroke = { id: 'test-right-trapezoid', points, color: 'black', thickness: 2 };
    const result = await recognizeShape(stroke);

    expect(result?.type).toBe('trapezoid');
  });

  it('should identify a messy irregular trapezoid', async () => {
    const points = pointsFromCorners(
      [
        { x: 100, y: 250 },
        { x: 180, y: 100 },
        { x: 300, y: 100 },
        { x: 450, y: 250 },
        { x: 100, y: 250 },
      ],
      2,
    );

    const stroke: Stroke = { id: 'test-irregular-trapezoid', points, color: 'black', thickness: 2 };
    const result = await recognizeShape(stroke);

    expect(result?.type).toBe('trapezoid');
  });

  it('should identify a messy rectangle', async () => {
    const points = pointsFromCorners(
      [
        { x: 100, y: 100 },
        { x: 400, y: 100 },
        { x: 400, y: 200 },
        { x: 100, y: 200 },
        { x: 100, y: 100 },
      ],
      2,
    );

    const stroke: Stroke = { id: 'test-rectangle', points, color: 'black', thickness: 2 };
    const result = await recognizeShape(stroke);

    expect(result?.type).toBe('rectangle');
  });

  it('should identify a square separately from a rectangle', async () => {
    const points = pointsFromCorners([
      { x: 100, y: 100 },
      { x: 240, y: 100 },
      { x: 240, y: 240 },
      { x: 100, y: 240 },
      { x: 100, y: 100 },
    ]);

    const stroke: Stroke = { id: 'test-square', points, color: 'black', thickness: 2 };
    const result = await recognizeShape(stroke);

    expect(result?.type).toBe('square');
  });

  it('should identify a parallelogram', async () => {
    const points = pointsFromCorners([
      { x: 140, y: 220 },
      { x: 220, y: 100 },
      { x: 420, y: 100 },
      { x: 340, y: 220 },
      { x: 140, y: 220 },
    ]);

    const stroke: Stroke = { id: 'test-parallelogram', points, color: 'black', thickness: 2 };
    const result = await recognizeShape(stroke);

    expect(result?.type).toBe('parallelogram');
  });
});
