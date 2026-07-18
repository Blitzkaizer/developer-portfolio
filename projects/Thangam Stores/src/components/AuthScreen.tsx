import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ShieldCheck, ArrowRight, CornerDownLeft } from 'lucide-react';

export const AuthScreen: React.FC = () => {
  const { login } = useApp();
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [step, setStep] = useState<'details' | 'otp'>('details');
  const [otp, setOtp] = useState(['', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!/^\d{10}$/.test(phone)) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setError('');
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep('otp');
    }, 1000);
  };

  const handleOtpChange = (index: number, value: string) => {
    if (isNaN(Number(value))) return;
    const newOtp = [...otp];
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);
    setError(''); // Clear error on change

    // Auto-focus next input
    if (value && index < 3) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const otpCode = otp.join('');
    if (otpCode.length < 4) {
      setError('Please enter the full 4-digit code.');
      setOtp(['', '', '', '']);
      const firstInput = document.getElementById('otp-0');
      firstInput?.focus();
      return;
    }

    setError('');
    setLoading(true);

    const verifyUserBackend = async () => {
      try {
        const origin = window.location.origin;
        let backendBaseUrl = 'http://localhost:5000';
        if (origin.includes('localhost:') || origin.includes('127.0.0.1:')) {
          backendBaseUrl = origin.replace(/:517\d/, ':5000');
        } else {
          backendBaseUrl = '';
        }

        const response = await fetch(`${backendBaseUrl}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, phone })
        });
        const data = await response.json();
        
        if (data.success && data.token) {
          localStorage.setItem('thangam_token', data.token);
          login(data.user.name, data.user.phone);
        } else {
          setError(data.error || 'Failed to authenticate on backend.');
        }
      } catch (err: any) {
        console.warn('[AuthScreen] Server login failed, falling back to local session:', err.message);
        // Fallback local session if backend is offline
        login(name, phone);
      } finally {
        setLoading(false);
      }
    };

    setTimeout(() => {
      if (otpCode === '1234') {
        verifyUserBackend();
      } else {
        setLoading(false);
        setError('Aiyyo! Invalid OTP code. Please enter the correct code (Hint: Use 1234).');
        setOtp(['', '', '', '']);
        const firstInput = document.getElementById('otp-0');
        firstInput?.focus();
      }
    }, 1200);
  };

  return (
    <div className="auth-container animate-fade-in">
      <div className="auth-header">
        <div className="logo-badge">T</div>
        <h1 className="brand-name">Thangam Stores</h1>
        <p className="brand-tagline">Central Chennai\'s Premium Grocers</p>
      </div>

      <div className="auth-card glass">
        {step === 'details' ? (
          <form onSubmit={handlePhoneSubmit} className="auth-form animate-slide-up">
            <h2 className="form-title">Welcome to Thangam</h2>
            <p className="form-subtitle">Enter details to explore fresh quick-commerce</p>

            {error && <div className="error-banner">{error}</div>}

            <div className="input-group">
              <label>Your Name</label>
              <input
                type="text"
                placeholder="e.g. Navin Kumar"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading}
                className="form-input"
                required
              />
            </div>

            <div className="input-group">
              <label>Mobile Number</label>
              <div className="phone-input-wrapper">
                <span className="country-code">+91</span>
                <input
                  type="tel"
                  placeholder="98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  disabled={loading}
                  className="form-input phone-input"
                  required
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary auth-btn">
              {loading ? (
                <div className="spinner"></div>
              ) : (
                <>
                  Get Verification Code <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="auth-form animate-scale-in">
            <div className="back-link" onClick={() => { setStep('details'); setError(''); }}>
              <CornerDownLeft size={16} /> Change Name/Number
            </div>
            
            <h2 className="form-title">Enter OTP Code</h2>
            <p className="form-subtitle">
              We sent a 4-digit code to +91 {phone} <span style={{ color: 'var(--primary-color)', fontWeight: 'bold' }}>(Mock OTP: 1234)</span>
            </p>

            {error && <div className="error-banner">{error}</div>}

            <div className="otp-box-container">
              {otp.map((digit, idx) => (
                <input
                  key={idx}
                  id={`otp-${idx}`}
                  type="tel"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  onFocus={() => setError('')}
                  disabled={loading}
                  className="otp-input-field"
                  autoFocus={idx === 0}
                />
              ))}
            </div>

            <button type="submit" disabled={loading} className="btn-accent auth-btn pulse-glow">
              {loading ? (
                <div className="spinner"></div>
              ) : (
                <>
                  Verify & Enter Shop <ShieldCheck size={18} />
                </>
              )}
            </button>

            <div className="resend-ticker">
              Didn\'t receive code? <span className="resend-link">Resend in 25s</span>
            </div>
          </form>
        )}
      </div>

      <div className="auth-footer">
        <p>🔒 Secured by Thangam Pay Gateway</p>
        <p className="footer-subtext">By signing up, you agree to our local Delivery Terms.</p>
      </div>

      <style>{`
        .auth-container {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 30px 24px 60px 24px;
          background: linear-gradient(180deg, #fdfdfb 0%, #f4f6f4 100%);
          height: 100%;
          overflow-y: auto;
          scrollbar-width: none;
        }
        .auth-container::-webkit-scrollbar {
          display: none;
        }

        .auth-header {
          display: flex;
          flex-direction: column;
          align-items: center;
          margin-top: 30px;
        }

        .logo-badge {
          width: 50px;
          height: 50px;
          border-radius: 14px;
          background: var(--primary-color);
          color: white;
          font-family: var(--font-title);
          font-size: 26px;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 8px 16px rgba(13, 92, 58, 0.15);
          border: 2px solid var(--accent-color);
          margin-bottom: 12px;
        }

        .brand-name {
          font-family: var(--font-title);
          font-size: 24px;
          font-weight: 800;
          color: var(--text-dark);
          letter-spacing: -0.5px;
        }

        .brand-tagline {
          font-size: 12px;
          font-weight: 500;
          color: var(--text-muted);
          margin-top: 4px;
          letter-spacing: 0.5px;
          text-transform: uppercase;
        }

        .auth-card {
          border-radius: var(--radius-lg);
          padding: 24px;
          box-shadow: var(--shadow-lg);
          border: 1px solid rgba(13, 92, 58, 0.05);
          background: #ffffff;
        }

        .auth-form {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .form-title {
          font-family: var(--font-title);
          font-size: 20px;
          font-weight: 700;
          color: var(--text-dark);
        }

        .form-subtitle {
          font-size: 13px;
          color: var(--text-muted);
          margin-top: -10px;
          line-height: 1.4;
        }

        .error-banner {
          background: #fdf2f2;
          color: #de3e3e;
          border: 1px solid #fbd5d5;
          padding: 10px 12px;
          border-radius: var(--radius-sm);
          font-size: 12px;
          font-weight: 500;
        }

        .input-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .input-group label {
          font-size: 11px;
          font-weight: 700;
          color: var(--text-dark);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .form-input {
          font-family: var(--font-body);
          font-size: 14px;
          padding: 12px 16px;
          border-radius: var(--radius-md);
          border: 1.5px solid var(--border-medium);
          background: #fcfcfb;
          color: var(--text-dark);
          outline: none;
          transition: all var(--transition-fast);
        }

        .form-input:focus {
          border-color: var(--primary-color);
          background: white;
          box-shadow: 0 0 0 3px var(--primary-glow);
        }

        .phone-input-wrapper {
          display: flex;
          align-items: center;
          border: 1.5px solid var(--border-medium);
          border-radius: var(--radius-md);
          background: #fcfcfb;
          overflow: hidden;
          transition: all var(--transition-fast);
        }

        .phone-input-wrapper:focus-within {
          border-color: var(--primary-color);
          background: white;
          box-shadow: 0 0 0 3px var(--primary-glow);
        }

        .country-code {
          padding-left: 16px;
          padding-right: 8px;
          font-size: 14px;
          font-weight: 600;
          color: var(--text-muted);
          border-right: 1px solid var(--border-medium);
          user-select: none;
        }

        .phone-input {
          border: none !important;
          background: transparent !important;
          flex: 1;
          padding-left: 12px;
        }

        .auth-btn {
          width: 100%;
          margin-top: 8px;
          height: 48px;
        }

        .back-link {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          font-weight: 600;
          color: var(--primary-color);
          cursor: pointer;
          align-self: flex-start;
          transition: opacity var(--transition-fast);
        }

        .back-link:hover {
          opacity: 0.8;
        }

        .otp-box-container {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          margin: 12px 0;
        }

        .otp-input-field {
          width: 54px;
          height: 54px;
          border-radius: var(--radius-md);
          border: 1.5px solid var(--border-medium);
          text-align: center;
          font-size: 22px;
          font-weight: 700;
          font-family: var(--font-title);
          background: #fcfcfb;
          color: var(--text-dark);
          outline: none;
          transition: all var(--transition-fast);
        }

        .otp-input-field:focus {
          border-color: var(--accent-color);
          background: white;
          box-shadow: 0 0 0 3px rgba(216, 168, 72, 0.15);
        }

        .pulse-glow {
          animation: pulse-gold 3s infinite;
        }

        .resend-ticker {
          font-size: 12px;
          text-align: center;
          color: var(--text-muted);
          margin-top: 6px;
        }

        .resend-link {
          font-weight: 600;
          color: var(--text-light);
        }

        .spinner {
          width: 20px;
          height: 20px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: shimmer 1s infinite linear;
          background: none;
        }

        .auth-footer {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          font-weight: 600;
          color: var(--text-muted);
          text-align: center;
        }

        .footer-subtext {
          font-size: 9px;
          font-weight: 500;
          color: var(--text-light);
          max-width: 220px;
        }
      `}</style>
    </div>
  );
};
