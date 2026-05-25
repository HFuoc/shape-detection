import * as ort from 'onnxruntime-web';
import type { Stroke } from '../types';

const MODEL_URL = '/model/shape_classifier/model.onnx';
let session: ort.InferenceSession | null = null;
const shapeLabels = ['circle', 'square', 'triangle'];

export const loadShapeClassifier = async (): Promise<void> => {
  if (session) return;
  try {
    session = await ort.InferenceSession.create(MODEL_URL);
    console.info('ONNX shape classifier loaded');
  } catch (error) {
    console.warn('Failed to load ONNX shape classifier', error);
    session = null;
  }
};

const strokeToTensor = (stroke: Stroke): ort.Tensor | null => {
  const points = stroke.points;
  if (points.length < 2) return null;

  const size = 200;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const minX = Math.min(...points.map((p) => p.x));
  const minY = Math.min(...points.map((p) => p.y));
  const maxX = Math.max(...points.map((p) => p.x));
  const maxY = Math.max(...points.map((p) => p.y));
  const rangeX = Math.max(maxX - minX, 1);
  const rangeY = Math.max(maxY - minY, 1);
  const scale = Math.min((size - 24) / rangeX, (size - 24) / rangeY);
  const offsetX = (size - rangeX * scale) / 2 - minX * scale;
  const offsetY = (size - rangeY * scale) / 2 - minY * scale;

  ctx.beginPath();
  points.forEach((point, index) => {
    const x = point.x * scale + offsetX;
    const y = point.y * scale + offsetY;
    if (index === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  });
  ctx.stroke();

  const imageData = ctx.getImageData(0, 0, size, size).data;
  const floatData = new Float32Array(size * size);
  for (let i = 0, j = 0; i < imageData.length; i += 4, j += 1) {
    const r = imageData[i];
    const g = imageData[i + 1];
    const b = imageData[i + 2];
    floatData[j] = (r + g + b) / 3 / 255;
  }

  return new ort.Tensor('float32', floatData, [1, 1, size, size]);
};

export const isShapeClassifierReady = (): boolean => Boolean(session);

export const predictStrokeShapeType = async (
  stroke: Stroke,
): Promise<'circle' | 'square' | 'triangle' | null> => {
  if (!session) return null;
  const inputTensor = strokeToTensor(stroke);
  if (!inputTensor) return null;

  try {
    const feeds: Record<string, ort.Tensor> = { input: inputTensor };
    const results = await session.run(feeds);
    const output = results.output as ort.Tensor;
    const scores = Array.from(output.data as Float32Array);
    const maxIndex = scores.indexOf(Math.max(...scores));
    return shapeLabels[maxIndex] as 'circle' | 'square' | 'triangle';
  } catch (error) {
    console.warn('ONNX prediction failed', error);
    return null;
  }
};