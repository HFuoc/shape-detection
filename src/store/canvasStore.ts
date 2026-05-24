import { create } from 'zustand';
import type { Stroke, Point, RecognizedShape } from '../core/types';
import { recognizeShape } from '../core/recognition/recognizer';

interface CanvasState {
  strokes: Stroke[];
  shapes: RecognizedShape[];
  currentStroke: Stroke | null;
  previewShape: RecognizedShape | null;
  color: string;
  thickness: number;
  
  // Actions
  startDrawing: (point: Point) => void;
  draw: (point: Point) => void;
  stopDrawing: () => void;
  clearCanvas: () => void;
  setColor: (color: string) => void;
  setThickness: (thickness: number) => void;
}

export const useCanvasStore = create<CanvasState>((set, get) => ({
  strokes: [],
  shapes: [],
  currentStroke: null,
  previewShape: null,
  color: '#000000',
  thickness: 3,

  startDrawing: (point) => 
    set((state) => ({
      currentStroke: {
        id: Date.now().toString(),
        points: [point],
        color: state.color,
        thickness: state.thickness,
      },
      previewShape: null,
    })),

  draw: (point) =>
    set((state) => {
      if (!state.currentStroke) return { currentStroke: null, previewShape: null };

      const nextStroke = {
        ...state.currentStroke,
        points: [...state.currentStroke.points, point],
      };

      return {
        currentStroke: nextStroke,
        previewShape: recognizeShape(nextStroke),
      };
    }),

  stopDrawing: () => {
    const { currentStroke, previewShape, shapes, strokes } = get();
    if (!currentStroke) return;

    const recognized = previewShape ?? recognizeShape(currentStroke);
    if (recognized) {
      set({ shapes: [...shapes, recognized], currentStroke: null, previewShape: null });
    } else {
      set({ strokes: [...strokes, currentStroke], currentStroke: null, previewShape: null });
    }
  },
    
  clearCanvas: () => set({ strokes: [], shapes: [], currentStroke: null, previewShape: null }),
  setColor: (color) => set({ color }),
  setThickness: (thickness) => set({ thickness }),
}));
