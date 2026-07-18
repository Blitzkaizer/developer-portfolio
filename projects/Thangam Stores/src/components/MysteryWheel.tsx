import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Sparkles, Trophy } from 'lucide-react';

interface WheelSegment {
  label: string;
  isSix: boolean;
  discount: number; // 0 if not a six
  color: string;
  textColor: string;
}

const WHEEL_SEGMENTS: WheelSegment[] = [
  // 12:00 (Index 0)
  { label: "🏆 SIX! (25% Off)", isSix: true, discount: 25, color: "#ffd700", textColor: "#1e293b" },
  { label: "Dot (Slow Bouncer)", isSix: false, discount: 0, color: "#1e293b", textColor: "#94a3b8" },
  { label: "1 Run (Quick Single)", isSix: false, discount: 0, color: "#0284c7", textColor: "#f8fafc" },
  { label: "Wicket! (Clean Bowled!)", isSix: false, discount: 0, color: "#dc2626", textColor: "#f8fafc" },
  { label: "Wide (Off-Stump Line)", isSix: false, discount: 0, color: "#475569", textColor: "#cbd5e1" },
  { label: "4 Runs (Cover Drive)", isSix: false, discount: 0, color: "#16a34a", textColor: "#f8fafc" },
  
  // 3:00 (Index 6)
  { label: "⚡ SIX! (15% Off)", isSix: true, discount: 15, color: "#f59e0b", textColor: "#1e293b" },
  { label: "Dot (Play & Miss)", isSix: false, discount: 0, color: "#1e293b", textColor: "#94a3b8" },
  { label: "2 Runs (Double to Deep)", isSix: false, discount: 0, color: "#0284c7", textColor: "#f8fafc" },
  { label: "Wicket! (Stumped!)", isSix: false, discount: 0, color: "#dc2626", textColor: "#f8fafc" },
  { label: "No Ball (Free Hit!)", isSix: false, discount: 0, color: "#475569", textColor: "#cbd5e1" },
  { label: "1 Run (Square Cut)", isSix: false, discount: 0, color: "#0284c7", textColor: "#f8fafc" },
  
  // 6:00 (Index 12)
  { label: "🔥 SIX! (10% Off)", isSix: true, discount: 10, color: "#f59e0b", textColor: "#1e293b" },
  { label: "Dot (Perfect Yorker)", isSix: false, discount: 0, color: "#1e293b", textColor: "#94a3b8" },
  { label: "1 Run (Direct Hit Miss)", isSix: false, discount: 0, color: "#0284c7", textColor: "#f8fafc" },
  { label: "Wicket! (Run Out!)", isSix: false, discount: 0, color: "#dc2626", textColor: "#f8fafc" },
  { label: "Wide (Down Legside)", isSix: false, discount: 0, color: "#475569", textColor: "#cbd5e1" },
  { label: "4 Runs (Straight Drive)", isSix: false, discount: 0, color: "#16a34a", textColor: "#f8fafc" },
  
  // 9:00 (Index 18)
  { label: "💥 SIX! (5% Off)", isSix: true, discount: 5, color: "#f59e0b", textColor: "#1e293b" },
  { label: "Dot (Good Length)", isSix: false, discount: 0, color: "#1e293b", textColor: "#94a3b8" },
  { label: "2 Runs (Overthrow Extra)", isSix: false, discount: 0, color: "#0284c7", textColor: "#f8fafc" },
  { label: "Wicket! (Caught Out!)", isSix: false, discount: 0, color: "#dc2626", textColor: "#f8fafc" },
  { label: "No Ball (Foot Fault)", isSix: false, discount: 0, color: "#475569", textColor: "#cbd5e1" },
  { label: "1 Run (Reverse Sweep)", isSix: false, discount: 0, color: "#0284c7", textColor: "#f8fafc" },
];


