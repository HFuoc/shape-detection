import { useEffect, useState } from 'react';
import { Circle, Layer, Line, Rect, Stage, Text } from 'react-konva';
import type { KonvaEventObject } from 'konva/lib/Node';
import type { RecognizedShape, ShapeType } from '../../core/types';
import { useCanvasStore } from '../../store/canvasStore';

const shapeLabels: Record<ShapeType, string> = {
  circle: 'Hinh tron',
  triangle: 'Tam giac',
  square: 'Hinh vuong',
  rectangle: 'Chu nhat',
  trapezoid: 'Hinh thang',
  parallelogram: 'Binh hanh',
  line: 'Duong thang',
  polygon: 'Da giac',
  pentagon: 'Ngu giac',
  hexagon: 'Luc giac',
  heptagon: 'That giac',
  octagon: 'Bat giac',
  nonagon: 'Cuu giac',
  star: 'Ngoi sao',
};

const getLabelPosition = (shape: RecognizedShape) => {
  if (shape.type === 'circle') {
    const radius = shape.radius ?? 0;
    return { x: shape.x - radius, y: shape.y - radius - 26 };
  }

  if (shape.points?.length) {
    const minX = Math.min(...shape.points.map((p) => p.x));
    const minY = Math.min(...shape.points.map((p) => p.y));
    return { x: minX, y: minY - 26 };
  }

  return { x: shape.x, y: shape.y - 26 };
};

const renderShape = (shape: RecognizedShape, preview = false) => {
  const stroke = preview ? '#2563eb' : shape.color;
  const strokeWidth = preview ? Math.max(2, shape.thickness) : shape.thickness;
  const commonProps = {
    stroke,
    strokeWidth,
    opacity: preview ? 0.7 : 1,
    dash: preview ? [10, 8] : undefined,
  };

  if (shape.type === 'rectangle' || shape.type === 'square') {
    return (
      <Rect
        key={`${shape.id}-shape`}
        x={shape.x}
        y={shape.y}
        width={shape.width}
        height={shape.height}
        cornerRadius={4}
        {...commonProps}
      />
    );
  }

  if (shape.type === 'circle') {
    return <Circle key={`${shape.id}-shape`} x={shape.x} y={shape.y} radius={shape.radius} {...commonProps} />;
  }

  if (shape.type === 'line' && shape.points) {
    return (
      <Line
        key={`${shape.id}-shape`}
        points={[shape.points[0].x, shape.points[0].y, shape.points[1].x, shape.points[1].y]}
        lineCap="round"
        {...commonProps}
      />
    );
  }

  if (shape.points) {
    return (
      <Line
        key={`${shape.id}-shape`}
        points={shape.points.flatMap((p) => [p.x, p.y])}
        closed={true}
        lineJoin="round"
        {...commonProps}
      />
    );
  }

  return null;
};

const renderShapeLabel = (shape: RecognizedShape, preview = false) => {
  const pos = getLabelPosition(shape);
  return (
    <Text
      key={`${shape.id}-label`}
      x={pos.x}
      y={Math.max(8, pos.y)}
      text={shapeLabels[shape.type]}
      fontSize={15}
      fontStyle="bold"
      fill={preview ? '#2563eb' : '#111827'}
      padding={6}
      opacity={preview ? 0.8 : 1}
    />
  );
};

export const CanvasBoard = () => {
  const { strokes, shapes, currentStroke, previewShape, startDrawing, draw, stopDrawing } = useCanvasStore();
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight });

  useEffect(() => {
    const handleResize = () => {
      setSize({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handlePointerDown = (e: KonvaEventObject<PointerEvent>) => {
    const stage = e.target.getStage();
    const pos = stage?.getPointerPosition();
    if (pos) {
      startDrawing({ x: pos.x, y: pos.y });
    }
  };

  const handlePointerMove = (e: KonvaEventObject<PointerEvent>) => {
    if (!currentStroke) return;
    const stage = e.target.getStage();
    const pos = stage?.getPointerPosition();
    if (pos) {
      draw({ x: pos.x, y: pos.y });
    }
  };

  return (
    <div className="canvas-container" style={{ width: '100vw', height: '100vh', background: '#f5f5f5' }}>
      <Stage
        width={size.width}
        height={size.height}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopDrawing}
      >
        <Layer>
          {shapes.map((shape) => renderShape(shape))}
          {shapes.map((shape) => renderShapeLabel(shape))}

          {strokes.map((stroke) => (
            <Line
              key={stroke.id}
              points={stroke.points.flatMap((p) => [p.x, p.y])}
              stroke={stroke.color}
              strokeWidth={stroke.thickness}
              tension={0.5}
              lineCap="round"
              lineJoin="round"
            />
          ))}

          {currentStroke && (
            <Line
              points={currentStroke.points.flatMap((p) => [p.x, p.y])}
              stroke={currentStroke.color}
              strokeWidth={currentStroke.thickness}
              tension={0.5}
              lineCap="round"
              lineJoin="round"
              opacity={previewShape ? 0.35 : 1}
            />
          )}

          {previewShape && renderShape(previewShape, true)}
          {previewShape && renderShapeLabel(previewShape, true)}
        </Layer>
      </Stage>
    </div>
  );
};
