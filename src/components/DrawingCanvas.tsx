import React, { useRef, useState, useEffect } from 'react';
import { Eraser, RotateCcw, Check, Palette } from 'lucide-react';
import { sound } from '../services/soundEngine';

interface DrawingCanvasProps {
  onSaveDrawing: (imageDataUrl: string) => void;
}

export const DrawingCanvas: React.FC<DrawingCanvasProps> = ({ onSaveDrawing }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentColor, setCurrentColor] = useState('#06b6d4'); // Cyan default
  const [lineWidth, setLineWidth] = useState(4);
  const [isEraser, setIsEraser] = useState(false);

  const colors = [
    { label: 'Neon Cyan', value: '#06b6d4' },
    { label: 'Neon Pink', value: '#ec4899' },
    { label: 'Neon Purple', value: '#a855f7' },
    { label: 'Electric Yellow', value: '#eab308' },
    { label: 'Cyber Green', value: '#10b981' },
    { label: 'Pure White', value: '#ffffff' },
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set dark canvas background
    ctx.fillStyle = '#0a0d1e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    draw(e);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.beginPath();
  };

  const getCoordinates = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    let clientX = 0;
    let clientY = 0;

    if ('touches' in e && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else if ('clientX' in e) {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCoordinates(e);

    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (isEraser) {
      ctx.strokeStyle = '#0a0d1e';
      ctx.shadowBlur = 0;
    } else {
      ctx.strokeStyle = currentColor;
      ctx.shadowBlur = 8;
      ctx.shadowColor = currentColor;
    }

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handleClear = () => {
    sound.playClick();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#0a0d1e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const handleSave = () => {
    sound.playSuccess();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    onSaveDrawing(dataUrl);
  };

  return (
    <div className="flex flex-col gap-3 p-4 rounded-2xl bg-slate-900/80 border border-purple-500/30">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        {/* Colors */}
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-slate-400" />
          <div className="flex items-center gap-1.5">
            {colors.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => {
                  sound.playClick();
                  setCurrentColor(c.value);
                  setIsEraser(false);
                }}
                className={`w-6 h-6 rounded-full transition-transform ${
                  currentColor === c.value && !isEraser
                    ? 'scale-125 ring-2 ring-white ring-offset-2 ring-offset-slate-900'
                    : 'hover:scale-110'
                }`}
                style={{ backgroundColor: c.value, boxShadow: `0 0 10px ${c.value}80` }}
                title={c.label}
              />
            ))}
          </div>
        </div>

        {/* Tools */}
        <div className="flex items-center gap-2">
          {/* Stroke Width */}
          <div className="flex items-center gap-1">
            {[2, 5, 10].map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => {
                  sound.playClick();
                  setLineWidth(size);
                }}
                className={`px-2 py-1 text-xs rounded font-mono ${
                  lineWidth === size
                    ? 'bg-purple-600 text-white font-bold'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {size}px
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setIsEraser(!isEraser);
            }}
            className={`p-1.5 rounded-lg border text-xs flex items-center gap-1 ${
              isEraser
                ? 'bg-rose-500/20 border-rose-500 text-rose-300'
                : 'bg-slate-800/80 border-white/10 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Eraser className="w-3.5 h-3.5" />
            <span>Eraser</span>
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="p-1.5 rounded-lg bg-slate-800/80 border border-white/10 text-slate-300 hover:bg-slate-700 text-xs flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Canvas Area */}
      <div className="relative w-full rounded-xl overflow-hidden border border-white/10 shadow-inner bg-[#0a0d1e]">
        <canvas
          ref={canvasRef}
          width={600}
          height={340}
          className="w-full h-64 md:h-72 touch-none cursor-crosshair block"
          onMouseDown={startDrawing}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onMouseMove={draw}
          onTouchStart={startDrawing}
          onTouchEnd={stopDrawing}
          onTouchMove={draw}
        />
        <div className="absolute top-2 right-2 text-[10px] text-slate-500 bg-slate-900/60 px-2 py-1 rounded backdrop-blur">
          NEON SKETCHPAD
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold text-sm flex items-center gap-2 shadow-lg shadow-cyan-500/20 active:scale-95 transition-all"
        >
          <Check className="w-4 h-4" />
          <span>Attach Drawing to Dare</span>
        </button>
      </div>
    </div>
  );
};