export const MysteryWheel: React.FC = () => {
  const { isSubscribed, setWheelDiscount } = useApp();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [spinsLeft, setSpinsLeft] = useState<number>(3);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [spinResult, setSpinResult] = useState<string | null>(null);
  const [timeToRefresh, setTimeToRefresh] = useState<string>('');
  
  const rotationRef = useRef<number>(0);
  const spinsCountRef = useRef<number>(0);

  // Initialize and check spins limits in localStorage
  useEffect(() => {
    checkSpinsRefresh();
    const timer = setInterval(updateRefreshCountdown, 1000);
    return () => clearInterval(timer);
  }, [isSubscribed]);

  // Redraw canvas wheel on load
  useEffect(() => {
    drawWheel();
  }, []);

  const checkSpinsRefresh = () => {
    const now = Date.now();
    
    if (isSubscribed) {
      // Subscribed: 6-hour refresh logic, 9 max spins (3x)
      const lastRefreshStr = localStorage.getItem('ipl_wheel_last_refresh');
      const savedSpins = localStorage.getItem('ipl_wheel_spins_left');
      
      if (!lastRefreshStr) {
        localStorage.setItem('ipl_wheel_last_refresh', now.toString());
        localStorage.setItem('ipl_wheel_spins_left', '9');
        setSpinsLeft(9);
      } else {
        const lastRefresh = parseInt(lastRefreshStr);
        const elapsed = now - lastRefresh;
        const sixHours = 6 * 60 * 60 * 1000;
        
        if (elapsed >= sixHours) {
          // Time to refresh!
          localStorage.setItem('ipl_wheel_last_refresh', now.toString());
          localStorage.setItem('ipl_wheel_spins_left', '9');
          setSpinsLeft(9);
        } else {
          // Read saved spins
          setSpinsLeft(savedSpins ? parseInt(savedSpins) : 9);
        }
      }
    } else {
      // Regular: Weekly refresh logic, 3 max spins
      const weekStartStr = localStorage.getItem('ipl_wheel_week_start');
      const savedSpins = localStorage.getItem('ipl_wheel_spins_left');
      
      if (!weekStartStr) {
        localStorage.setItem('ipl_wheel_week_start', now.toString());
        localStorage.setItem('ipl_wheel_spins_left', '3');
        setSpinsLeft(3);
      } else {
        const weekStart = parseInt(weekStartStr);
        const elapsed = now - weekStart;
        const oneWeek = 7 * 24 * 60 * 60 * 1000;
        
        if (elapsed >= oneWeek) {
          localStorage.setItem('ipl_wheel_week_start', now.toString());
          localStorage.setItem('ipl_wheel_spins_left', '3');
          setSpinsLeft(3);
        } else {
          setSpinsLeft(savedSpins ? parseInt(savedSpins) : 3);
        }
      }
    }
  };

  const updateRefreshCountdown = () => {
    const now = Date.now();
    
    if (isSubscribed) {
      const lastRefreshStr = localStorage.getItem('ipl_wheel_last_refresh');
      if (!lastRefreshStr) return;
      const nextRefresh = parseInt(lastRefreshStr) + (6 * 60 * 60 * 1000);
      const diff = nextRefresh - now;
      
      if (diff <= 0) {
        checkSpinsRefresh();
        return;
      }
      
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((diff % (1000 * 60)) / 1000);
      setTimeToRefresh(`${hours}h ${mins}m ${secs}s`);
    } else {
      const weekStartStr = localStorage.getItem('ipl_wheel_week_start');
      if (!weekStartStr) return;
      const nextRefresh = parseInt(weekStartStr) + (7 * 24 * 60 * 60 * 1000);
      const diff = nextRefresh - now;
      
      if (diff <= 0) {
        checkSpinsRefresh();
        return;
      }
      
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      setTimeToRefresh(`${days}d ${hours}h ${mins}m`);
    }
  };

  const drawWheel = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const size = canvas.width;
    const center = size / 2;
    const radius = center - 10;
    
    ctx.clearRect(0, 0, size, size);
    
    const segmentAngle = (2 * Math.PI) / 24;
    
    for (let i = 0; i < 24; i++) {
      const seg = WHEEL_SEGMENTS[i];
      const startAngle = i * segmentAngle - Math.PI / 2; // Offset by -90 deg so Index 0 starts at 12:00
      const endAngle = startAngle + segmentAngle;
      
      // Draw slice
      ctx.beginPath();
      ctx.moveTo(center, center);
      ctx.arc(center, center, radius, startAngle, endAngle);
      ctx.closePath();
      
      ctx.fillStyle = seg.color;
      ctx.fill();
      
      // Add subtle inner border
      ctx.strokeStyle = "rgba(255, 255, 255, 0.15)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      
      // Draw text
      ctx.save();
      ctx.translate(center, center);
      ctx.rotate(startAngle + segmentAngle / 2);
      
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillStyle = seg.textColor;
      ctx.font = seg.isSix ? "bold 10px 'Outfit', sans-serif" : "500 8.5px 'Outfit', sans-serif";
      
      // Render text at radius edge
      ctx.fillText(seg.label, radius - 12, 0);
      ctx.restore();
    }
    
    // Draw center peg/pin
    ctx.beginPath();
    ctx.arc(center, center, 14, 0, 2 * Math.PI);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = "var(--primary-color)";
    ctx.lineWidth = 3;
    ctx.stroke();
    
    ctx.beginPath();
    ctx.arc(center, center, 6, 0, 2 * Math.PI);
    ctx.fillStyle = "var(--primary-color)";
    ctx.fill();
  };

  const handleSpin = () => {
    if (isSpinning || spinsLeft <= 0) return;
    
    setIsSpinning(true);
    setSpinResult(null);
    setWheelDiscount(0); // Clear any old discount
    
    const newSpinsLeft = spinsLeft - 1;
    setSpinsLeft(newSpinsLeft);
    localStorage.setItem('ipl_wheel_spins_left', newSpinsLeft.toString());
    
    // 1. Calculate outcome based on 0.05% win rate (0.0005 probability)
    const rand = Math.random();
    const isWin = rand < 0.0005; // 0.05%
    
    let targetIndex = 0;
    let targetAngleOffset = 0; // angle in degrees relative to segment start
    
    if (isWin) {
      // WIN: Pick one of the four SIX segments: 0 (12:00), 6 (3:00), 12 (6:00), 18 (9:00)
      const winIndices = [0, 6, 12, 18];
      targetIndex = winIndices[Math.floor(Math.random() * winIndices.length)];
      // Land safely in the middle of the slice (7.5 degrees from start boundary)
      targetAngleOffset = 7.5;
    } else {
      // LOSS: Determine if it's a Near-Miss (35% chance) or a Normal spin (65% chance)
      const isNearMiss = Math.random() < 0.35;
      
      if (isNearMiss) {
        // NEAR-MISS: Pick one of the adjacent segments immediately next to the SIXes
        // Near-miss indexes: 1, 5, 7, 11, 13, 17, 19, 23
        const nearMissIndices = [1, 5, 7, 11, 13, 17, 19, 23];
        targetIndex = nearMissIndices[Math.floor(Math.random() * nearMissIndices.length)];
        
        // Trigger "near-miss physics": land extremely close to the boundary dividing it from a SIX (1.2 degrees)
        if ([1, 7, 13, 19].includes(targetIndex)) {
          // Just crossed the line past a SIX clockwise: land at 1.2 degrees inside the slice
          targetAngleOffset = 1.2;
        } else {
          // Just about to cross into a SIX clockwise: land at 13.8 degrees inside the slice (1.2 degrees before next slice)
          targetAngleOffset = 13.8;
        }
      } else {
        // NORMAL SPIN: Pick any non-six segment
        const normalIndices = [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17, 19, 20, 21, 22, 23];
        targetIndex = normalIndices[Math.floor(Math.random() * normalIndices.length)];
        // Land cleanly in the center of the segment
        targetAngleOffset = 7.5;
      }
    }
    
    // 2. Calculate spin rotation angle
    // Formula: winningIndex = Math.floor(((360 - (rotation % 360)) % 360) / 15);
    // So to land on targetIndex:
    // (360 - rotationOffset) / 15 = targetIndex + (targetAngleOffset / 15)
    // 360 - rotationOffset = 15 * targetIndex + targetAngleOffset
    // rotationOffset = 360 - (15 * targetIndex + targetAngleOffset)
    const targetSliceStartAngle = targetIndex * 15;
    const rotationOffset = (360 - (targetSliceStartAngle + targetAngleOffset)) % 360;
    
    // Add 8-10 full rotations for spin speed visual
    spinsCountRef.current += 1;
    const totalRotation = spinsCountRef.current * 3600 + rotationOffset;
    rotationRef.current = totalRotation;
    
    // Apply CSS rotation transform to canvas wrapper
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.style.transition = 'transform 6.5s cubic-bezier(0.08, 0.82, 0.08, 1)';
      canvas.style.transform = `rotate(${totalRotation}deg)`;
    }
    
    // 3. Resolve outcome after transition finish (6.5s)
    setTimeout(() => {
      setIsSpinning(false);
      const finalSeg = WHEEL_SEGMENTS[targetIndex];
      
      if (finalSeg.isSix) {
        setSpinResult(`🎉 CRACKING HIT! SIXER! You won a Flat ${finalSeg.discount}% Discount on your current cart order!`);
        setWheelDiscount(finalSeg.discount);
      } else {
        // Show comforting or contextual message depending on how it landed
        const isNearMissOffset = targetAngleOffset === 1.2 || targetAngleOffset === 13.8;
        
        if (isNearMissOffset) {
          const msgList = [
            `Aiyyo! So close to the boundary line! Landed on ${finalSeg.label}. Try again!`,
            `Oh! Just missed the SIX by a whisker! Landed on ${finalSeg.label}.`,
            `Edge of the bat... and it falls short! Landed on ${finalSeg.label}.`,
            `Bowled a dot ball right on the line! Landed on ${finalSeg.label}.`
          ];
          setSpinResult(msgList[Math.floor(Math.random() * msgList.length)]);
        } else {
          // Clean landing messages based on labels
          const labelLower = finalSeg.label.toLowerCase();
          if (labelLower.includes('wicket')) {
            setSpinResult(`🏏 Oh no! Out! Landed on "${finalSeg.label}". Better luck on the next delivery!`);
          } else if (labelLower.includes('wide') || labelLower.includes('no ball')) {
            setSpinResult(`🏃 Landed on "${finalSeg.label}". Play restarted, but no discount this time!`);
          } else if (labelLower.includes('run') || labelLower.includes('single')) {
            setSpinResult(`🏃 Landed on "${finalSeg.label}". Steady runs on the board, but we need a SIX for a discount!`);
          } else {
            setSpinResult(`🏏 Landed on "${finalSeg.label}". Play it safe, try hitting a SIX on your next spin!`);
          }
        }
      }
    }, 6600);
  };

  return (
    <div className="fit-transformation-card glass mystery-wheel-card animate-scale-in">
      <div className="card-header">
        <div className="badge ipl-badge">
          <Trophy size={11} style={{ marginRight: '4px' }} />
          IPL Match Specials
        </div>
        <h3>Thangam Golden Wheel of Wonder</h3>
        <p className="subtitle">Mylapore Cricket Bonanza</p>
      </div>

      <div className="wheel-main-section">
        {/* Pointer Pin at top center */}
        <div className="wheel-pointer-arrow">▼</div>
        
        <div className="canvas-wrapper">
          <canvas 
            ref={canvasRef} 
            width={300} 
            height={300} 
            className="mystery-wheel-canvas"
          />
        </div>
      </div>

      <div className="wheel-control-footer">
        <div className="wheel-info-grid">
          <div className="info-block">
            <span className="info-lbl">Spins Left This Week</span>
            <strong className="info-val">{spinsLeft} Spins</strong>
          </div>
          <div className="info-block align-right">
            <span className="info-lbl">{isSubscribed ? "Next 6h Refresh In" : "Next Weekly Reset"}</span>
            <strong className="info-val countdown-text">{timeToRefresh || '--:--:--'}</strong>
          </div>
        </div>

        {spinResult && (
          <div className={`spin-result-bubble animate-scale-in ${spinResult.includes('SIXER') ? 'win' : 'miss'}`}>
            <Sparkles size={12} className="result-sparkle" />
            <p>{spinResult}</p>
          </div>
        )}

        <div className="spin-btn-row">
          <button 
            onClick={handleSpin}
            disabled={isSpinning || spinsLeft <= 0}
            className={`spin-wheel-btn ${isSpinning ? 'spinning' : ''}`}
          >
            {isSpinning ? "SPINNING THE WONDER..." : spinsLeft <= 0 ? "NO SPINS LEFT" : "HIT A SIX (SPIN)"}
          </button>
          <button 
            onClick={() => {
              localStorage.removeItem('ipl_wheel_spins_left');
              localStorage.removeItem('ipl_wheel_last_refresh');
              localStorage.removeItem('ipl_wheel_week_start');
              checkSpinsRefresh();
              setSpinResult(null);
            }}
            disabled={isSpinning}
            className="demo-reset-btn"
            title="Reset spins for demo"
          >
            🔄 Reset
          </button>
        </div>

        {isSubscribed ? (
          <p className="sub-benefit-note">
            🌟 <strong>Gold Member VIP Active:</strong> You get 3x more spins (9 total) and your spins refresh every 6 hours instead of weekly!
          </p>
        ) : (
          <p className="sub-benefit-note join-prompt">
            💡 <strong>Want more chances?</strong> Subscribe to <strong>Thangam Gold</strong> to get 3x spins (9 total) and refresh the Wheel of Wonder every 6 hours!
          </p>
        )}
      </div>

      <style>{`
        .mystery-wheel-card {
          margin: 16px 0;
          padding: 18px;
          border-radius: var(--radius-lg);
          border: 1.5px solid rgba(251, 191, 36, 0.3); /* Subtle gold gold border */
          background: linear-gradient(145deg, rgba(30, 41, 59, 0.9) 0%, rgba(15, 23, 42, 0.95) 100%);
          box-shadow: 0 4px 25px rgba(0, 0, 0, 0.3);
          color: white !important;
        }

        .mystery-wheel-card h3 {
          color: #fef08a !important; /* Golden title */
        }

        .mystery-wheel-card .subtitle {
          color: #94a3b8 !important;
        }

        .ipl-badge {
          background: linear-gradient(45deg, #f59e0b, #d97706) !important;
          color: white !important;
        }

        .wheel-main-section {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          margin: 20px 0;
          padding-top: 10px;
        }

        .wheel-pointer-arrow {
          position: absolute;
          top: -2px;
          left: 50%;
          transform: translateX(-50%);
          color: #e11d48; /* Red pointer */
          font-size: 24px;
          z-index: 10;
          text-shadow: 0 2px 4px rgba(0,0,0,0.5);
          animation: wiggle 0.4s ease infinite alternate;
        }

        .canvas-wrapper {
          border-radius: 50%;
          padding: 4px;
          background: linear-gradient(135deg, #ffd700 0%, #d97706 100%);
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5), inset 0 2px 8px rgba(255,255,255,0.4);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .mystery-wheel-canvas {
          background: #1e293b;
          border-radius: 50%;
          display: block;
        }

        .wheel-control-footer {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-top: 12px;
        }

        .wheel-info-grid {
          display: flex;
          justify-content: space-between;
          border-bottom: 1.5px solid rgba(255,255,255,0.1);
          padding-bottom: 10px;
        }

        .info-block {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .info-block.align-right {
          text-align: right;
        }

        .info-lbl {
          font-size: 9px;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .info-val {
          font-size: 13px;
          color: #f8fafc;
          font-weight: 800;
        }

        .countdown-text {
          color: #fef08a !important; /* Gold countdown */
        }

        .spin-result-bubble {
          padding: 8px 12px;
          border-radius: var(--radius-sm);
          font-size: 10px;
          line-height: 1.45;
          display: flex;
          align-items: flex-start;
          gap: 6px;
          font-weight: 600;
        }

        .spin-result-bubble.win {
          background: rgba(16, 185, 129, 0.15);
          border: 1px solid #10b981;
          color: #34d399;
        }

        .spin-result-bubble.miss {
          background: rgba(245, 158, 11, 0.15);
          border: 1px solid #f59e0b;
          color: #fbbf24;
        }

        .result-sparkle {
          margin-top: 2px;
          flex-shrink: 0;
        }

        .spin-wheel-btn {
          width: 100%;
          padding: 10px 16px;
          border-radius: var(--radius-sm);
          background: linear-gradient(45deg, #f59e0b 0%, #d97706 100%);
          border: none;
          color: white;
          font-family: var(--font-title);
          font-weight: 800;
          font-size: 12px;
          letter-spacing: 0.5px;
          cursor: pointer;
          transition: all var(--transition-fast);
          box-shadow: 0 4px 15px rgba(217, 119, 6, 0.3);
        }

        .spin-wheel-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(217, 119, 6, 0.4);
        }

        .spin-wheel-btn:active:not(:disabled) {
          transform: translateY(0);
        }

        .spin-wheel-btn:disabled {
          background: #334155;
          color: #64748b;
          box-shadow: none;
          cursor: not-allowed;
        }

        .sub-benefit-note {
          font-size: 9.5px;
          color: #94a3b8;
          line-height: 1.4;
          margin: 0;
          background: rgba(255, 255, 255, 0.03);
          padding: 6px 10px;
          border-radius: 6px;
        }

        .sub-benefit-note.join-prompt strong {
          color: #fef08a;
        }

        .spin-btn-row {
          display: flex;
          gap: 10px;
          width: 100%;
        }

        .demo-reset-btn {
          padding: 10px 16px;
          border-radius: var(--radius-sm);
          background: rgba(255, 255, 255, 0.05);
          border: 1px dashed rgba(255, 255, 255, 0.2);
          color: #94a3b8;
          font-family: var(--font-title);
          font-weight: 700;
          font-size: 11px;
          cursor: pointer;
          transition: all var(--transition-fast);
          white-space: nowrap;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .demo-reset-btn:hover:not(:disabled) {
          background: rgba(255, 255, 255, 0.1);
          color: #f8fafc;
          border-color: rgba(255, 255, 255, 0.4);
        }

        .demo-reset-btn:active:not(:disabled) {
          transform: scale(0.95);
        }

        .demo-reset-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        @keyframes wiggle {
          from { transform: translateX(-50%) rotate(-3deg); }
          to { transform: translateX(-50%) rotate(3deg); }
        }
      `}</style>
    </div>
  );
};
