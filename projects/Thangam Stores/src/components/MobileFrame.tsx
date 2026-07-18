import React from 'react';
import { Wifi, Battery, Signal } from 'lucide-react';

interface MobileFrameProps {
  children: React.ReactNode;
}

export const MobileFrame: React.FC<MobileFrameProps> = ({ children }) => {
  // Simple state to simulate real device time
  const [time, setTime] = React.useState('');

  React.useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      let hours = now.getHours();
      const minutes = now.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12; // the hour '0' should be '12'
      setTime(`${hours}:${minutes} ${ampm}`);
    };

    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="phone-wrapper">
      <div className="phone-chassis">
        {/* Speaker / Notch */}
        <div className="phone-notch">
          <div className="phone-camera"></div>
          <div className="phone-speaker"></div>
        </div>

        {/* Status Bar */}
        <div className="phone-status-bar">
          <div className="phone-time">{time || '15:00 PM'}</div>
          <div className="phone-brand-title">Thangam Stores</div>
          <div className="phone-status-icons">
            <Signal size={12} className="status-icon" />
            <Wifi size={12} className="status-icon" />
            <Battery size={14} className="status-icon" />
          </div>
        </div>

        {/* Dynamic Screen Area */}
        <div className="phone-screen-content">
          {children}
        </div>

        {/* Home Indicator */}
        <div className="phone-home-indicator-bar">
          <div className="phone-home-indicator"></div>
        </div>
      </div>

      <style>{`
        .phone-wrapper {
          display: flex;
          justify-content: center;
          align-items: center;
          width: 100vw;
          height: 100vh;
          background: radial-gradient(circle at center, #1f352a 0%, #080d0a 100%);
          padding: 20px;
        }

        .phone-chassis {
          position: relative;
          width: min(412px, 90vw);
          height: min(846px, 92vh);
          background: var(--bg-page);
          border-radius: 48px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5),
                      0 0 0 12px #2d3631, 
                      0 0 0 13px #3e4842,
                      0 0 0 16px rgba(13, 92, 58, 0.15);
          overflow: hidden;
          display: flex;
          flex-direction: column;
          border: 4px solid #1c221e;
        }

        .phone-notch {
          position: absolute;
          top: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 140px;
          height: 28px;
          background: #1c221e;
          border-bottom-left-radius: 18px;
          border-bottom-right-radius: 18px;
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: space-around;
          padding: 0 15px;
          pointer-events: none;
        }

        .phone-camera {
          width: 8px;
          height: 8px;
          background: #101512;
          border-radius: 50%;
          box-shadow: inset 0 1px 2px rgba(255, 255, 255, 0.2);
        }

        .phone-speaker {
          width: 44px;
          height: 4px;
          background: #282f2b;
          border-radius: 2px;
        }

        .phone-status-bar {
          height: 44px;
          padding: 12px 24px 0 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: var(--bg-page);
          font-size: 11px;
          font-weight: 600;
          color: var(--text-dark);
          z-index: 999;
          font-family: var(--font-title);
          user-select: none;
        }

        .phone-brand-title {
          font-weight: 700;
          letter-spacing: 0.5px;
          color: var(--primary-color);
          font-size: 10px;
          text-transform: uppercase;
        }

        .phone-status-icons {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .status-icon {
          opacity: 0.85;
        }

        .phone-screen-content {
          flex: 1;
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }

        .phone-home-indicator-bar {
          position: absolute;
          bottom: 0;
          left: 0;
          height: 20px;
          width: 100%;
          display: flex;
          justify-content: center;
          align-items: center;
          background: transparent;
          padding-bottom: 4px;
          z-index: 9999;
          pointer-events: none;
        }

        .phone-home-indicator {
          width: 120px;
          height: 4px;
          background: #c3cbcf;
          border-radius: 2px;
        }

        /* Responsive behavior: occupy full screen on actual mobile devices */
        @media (max-width: 500px) {
          .phone-wrapper {
            padding: 0;
            background: var(--bg-page);
          }

          .phone-chassis {
            width: 100vw;
            height: 100vh;
            border-radius: 0;
            border: none;
            box-shadow: none;
          }

          .phone-notch {
            display: none; /* Hide notch on real phone screens */
          }

          .phone-status-bar {
            height: 28px;
            padding: 4px 16px 0 16px;
          }
        }
      `}</style>
    </div>
  );
};
