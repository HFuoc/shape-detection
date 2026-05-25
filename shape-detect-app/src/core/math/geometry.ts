import type { Point } from '../types';

export const calculateDistance = (p1: Point, p2: Point) => {
  return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
};

export const calculateStrokeLength = (points: Point[]) => {
  let length = 0;
  for (let i = 1; i < points.length; i++) {
    length += calculateDistance(points[i - 1], points[i]);
  }
  return length;
};

export const getBoundingBox = (points: Point[]) => {
  if (points.length === 0) return { minX: 0, maxX: 0, minY: 0, maxY: 0, width: 0, height: 0, centerX: 0, centerY: 0 };
  
  let minX = points[0].x;
  let maxX = points[0].x;
  let minY = points[0].y;
  let maxY = points[0].y;

  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }

  const width = maxX - minX;
  const height = maxY - minY;

  return {
    minX, maxX, minY, maxY, width, height,
    centerX: minX + width / 2,
    centerY: minY + height / 2
  };
};

export const getPerpendicularDistance = (pt: Point, lineStart: Point, lineEnd: Point) => {
  const dx = lineEnd.x - lineStart.x;
  const dy = lineEnd.y - lineStart.y;
  
  const mag = Math.sqrt(dx * dx + dy * dy);
  if (mag > 0) {
    return Math.abs((lineEnd.y - lineStart.y) * pt.x - (lineEnd.x - lineStart.x) * pt.y + lineEnd.x * lineStart.y - lineEnd.y * lineStart.x) / mag;
  }
  return calculateDistance(pt, lineStart);
};

export const simplifyPoints = (points: Point[], epsilon: number): Point[] => {
  if (points.length < 3) return points;

  let dmax = 0;
  let index = 0;
  const end = points.length - 1;

  for (let i = 1; i < end; i++) {
    const d = getPerpendicularDistance(points[i], points[0], points[end]);
    if (d > dmax) {
      index = i;
      dmax = d;
    }
  }

  if (dmax > epsilon) {
    const recResults1 = simplifyPoints(points.slice(0, index + 1), epsilon);
    const recResults2 = simplifyPoints(points.slice(index), epsilon);
    return recResults1.slice(0, recResults1.length - 1).concat(recResults2);
  } else {
    return [points[0], points[end]];
  }
};

export const getVector = (p1: Point, p2: Point) => ({ x: p2.x - p1.x, y: p2.y - p1.y });

export const getMagnitude = (v: Point) => Math.sqrt(v.x * v.x + v.y * v.y);

export const getDotProduct = (v1: Point, v2: Point) => v1.x * v2.x + v1.y * v2.y;

// Returns angle in degrees between two vectors (0 to 180)
export const getAngleBetweenVectors = (v1: Point, v2: Point) => {
  const mag1 = getMagnitude(v1);
  const mag2 = getMagnitude(v2);
  if (mag1 === 0 || mag2 === 0) return 0;
  
  // Clamp between -1 and 1 to avoid NaN from floating point inaccuracies
  const cosTheta = Math.max(-1, Math.min(1, getDotProduct(v1, v2) / (mag1 * mag2)));
  return Math.acos(cosTheta) * (180 / Math.PI);
};

export const areVectorsParallel = (v1: Point, v2: Point, toleranceDeg = 15) => {
  const angle = getAngleBetweenVectors(v1, v2);
  // Parallel vectors can have an angle of 0 or 180 degrees
  return angle <= toleranceDeg || angle >= (180 - toleranceDeg);
};

export const areVectorsOrthogonal = (v1: Point, v2: Point, toleranceDeg = 15) => {
  const angle = getAngleBetweenVectors(v1, v2);
  return Math.abs(angle - 90) <= toleranceDeg;
};
