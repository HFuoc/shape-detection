import { useEffect } from 'react';
import { CanvasBoard } from './features/canvas/CanvasBoard';
import { Toolbar } from './components/Toolbar/Toolbar';
import { loadShapeClassifier } from './core/recognition/annRecognizer';

function App() {
  useEffect(() => {
    void loadShapeClassifier();
  }, []);

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden' }}>
      <Toolbar />
      <CanvasBoard />
    </div>
  );
}

export default App;
