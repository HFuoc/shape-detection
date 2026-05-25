import type { Stroke, RecognizedShape } from '../types';
import {
  calculateDistance,
  calculateStrokeLength,
  getBoundingBox,
  simplifyPoints,
  getVector,
  areVectorsParallel,
  areVectorsOrthogonal,
} from '../math/geometry';
import { isShapeClassifierReady, predictStrokeShapeType } from './annRecognizer';

const buildClassificationShape = (
  stroke: Stroke,
  bbox: ReturnType<typeof getBoundingBox>,
  label: 'circle' | 'square' | 'triangle',
): RecognizedShape | null => {
  if (label === 'circle') {
    const radius = Math.max(bbox.width, bbox.height) / 2;
    return {
      id: stroke.id,
      type: 'circle',
      x: bbox.centerX,
      y: bbox.centerY,
      radius,
      color: stroke.color,
      thickness: stroke.thickness,
      rotation: 0,
    };
  }

  if (label === 'square') {
    return {
      id: stroke.id,
      type: 'square',
      x: bbox.minX,
      y: bbox.minY,
      width: bbox.width,
      height: bbox.height,
      color: stroke.color,
      thickness: stroke.thickness,
      rotation: 0,
    };
  }

  if (label === 'triangle') {
    const closedPts = [...stroke.points, stroke.points[0]];
    const epsilon = Math.max(8, Math.max(bbox.width, bbox.height) * 0.04);
    const simplified = simplifyPoints(closedPts, epsilon);
    const points = simplified.length > 1 ? simplified.slice(0, -1) : stroke.points;

    return {
      id: stroke.id,
      type: 'triangle',
      x: bbox.minX,
      y: bbox.minY,
      points,
      color: stroke.color,
      thickness: stroke.thickness,
      rotation: 0,
    };
  }

  return null;
};

export const recognizeShape = async (stroke: Stroke): Promise<RecognizedShape | null> => {
  const pts = stroke.points;
  if (pts.length < 10) return null;

  const startPt = pts[0];
  const endPt = pts[pts.length - 1];
  const strokeLength = calculateStrokeLength(pts);
  const startEndDist = calculateDistance(startPt, endPt);
  const bbox = getBoundingBox(pts);

  if (startEndDist > strokeLength * 0.9) {
    return {
      id: stroke.id,
      type: 'line',
      x: startPt.x,
      y: startPt.y,
      points: [startPt, endPt],
      color: stroke.color,
      thickness: stroke.thickness,
      rotation: 0,
    };
  }

  if (isShapeClassifierReady()) {
    const predictedType = await predictStrokeShapeType(stroke);
    if (predictedType) {
      const annShape = buildClassificationShape(stroke, bbox, predictedType);
      if (annShape) return annShape;
    }
  }

  const maxDim = Math.max(bbox.width, bbox.height);
  const isClosed = startEndDist < maxDim * 0.3;

  if (isClosed) {
    const closedPts = [...pts, startPt];
    let epsilon = Math.max(8, maxDim * 0.04);
    let simplified = simplifyPoints(closedPts, epsilon);
    let verticesCount = simplified.length - 1;

    while (verticesCount > 4 && epsilon < maxDim * 0.15) {
      epsilon += Math.max(2, maxDim * 0.02);
      simplified = simplifyPoints(closedPts, epsilon);
      verticesCount = simplified.length - 1;
    }

    if (verticesCount === 3) {
      return {
        id: stroke.id,
        type: 'triangle',
        x: bbox.minX,
        y: bbox.minY,
        points: simplified,
        color: stroke.color,
        thickness: stroke.thickness,
        rotation: 0,
      };
    } else if (verticesCount === 4) {
      const p1 = simplified[0];
      const p2 = simplified[1];
      const p3 = simplified[2];
      const p4 = simplified[3];

      const v1 = getVector(p1, p2);
      const v2 = getVector(p2, p3);
      const v3 = getVector(p3, p4);
      const v4 = getVector(p4, p1);

      const isPair1Parallel = areVectorsParallel(v1, v3, 20);
      const isPair2Parallel = areVectorsParallel(v2, v4, 20);

      if (isPair1Parallel && isPair2Parallel) {
        const isOrthogonal1 = areVectorsOrthogonal(v1, v2, 25);
        const isOrthogonal2 = areVectorsOrthogonal(v2, v3, 25);

        if (isOrthogonal1 && isOrthogonal2) {
          const sideRatio = Math.min(bbox.width, bbox.height) / Math.max(bbox.width, bbox.height);
          return {
            id: stroke.id,
            type: sideRatio > 0.82 ? 'square' : 'rectangle',
            x: bbox.minX,
            y: bbox.minY,
            width: bbox.width,
            height: bbox.height,
            color: stroke.color,
            thickness: stroke.thickness,
            rotation: 0,
          };
        }

        return {
          id: stroke.id,
          type: 'parallelogram',
          x: bbox.minX,
          y: bbox.minY,
          points: simplified,
          color: stroke.color,
          thickness: stroke.thickness,
          rotation: 0,
        };
      } else if (isPair1Parallel || isPair2Parallel) {
        return {
          id: stroke.id,
          type: 'trapezoid',
          x: bbox.minX,
          y: bbox.minY,
          points: simplified,
          color: stroke.color,
          thickness: stroke.thickness,
          rotation: 0,
        };
      }

      return {
        id: stroke.id,
        type: 'polygon',
        x: bbox.minX,
        y: bbox.minY,
        points: simplified,
        color: stroke.color,
        thickness: stroke.thickness,
        rotation: 0,
      };
    } else if (verticesCount > 4) {
      const circlePerimeter = Math.PI * maxDim;
      const circleDiff = Math.abs(strokeLength - circlePerimeter) / circlePerimeter;

      if (circleDiff < 0.25) {
        return {
          id: stroke.id,
          type: 'circle',
          x: bbox.centerX,
          y: bbox.centerY,
          radius: maxDim / 2,
          color: stroke.color,
          thickness: stroke.thickness,
          rotation: 0,
        };
      }
    }
  }

  return null;
};
