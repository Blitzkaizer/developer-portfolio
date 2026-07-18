import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Dumbbell, ArrowRight } from 'lucide-react';

interface TransformationSliderProps {
  title?: string;
  subtitle?: string;
  description?: string;
  onClick?: () => void;
}

export const TransformationSlider: React.FC<TransformationSliderProps> = ({
  title = "Thangam Fit Swap Transformation",
  subtitle = "Eat Healthy, Feel Light",
  description = "Drag the slider to see how simple daily swaps—like organic oats, green tea, raw seeds, and roasted nuts—can transform your energy and daily wellness!",
  onClick
}) => {
  const [sliderPos, setSliderPos] = useState<number>(50);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragMoved, setDragMoved] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPos(percentage);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setDragMoved(true);
    handleMove(e.clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    setDragMoved(true);
    if (e.touches.length > 0) {
      handleMove(e.touches[0].clientX);
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragMoved(false);
    handleMove(e.clientX);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true);
    setDragMoved(false);
    if (e.touches.length > 0) {
      handleMove(e.touches[0].clientX);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    // If they clicked without dragging, trigger the redirect
    if (!dragMoved && onClick) {
      onClick();
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    if (!dragMoved && onClick) {
      onClick();
    }
  };

  useEffect(() => {
    const handleGlobalMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener('mouseup', handleGlobalMouseUp);
      window.addEventListener('touchend', handleGlobalMouseUp);
    }

    return () => {
      window.removeEventListener('mouseup', handleGlobalMouseUp);
      window.removeEventListener('touchend', handleGlobalMouseUp);
    };
  }, [isDragging]);

  return (
    <div className="fit-transformation-card glass animate-scale-in" onClick={(e) => {
      // If user clicks anywhere on the card background (not the buttons/slider), redirect them
      if (e.target === e.currentTarget && onClick) {
        onClick();
      }
    }}>
      <div className="card-header" onClick={onClick} style={{ cursor: onClick ? 'pointer' : 'default' }}>
        <div className="badge">
          <Dumbbell size={12} style={{ marginRight: '4px' }} />
          Fit Journey Exclusive
        </div>
        <h3>{title}</h3>
        <p className="subtitle">{subtitle}</p>
      </div>

      <div 
        ref={containerRef}
        className="slider-viewer-container"
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        onMouseMove={handleMouseMove}
        onTouchMove={handleTouchMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => setIsDragging(false)}
        onTouchEnd={handleTouchEnd}
      >
        {/* BEFORE IMAGE (Background) */}
        <div className="slide-image-wrapper before">
          <img 
            src="/assets/fitness_before.png" 
            alt="Before Transformation" 
            className="slider-image"
            draggable="false"
          />
          <div className="image-label before-label">BEFORE SWAP</div>
        </div>

        {/* AFTER IMAGE (Clipped Foreground) */}
        <div 
          className="slide-image-wrapper after" 
          style={{ 
            clipPath: `polygon(${sliderPos}% 0, 100% 0, 100% 100%, ${sliderPos}% 100%)` 
          }}
        >
          <img 
            src="/assets/fitness_after.png" 
            alt="After Transformation" 
            className="slider-image"
            draggable="false"
          />
          <div className="image-label after-label">AFTER SWAP</div>
        </div>

        {/* DRAGGABLE SLIDER LINE */}
        <div 
          className="slider-divider-line" 
          style={{ left: `${sliderPos}%` }}
        />

        {/* SLIDER HANDLE KNOB */}
        <div 
          className="slider-handle-knob" 
          style={{ left: `${sliderPos}%` }}
        >
          <div className="knob-icon-container">
            <Sparkles size={16} className="sparkle-icon" />
          </div>
        </div>
      </div>

      <div className="card-footer-info">
        <p onClick={onClick} style={{ cursor: onClick ? 'pointer' : 'default' }}>{description}</p>
        
        <div className="footer-actions-row">
          <div className="swap-hint-pills">
            <span className="pill before">Junk & Processed</span>
            <span className="pill-arrow">➔</span>
            <span className="pill after">Organic & Healthy</span>
          </div>

          {onClick && (
            <button onClick={onClick} className="shop-swaps-btn">
              Shop Healthy Swaps <ArrowRight size={12} />
            </button>
          )}
        </div>
      </div>

      <style>{`
        .fit-transformation-card {
          margin: 16px 0;
          padding: 16px;
          border-radius: var(--radius-lg);
          border: 1.5px solid var(--border-light);
          background: rgba(255, 255, 255, 0.7);
          box-shadow: var(--shadow-sm);
          transition: transform var(--transition-fast), box-shadow var(--transition-fast);
        }

        .fit-transformation-card:hover {
          box-shadow: var(--shadow-md);
        }

        .fit-transformation-card .card-header {
          margin-bottom: 12px;
        }

        .fit-transformation-card .badge {
          display: inline-flex;
          align-items: center;
          background: var(--accent-color);
          color: var(--text-dark);
          padding: 3px 8px;
          border-radius: 20px;
          font-size: 9px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 6px;
        }

        .fit-transformation-card h3 {
          font-family: var(--font-title);
          font-size: 16px;
          color: var(--text-dark);
          margin: 0 0 2px 0;
          font-weight: 700;
        }

        .fit-transformation-card .subtitle {
          font-size: 11px;
          color: var(--text-muted);
          margin: 0;
        }

        .slider-viewer-container {
          position: relative;
          width: 100%;
          height: 280px;
          border-radius: var(--radius-md);
          overflow: hidden;
          cursor: ew-resize;
          user-select: none;
          box-shadow: inset 0 2px 8px rgba(0,0,0,0.1);
          border: 1px solid var(--border-medium);
        }

        .slide-image-wrapper {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
        }

        .slide-image-wrapper.after {
          z-index: 2;
        }

        .slider-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .image-label {
          position: absolute;
          top: 12px;
          padding: 3px 8px;
          border-radius: 4px;
          font-size: 9px;
          font-weight: 800;
          color: white;
          z-index: 5;
          letter-spacing: 0.5px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.15);
        }

        .before-label {
          left: 12px;
          background: rgba(220, 38, 38, 0.85);
        }

        .after-label {
          right: 12px;
          background: rgba(6, 95, 70, 0.85);
        }

        .slider-divider-line {
          position: absolute;
          top: 0;
          bottom: 0;
          width: 2px;
          background: white;
          box-shadow: 0 0 8px rgba(0, 0, 0, 0.4);
          z-index: 3;
          pointer-events: none;
        }

        .slider-handle-knob {
          position: absolute;
          top: 50%;
          transform: translate(-50%, -50%);
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: var(--primary-color);
          border: 2.5px solid white;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
          z-index: 4;
          display: flex;
          align-items: center;
          justify-content: center;
          pointer-events: none;
          transition: transform 0.15s ease;
        }

        .slider-viewer-container:hover .slider-handle-knob {
          transform: translate(-50%, -50%) scale(1.08);
        }

        .knob-icon-container {
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .sparkle-icon {
          animation: float-slow 3s ease-in-out infinite;
        }

        .card-footer-info {
          margin-top: 12px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .card-footer-info p {
          font-size: 11px;
          line-height: 1.4;
          color: var(--text-dark);
          margin: 0;
        }

        .footer-actions-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 4px;
        }

        .swap-hint-pills {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 10px;
          font-weight: 700;
        }

        .swap-hint-pills .pill {
          padding: 3px 8px;
          border-radius: 12px;
        }

        .swap-hint-pills .pill.before {
          background: #fee2e2;
          color: #b91c1c;
        }

        .swap-hint-pills .pill.after {
          background: #d1fae5;
          color: #065f46;
        }

        .swap-hint-pills .pill-arrow {
          color: var(--text-muted);
        }

        .shop-swaps-btn {
          padding: 6px 12px;
          background: var(--primary-color);
          color: white;
          border: none;
          border-radius: var(--radius-sm);
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
          transition: all var(--transition-fast);
          display: flex;
          align-items: center;
          gap: 4px;
          box-shadow: var(--shadow-sm);
        }

        .shop-swaps-btn:hover {
          background: #063c23;
          transform: translateY(-1px);
          box-shadow: var(--shadow-md);
        }

        .shop-swaps-btn:active {
          transform: translateY(0);
        }
      `}</style>
    </div>
  );
};
