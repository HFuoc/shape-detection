export type Point = { x: number; y: number };

export type Stroke = {
  id: string;
  points: Point[];
  color: string;
  thickness: number;
};

export type ShapeType =
  | 'circle'
  | 'heptagon'
  | 'hexagon'
  | 'nonagon'
  | 'octagon'
  | 'pentagon'
  | 'square'
  | 'star'
  | 'triangle'
  | 'rectangle'
  | 'line'
  | 'polygon'
  | 'trapezoid'
  | 'parallelogram';

export type RecognizedShape = {
  id: string;
  type: ShapeType;
  x: number;
  y: number;
  width?: number;
  height?: number;
  radius?: number;
  points?: Point[];
  color: string;
  thickness: number;
  rotation: number;
};
