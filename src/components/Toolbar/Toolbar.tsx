import { Cpu, Eraser, Pen, Trash2 } from 'lucide-react';
import { useCanvasStore } from '../../store/canvasStore';
import './Toolbar.css';

export const Toolbar = () => {
  const { color, setColor, thickness, setThickness, clearCanvas } = useCanvasStore();

  const colors = ['#000000', '#EF4444', '#3B82F6', '#10B981', '#F59E0B'];

  return (
    <div className="toolbar-container">
      <div className="toolbar-section">
        <h3 className="toolbar-title">Tools</h3>
        <div className="tools-row">
          <button className={`tool-btn ${color !== '#f5f5f5' ? 'active' : ''}`} onClick={() => setColor('#000000')}>
            <Pen size={20} />
          </button>
          <button className={`tool-btn ${color === '#f5f5f5' ? 'active' : ''}`} onClick={() => setColor('#f5f5f5')}>
            <Eraser size={20} />
          </button>
          <button className="tool-btn clear-btn" onClick={clearCanvas}>
            <Trash2 size={20} />
          </button>
        </div>
      </div>

      <div className="toolbar-section">
        <h3 className="toolbar-title">Recognition</h3>
        <div className="tools-row">
          <button className="tool-btn active" title="Geometry heuristic">
            <Cpu size={20} />
          </button>
        </div>
      </div>

      <div className="toolbar-section">
        <h3 className="toolbar-title">Colors</h3>
        <div className="colors-row">
          {colors.map((c) => (
            <button
              key={c}
              className={`color-swatch ${color === c ? 'selected' : ''}`}
              style={{ backgroundColor: c }}
              onClick={() => setColor(c)}
            />
          ))}
        </div>
      </div>

      <div className="toolbar-section">
        <h3 className="toolbar-title">Thickness: {thickness}px</h3>
        <input
          type="range"
          min="1"
          max="20"
          value={thickness}
          onChange={(e) => setThickness(parseInt(e.target.value))}
          className="thickness-slider"
        />
      </div>
    </div>
  );
};
