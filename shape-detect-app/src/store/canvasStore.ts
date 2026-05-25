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
  draw: (point: Point) => Promise<void>;
  stopDrawing: () => Promise<void>;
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

  draw: async (point) => {
    const state = get();
    if (!state.currentStroke) return;

    const nextStroke = {
      ...state.currentStroke,
      points: [...state.currentStroke.points, point],
    };

    set({ currentStroke: nextStroke, previewShape: null });
    const strokeId = nextStroke.id;
    const previewShape = await recognizeShape(nextStroke);
    if (get().currentStroke?.id !== strokeId) return;
    set({ previewShape });
  },

  stopDrawing: async () => {
    const { currentStroke, previewShape, shapes, strokes } = get();
    if (!currentStroke) return;

    if (previewShape) {
      set({ shapes: [...shapes, previewShape], currentStroke: null, previewShape: null });
      return;
    }

    const recognized = await recognizeShape(currentStroke);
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
