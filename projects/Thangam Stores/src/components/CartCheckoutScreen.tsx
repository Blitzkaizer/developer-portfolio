import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  ChevronLeft,
  Plus, 
  Minus, 
  ShieldCheck, 
  CreditCard, 
  CheckCircle, 
  ShoppingBag, 
  MapPin, 
  ChevronRight,
  TrendingDown,
  X,
  AlertTriangle
} from 'lucide-react';

export const CartCheckoutScreen: React.FC = () => {
  const {
    cart,
    cartTotal,
    cartCount,
    user,
    setScreen,
    addToCart,
    removeFromCart,
    clearCart,
    deliveryMinutes,
    isSubscribed,
    setIsSubscribed,
    wheelDiscount,
    setWheelDiscount
  } = useApp();

  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'success'>('cart');
  const [loading, setLoading] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<'gpay' | 'cod'>('gpay');
  const [showVipPopup, setShowVipPopup] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState('TS-2026-98122');
  
  const [isSubstituteModalOpen, setIsSubstituteModalOpen] = useState(false);
  const [substituteSwapped, setSubstituteSwapped] = useState(false);
  const [showSwapToast, setShowSwapToast] = useState(false);

  // Coupon states
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponDiscountAmt, setCouponDiscountAmt] = useState(0);
  const [couponError, setCouponError] = useState('');

  const handleSwapPaneer = () => {
    addToCart('paneer-2');
    setSubstituteSwapped(true);
    setIsSubstituteModalOpen(false);
    setShowSwapToast(true);
    setTimeout(() => {
      setShowSwapToast(false);
    }, 4500);
  };

  React.useEffect(() => {
    if (cart.length > 0 && !isSubscribed && !hasSubInCart) {
      setShowVipPopup(true);
    }
  }, []);

  const hasSubInCart = cart.some(item => item.product.id === 'sub-gold-membership');
  const tangibleTotal = hasSubInCart ? Math.max(0, cartTotal - 15) : cartTotal;

  const deliveryFee = (isSubscribed || hasSubInCart || cartTotal > 300) ? 0 : 25;
  const handlingFee = 5;
  const discount = Math.round(tangibleTotal * 0.08); // 8% local discount on products
  const wheelDiscountAmt = wheelDiscount > 0 ? Math.round(tangibleTotal * (wheelDiscount / 100)) : 0;
  const finalTotal = Math.max(0, cartTotal + deliveryFee + handlingFee - discount - wheelDiscountAmt - couponDiscountAmt);

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponError('Please enter a coupon code.');
      return;
    }
    if (code === 'MANGOMANIA' || code === 'MANGO20') {
      const discountVal = Math.round(tangibleTotal * 0.20);
      setAppliedCoupon(code);
      setCouponDiscountAmt(discountVal);
      setCouponError('');
    } else if (code === 'MANGO25') {
      const discountVal = Math.round(tangibleTotal * 0.25);
      setAppliedCoupon(code);
      setCouponDiscountAmt(discountVal);
      setCouponError('');
    } else {
      setCouponError("Aiyyo! Invalid coupon code. Try 'MANGOMANIA' or 'MANGO20'.");
    }
  };

  const handleCheckout = () => {
    setLoading(true);
    
    // Generate a unique order ID for checkout
    const orderId = `TS-2026-${Math.floor(10000 + Math.random() * 90000)}`;
    setPlacedOrderId(orderId);

    const userPhone = user?.phone || '';
    const userName = user?.name || 'Valued Customer';

    const sendWhatsAppNotification = async () => {
      if (!userPhone) {
        console.warn('[Checkout] No user phone number found, skipping WhatsApp notification.');
        return;
      }
      try {
        const origin = window.location.origin;
        let backendBaseUrl = 'http://localhost:5000';
        if (origin.includes('localhost:') || origin.includes('127.0.0.1:')) {
          // Point to port 5000 if we are running in dev mode
          backendBaseUrl = origin.replace(/:517\d/, ':5000');
        } else {
          backendBaseUrl = '';
        }
        
        console.log(`[Checkout] Sending WhatsApp notification request to ${backendBaseUrl}/api/v1/whatsapp/test-send for number: ${userPhone}`);
        const response = await fetch(`${backendBaseUrl}/api/v1/whatsapp/test-send`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            to: userPhone,
            type: 'order_placed',
            customerName: userName,
            orderId: orderId,
            total: finalTotal,
            estDelivery: `${deliveryMinutes} Minutes`
          })
        });
        const data = await response.json();
        console.log('[Checkout] WhatsApp notification sent successfully:', data);
      } catch (err) {
        console.error('[Checkout] Failed to trigger WhatsApp notification:', err);
      }
    };

    setTimeout(async () => {
      await sendWhatsAppNotification();
      setLoading(false);
      // Activate subscription if purchased
      if (hasSubInCart) {
        setIsSubscribed(true);
      }
      setWheelDiscount(0); // Reset wheel discount after purchase
      setCheckoutStep('success');
    }, 1800);
  };

  const handleBackToShop = () => {
    if (checkoutStep === 'success') {
      clearCart();
    }
    setScreen('home');
  };

  return (
    <div className="cart-screen-container animate-fade-in no-scrollbar">
      {checkoutStep === 'success' ? (
        <div className="checkout-success-container animate-fade-in">
          <div className="success-content animate-scale-in">
            <div className="success-badge">T</div>
            <div className="success-tick-wrapper">
              <CheckCircle size={44} className="success-tick-icon" />
            </div>
            <h2>Order Placed Successfully!</h2>
            <p className="order-id-label">ORDER ID: #{placedOrderId}</p>

            {/* Premium Tracking Stepper */}
            <div className="success-stepper">
              <div className="stepper-track"></div>
              <div className="stepper-step completed">
                <div className="step-circle">✓</div>
                <span className="step-label">Ordered</span>
              </div>
              <div className="stepper-step active">
                <div className="step-circle pulse-animation">🍳</div>
                <span className="step-label">Packing</span>
              </div>
              <div className="stepper-step">
                <div className="step-circle">🚴</div>
                <span className="step-label">On Way</span>
              </div>
              <div className="stepper-step">
                <div className="step-circle">📍</div>
                <span className="step-label">Arrived</span>
              </div>
            </div>

            <div className="success-tracking-card glass">
              <div className="tracking-row">
                <MapPin size={18} className="track-icon" />
                <div>
                  <h4>Delivery Address</h4>
                  <p>{user?.address || '14, Luz Church Road, Mylapore'}</p>
                </div>
              </div>
              <div className="tracking-row highlight">
                <ShieldCheck size={18} className="track-icon" />
                <div>
                  <h4>Guaranteed Delivery Time</h4>
                  <p>Arriving in central Chennai within {deliveryMinutes} minutes!</p>
                </div>
              </div>
            </div>

            <p className="success-thank-you">
              Thank you for supporting <strong>Thangam Stores</strong>! Your neighborhood grocer is already packaging your fresh items.
            </p>

            <button className="btn-primary success-btn" onClick={handleBackToShop}>
              Continue Shopping
            </button>
          </div>
        </div>
      ) : (
        <>
      {showVipPopup && (
        <div className="vip-popup-backdrop" onClick={() => setShowVipPopup(false)}>
          <div className="vip-popup-content animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="vip-popup-header">
              <span className="vip-popup-gold-pill">👑 THANGAM GOLD VIP</span>
              <button className="vip-popup-close" onClick={() => setShowVipPopup(false)}>
                <X size={18} />
              </button>
            </div>
            
            <h2 className="vip-popup-title">Save Extra on This Order! ⚡</h2>
            <p className="vip-popup-subtitle">Add monthly VIP membership for just <strong>₹15</strong> and unlock premium benefits instantly:</p>
            
            <div className="vip-popup-benefits-list">
              <div className="vip-popup-benefit">
                <span className="vip-benefit-icon">🚚</span>
                <div>
                  <strong>Unlimited FREE Delivery</strong>
                  <span>On all orders above ₹99 (Get free delivery on this order!)</span>
                </div>
              </div>
              <div className="vip-popup-benefit">
                <span className="vip-benefit-icon">💰</span>
                <div>
                  <strong>Flat 10% Extra Savings</strong>
                  <span>Save on checkout across provisions, staples & groceries.</span>
                </div>
              </div>
              <div className="vip-popup-benefit">
                <span className="vip-benefit-icon">🎡</span>
                <div>
                  <strong>3x spins on the Mystery Wheel</strong>
                  <span>9 total spins with 6-hourly refreshes for IPL prizes!</span>
                </div>
              </div>
              <div className="vip-popup-benefit">
                <span className="vip-benefit-icon">🚀</span>
                <div>
                  <strong>Priority Neighborhood Dispatch</strong>
                  <span>Your orders get packaged first in cool chambers.</span>
                </div>
              </div>
            </div>
            
            <div className="vip-popup-actions">
              <button 
                className="btn-accent vip-popup-add-btn" 
                onClick={() => {
                  addToCart('sub-gold-membership');
                  setShowVipPopup(false);
                }}
              >
                Join VIP Club & Add to Cart (₹15)
              </button>
              <button className="vip-popup-later-btn" onClick={() => setShowVipPopup(false)}>
                Maybe Later
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Header */}
      <div className="cart-header glass">
        <button className="cart-back-btn" onClick={() => setScreen('home')}>
          <ChevronLeft size={20} />
        </button>
        <span className="cart-header-title">Checkout Basket</span>
        <div style={{ width: '36px' }}></div>
      </div>

      {/* Cart Scroll content */}
      <div className="cart-scroll-content no-scrollbar">
        {cart.length === 0 ? (
          <div className="empty-cart-state animate-scale-in">
            <ShoppingBag size={48} className="empty-bag-icon" />
            <h3>Your Basket is Empty</h3>
            <p>Explore Thangam Stores premium catalogs to add fresh groceries & provisions.</p>
            <button className="btn-primary empty-cart-btn" onClick={() => setScreen('home')}>
              Browse Categories
            </button>
          </div>
        ) : (
          <>
            {/* Delivery address banner */}
            <div className="cart-delivery-address-card glass">
              <div className="address-meta">
                <MapPin size={16} className="addr-pin" />
                <div>
                  <strong>Delivery to Home</strong>
                  <p>{user?.address || 'Mylapore, Chennai'}</p>
                </div>
              </div>
              <ChevronRight size={14} className="addr-arrow" />
            </div>

            {/* Eco-Freshness Score Card */}
            <div className="cart-eco-freshness-card glass">
              <div className="eco-header">
                <span className="eco-leaf-badge">🍃 Chennai Eco-Freshness Index</span>
                <span className="eco-score-badge">94/100</span>
              </div>
              <div className="eco-body">
                <div className="eco-progress-bar">
                  <div className="eco-progress-fill" style={{ width: '94%' }}></div>
                </div>
                <div className="eco-details" style={{ display: 'flex', flexDirection: 'column', gap: '3px', marginTop: '6px' }}>
                  <span className="eco-detail-item">📍 Farm-to-Fork: <strong>Sourced within 45 km (Kanchipuram)</strong></span>
                  <span className="eco-detail-item">⏱️ Delivery Speed: <strong>Picked & packaged within 18 hours</strong></span>
                  <span className="eco-detail-item">🌱 Carbon Saved: <strong>-120g CO2 offset via direct transport</strong></span>
                </div>
              </div>
            </div>

            {/* Cart Items List */}
            <div className="cart-items-section">
              <h3 className="cart-section-title">Items in Basket ({cartCount})</h3>
              <div className="cart-items-list">
                {cart.map((item) => (
                  <div key={item.product.id} className="cart-item-card animate-slide-up">
                    <img src={item.product.image} alt={item.product.name} className="cart-item-img" />
                    <div className="cart-item-info">
                      <h4>{item.product.name}</h4>
                      <span className="cart-item-weight">{item.product.weight}</span>
                      <div className="cart-item-pricing">
                        <span className="cart-item-price">₹{item.product.price}</span>
                        <span className="cart-item-strike">₹{item.product.originalPrice}</span>
                      </div>
                    </div>
                    
                    {/* Stepper controls */}
                    <div className="stepper-container cart-item-stepper">
                      <button className="stepper-btn" onClick={() => removeFromCart(item.product.id)}>
                        <Minus size={12} />
                      </button>
                      <span className="stepper-value">{item.quantity}</span>
                      <button className="stepper-btn" onClick={() => addToCart(item.product.id)}>
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Smart Substitute Section */}
            {!substituteSwapped && (
              <div className="cart-items-section unavailable-section" style={{ marginTop: '16px' }}>
                <h3 className="cart-section-title warning-title" style={{ color: '#dc2626', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <AlertTriangle size={14} /> Unavailable Items in Cart (1)
                </h3>
                <div className="cart-items-list">
                  <div className="cart-item-card out-of-stock" style={{ background: '#fef2f2', border: '1px solid #fecaca', display: 'flex', alignItems: 'center', padding: '10px', borderRadius: 'var(--radius-sm)' }}>
                    <img src="https://www.bbassets.com/media/uploads/p/l/40003150_5-milky-mist-paneer-premium-fresh.jpg" alt="Milky Mist Paneer" className="cart-item-img grayscaled" style={{ filter: 'grayscale(100%)', width: '40px', height: '40px', objectFit: 'contain' }} />
                    <div className="cart-item-info" style={{ flex: 1, marginLeft: '10px' }}>
                      <h4 className="line-through-text" style={{ textDecoration: 'line-through', fontSize: '12px', margin: 0 }}>Milky Mist Fresh Paneer</h4>
                      <span className="cart-item-weight" style={{ fontSize: '10px', color: 'var(--text-medium)' }}>200g</span>
                      <div className="out-of-stock-label" style={{ color: '#dc2626', fontSize: '9px', fontWeight: 700, marginTop: '2px' }}>Temporarily Out of Stock</div>
                    </div>
                    <button 
                      className="btn-swap-substitute" 
                      onClick={() => setIsSubstituteModalOpen(true)}
                      style={{ background: 'var(--primary-dark)', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', fontSize: '10px', fontWeight: 700, cursor: 'pointer' }}
                    >
                      AI Swap
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Coupon / Savings Card */}
            <div className="cart-savings-card glass">
              <TrendingDown size={18} className="savings-icon" />
              <div>
                <h4>Local Shop Savings</h4>
                <p>Saved ₹{discount} with Thangam D2C Direct pricing!</p>
              </div>
              <span className="savings-badge">Saved</span>
            </div>

            {/* Coupon Code Input Card */}
            <div className="cart-coupon-input-card glass" style={{ background: '#ffffff', border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-md)', padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <h4 style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', margin: 0, letterSpacing: '0.5px' }}>Apply Promo Coupon</h4>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input 
                  type="text" 
                  placeholder="e.g. MANGOMANIA" 
                  value={couponInput}
                  onChange={(e) => {
                    setCouponInput(e.target.value.toUpperCase());
                    setCouponError('');
                  }}
                  disabled={appliedCoupon !== null}
                  style={{
                    flex: 1,
                    padding: '8px 12px',
                    borderRadius: '6px',
                    border: '1.5px solid var(--border-medium)',
                    fontSize: '12px',
                    fontWeight: '700',
                    color: 'var(--text-dark)',
                    backgroundColor: appliedCoupon ? '#f3f4f6' : '#ffffff',
                    outline: 'none'
                  }}
                />
                {appliedCoupon ? (
                  <button 
                    onClick={() => {
                      setAppliedCoupon(null);
                      setCouponInput('');
                      setCouponDiscountAmt(0);
                    }}
                    style={{
                      padding: '8px 14px',
                      borderRadius: '6px',
                      border: '1px solid #ef4444',
                      background: '#fef2f2',
                      color: '#ef4444',
                      fontSize: '11px',
                      fontWeight: '700',
                      cursor: 'pointer'
                    }}
                  >
                    Remove
                  </button>
                ) : (
                  <button 
                    onClick={handleApplyCoupon}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '6px',
                      border: 'none',
                      background: 'var(--primary-color)',
                      color: '#ffffff',
                      fontSize: '11px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      boxShadow: '0 2px 4px rgba(0, 180, 137, 0.15)'
                    }}
                  >
                    Apply
                  </button>
                )}
              </div>
              {couponError && <span style={{ fontSize: '10px', color: '#ef4444', fontWeight: '600' }}>⚠️ {couponError}</span>}
              {appliedCoupon && <span style={{ fontSize: '10px', color: '#059669', fontWeight: '700' }}>🎉 Coupon '{appliedCoupon}' applied successfully! Saved ₹{couponDiscountAmt}!</span>}
            </div>

            {/* Bill Details */}
            <div className="bill-details-section">
              <h3 className="cart-section-title">Bill Summary</h3>
              <div className="bill-card glass">
                <div className="bill-row">
                  <span>Basket Subtotal</span>
                  <span>₹{cartTotal}</span>
                </div>
                <div className="bill-row">
                  <span>Delivery Charge</span>
                  <span className={deliveryFee === 0 ? 'free-green' : ''}>
                    {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
                  </span>
                </div>
                <div className="bill-row">
                  <span>Handling & Packing Fee</span>
                  <span>₹{handlingFee}</span>
                </div>
                <div className="bill-row discount-row">
                  <span>Neighborhood Discount (8%)</span>
                  <span>-₹{discount}</span>
                </div>
                {wheelDiscountAmt > 0 && (
                  <div className="bill-row discount-row" style={{ color: '#0284c7' }}>
                    <span>IPL Wheel SIX Discount ({wheelDiscount}%)</span>
                    <span>-₹{wheelDiscountAmt}</span>
                  </div>
                )}
                {couponDiscountAmt > 0 && (
                  <div className="bill-row discount-row" style={{ color: '#059669' }}>
                    <span>Coupon Discount ({appliedCoupon})</span>
                    <span>-₹{couponDiscountAmt}</span>
                  </div>
                )}
                <div className="bill-divider"></div>
                <div className="bill-row final-row">
                  <span>Total Amount Pay</span>
                  <span>₹{finalTotal}</span>
                </div>
              </div>
            </div>

            {/* Express Checkout section - ABOVE THE FOLD / PROMINENT */}
            <div className="express-checkout-section">
              <h3 className="cart-section-title">Express Payment Methods</h3>
              
              <div className="payment-options">
                {/* Google Pay Button - Premium Layout */}
                <button 
                  className={`payment-btn gpay-btn ${selectedPayment === 'gpay' ? 'selected' : ''}`}
                  onClick={() => setSelectedPayment('gpay')}
                  disabled={loading}
                >
                  <div className="payment-select-dot"></div>
                  <div className="gpay-brand">
                    <span className="pay-txt">Pay with</span>
                    <span className="g-logo">G</span>
                    <span className="pay-logo">Pay</span>
                  </div>
                </button>

                {/* Cash on Delivery */}
                <button 
                  className={`payment-btn cod-btn ${selectedPayment === 'cod' ? 'selected' : ''}`}
                  onClick={() => setSelectedPayment('cod')}
                  disabled={loading}
                >
                  <div className="payment-select-dot"></div>
                  <CreditCard size={16} />
                  <span>Cash on Delivery / UPI Scanner</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Floating Bottom Action CTA */}
      {cart.length > 0 && (
        <div className="cart-bottom-cta-bar glass animate-slide-up">
          <div className="cta-total-info">
            <span className="cta-total-label">Grand Total</span>
            <span className="cta-total-val">₹{finalTotal}</span>
          </div>

          <button 
            className={`btn-accent cart-checkout-btn ${selectedPayment === 'gpay' ? 'gpay-themed' : ''}`} 
            onClick={handleCheckout}
            disabled={loading}
          >
            {loading ? (
              <div className="spinner"></div>
            ) : selectedPayment === 'gpay' ? (
              <>
                Express GPay Checkout
              </>
            ) : (
              <>
                Place COD Order
              </>
            )}
          </button>
        </div>
      )}

      {/* Smart Substitute Modal */}
      {isSubstituteModalOpen && (
        <div className="sub-modal-backdrop" onClick={() => setIsSubstituteModalOpen(false)}>
          <div className="sub-modal-content animate-scale-in" onClick={(e) => e.stopPropagation()}>
            <div className="sub-modal-header">
              <h3>🤖 AI Smart Substitute Assistant</h3>
              <button className="sub-modal-close" onClick={() => setIsSubstituteModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            
            <p className="sub-modal-subtitle">
              The item in your cart is out of stock. We found a highly rated, identical match with extra savings:
            </p>

            <div className="sub-comparison-box">
              <div className="sub-col original">
                <span className="sub-col-label">OUT OF STOCK</span>
                <img src="https://www.bbassets.com/media/uploads/p/l/40003150_5-milky-mist-paneer-premium-fresh.jpg" alt="Milky Mist Paneer" />
                <strong>Milky Mist Paneer</strong>
                <span className="sub-price">₹140</span>
                <span className="sub-rating">⭐ 4.8</span>
              </div>
              
              <div className="sub-divider-vs">VS</div>
              
              <div className="sub-col recommendation">
                <span className="sub-col-label match-pill">94% MATCH</span>
                <img src="https://www.bbassets.com/media/uploads/p/l/40329265_2-amul-fresh-paneer-block.jpg" alt="Amul Fresh Paneer" />
                <strong>Amul Fresh Paneer</strong>
                <span className="sub-price saved">₹125</span>
                <span className="sub-rating">⭐ 4.7</span>
              </div>
            </div>

            <div className="sub-savings-summary">
              💰 You save: <strong style={{ color: '#10b981', fontSize: '13px' }}>₹15</strong> on this swap!
            </div>

            <button className="btn-accent sub-swap-action-btn" onClick={handleSwapPaneer}>
              Apply AI Recommended Swap (Save ₹15)
            </button>
          </div>
        </div>
      )}

      {/* Swap Success Toast */}
      {showSwapToast && (
        <div className="swap-toast-banner animate-slide-up">
          <CheckCircle size={16} />
          <span>Swapped out-of-stock Milky Mist Paneer for <strong>Amul Fresh Paneer</strong> & saved ₹15!</span>
        </div>
      )}
      </>
      )}

      <style>{`
        .cart-screen-container {
          flex: 1;
          display: flex;
          flex-direction: column;
          background: #fbfbfa;
          height: 100%;
          position: relative;
        }

        .cart-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 16px;
          border-bottom: 1px solid var(--border-light);
          position: sticky;
          top: 0;
          z-index: 100;
        }

        .cart-back-btn {
          background: #fff;
          border: 1px solid var(--border-medium);
          color: var(--primary-dark);
          width: 34px;
          height: 34px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 2px 4px rgba(0,0,0,0.02);
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .cart-back-btn:hover {
          background: #f4f4f5;
          transform: scale(1.08);
          border-color: var(--primary-color);
        }

        .cart-back-btn:active {
          transform: scale(0.92);
        }

        .cart-header-title {
          font-family: var(--font-title);
          font-size: 14px;
          font-weight: 700;
          color: var(--text-dark);
        }

        .cart-scroll-content {
          flex: 1;
          overflow-y: auto;
          padding: 16px 16px 20px 16px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .empty-cart-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 60px 20px;
          gap: 12px;
        }

        .empty-bag-icon {
          color: var(--text-light);
          stroke-width: 1.5;
        }

        .empty-cart-state h3 {
          font-family: var(--font-title);
          font-size: 18px;
          font-weight: 700;
        }

        .empty-cart-state p {
          font-size: 12px;
          color: var(--text-muted);
          line-height: 1.4;
          max-width: 240px;
        }

        .empty-cart-btn {
          margin-top: 8px;
        }

        .cart-delivery-address-card {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 14px;
          border-radius: var(--radius-md);
          border: 1px solid var(--border-medium);
          background: #ffffff;
        }

        .address-meta {
          display: flex;
          gap: 10px;
          align-items: flex-start;
        }

        .addr-pin {
          color: var(--primary-color);
          margin-top: 2px;
        }

        .address-meta strong {
          font-family: var(--font-title);
          font-size: 12px;
          color: var(--text-dark);
        }

        .address-meta p {
          font-size: 10px;
          color: var(--text-muted);
          margin-top: 1px;
        }

        .addr-arrow {
          color: var(--text-light);
        }

        .cart-section-title {
          font-family: var(--font-title);
          font-size: 13px;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 10px;
        }

        .cart-items-section {
          display: flex;
          flex-direction: column;
        }

        .cart-items-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .cart-item-card {
          display: flex;
          align-items: center;
          background: #ffffff;
          padding: 12px;
          border-radius: var(--radius-md);
          border: 1px solid var(--border-light);
          gap: 12px;
        }

        .cart-item-img {
          width: 56px;
          height: 56px;
          border-radius: var(--radius-sm);
          object-fit: cover;
        }

        .cart-item-info {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .cart-item-info h4 {
          font-size: 12px;
          font-weight: 600;
          color: var(--text-dark);
          line-height: 1.3;
        }

        .cart-item-weight {
          font-size: 9px;
          color: var(--text-muted);
        }

        .cart-item-pricing {
          display: flex;
          align-items: baseline;
          gap: 6px;
          margin-top: 2px;
        }

        .cart-item-price {
          font-size: 12px;
          font-weight: 700;
          color: var(--text-dark);
        }

        .cart-item-strike {
          font-size: 9px;
          text-decoration: line-through;
          color: var(--text-light);
        }

        .cart-item-stepper {
          width: 90px;
          height: 32px;
        }

        .cart-savings-card {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px;
          border-radius: var(--radius-md);
          background: #e6f7e8;
          border: 1.5px solid #a3cfb5;
        }

        .savings-icon {
          color: #2e7d32;
        }

        .cart-savings-card h4 {
          font-family: var(--font-title);
          font-size: 12px;
          color: #1b5e20;
          font-weight: 700;
        }

        .cart-savings-card p {
          font-size: 10px;
          color: #2e7d32;
          margin-top: 1px;
        }

        .savings-badge {
          margin-left: auto;
          background: #2e7d32;
          color: white;
          font-size: 8px;
          font-weight: 800;
          padding: 2px 6px;
          border-radius: 4px;
          text-transform: uppercase;
        }

        .bill-card {
          padding: 14px;
          border-radius: var(--radius-md);
          border: 1px solid var(--border-medium);
          background: #ffffff;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .bill-row {
          display: flex;
          justify-content: space-between;
          font-size: 12px;
          color: var(--text-muted);
        }

        .discount-row {
          color: #2e7d32;
          font-weight: 600;
        }

        .free-green {
          color: #2e7d32;
          font-weight: 700;
        }

        .bill-divider {
          height: 1px;
          background: var(--border-medium);
          margin: 4px 0;
        }

        .final-row {
          font-family: var(--font-title);
          font-size: 14px;
          font-weight: 800;
          color: var(--text-dark);
        }

        .express-checkout-section {
          display: flex;
          flex-direction: column;
        }

        .payment-options {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .payment-btn {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px;
          border-radius: var(--radius-md);
          border: 1.5px solid var(--border-medium);
          background: white;
          cursor: pointer;
          transition: all var(--transition-fast);
          width: 100%;
        }

        .payment-btn:active {
          transform: scale(0.98);
        }

        .payment-btn.selected {
          border-color: var(--primary-color);
          background: rgba(13, 92, 58, 0.02);
        }

        .payment-select-dot {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          border: 2px solid var(--text-light);
          position: relative;
        }

        .payment-btn.selected .payment-select-dot {
          border-color: var(--primary-color);
          background: var(--primary-color);
        }

        .payment-btn.selected .payment-select-dot::after {
          content: '';
          position: absolute;
          width: 6px;
          height: 6px;
          background: white;
          border-radius: 50%;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
        }

        .gpay-btn {
          background: #111111 !important;
          color: white;
          border: none !important;
          justify-content: flex-start;
        }

        .gpay-btn.selected {
          box-shadow: 0 0 0 3px rgba(13, 92, 58, 0.25);
        }

        .gpay-brand {
          display: flex;
          align-items: center;
          font-family: 'Product Sans', sans-serif;
          font-weight: 500;
          font-size: 14px;
        }

        .pay-txt {
          opacity: 0.85;
          margin-right: 4px;
        }

        .g-logo {
          font-weight: 700;
          color: #4285f4;
          font-size: 16px;
        }

        .pay-logo {
          font-weight: 600;
          color: white;
          margin-left: 2px;
        }

        .cod-btn {
          color: var(--text-dark);
          font-size: 12px;
          font-weight: 600;
        }

        .cart-bottom-cta-bar {
          height: 84px;
          padding-bottom: 12px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-left: 16px;
          padding-right: 16px;
          border-top: 1px solid var(--border-light);
          z-index: 100;
          background: var(--bg-glass);
          flex-shrink: 0;
        }

        /* ─── Bottom Navigation Bar ─── */
        .bottom-nav-bar {
          display: flex;
          justify-content: space-around;
          align-items: center;
          padding: 8px 12px;
          background: rgba(255, 255, 255, 0.85);
          backdrop-filter: blur(10px);
          border-top: 1px solid rgba(0, 0, 0, 0.08);
          z-index: 1000;
          height: 64px;
          flex-shrink: 0;
        }

        .nav-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          background: none;
          border: none;
          color: var(--text-muted);
          font-size: 10px;
          font-weight: 600;
          cursor: pointer;
          gap: 4px;
          transition: all 0.2s ease;
          padding: 6px 12px;
          position: relative;
        }

        .nav-item:hover, .nav-item.active {
          color: var(--primary-color);
        }

        .nav-ai-item {
          position: relative;
          color: var(--primary-color);
        }
        
        .ai-icon {
          animation: pulse 2s infinite alternate;
        }

        .nav-ai-glow {
          position: absolute;
          top: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 32px;
          height: 32px;
          background: rgba(13, 92, 58, 0.1);
          border-radius: 50%;
          filter: blur(6px);
          pointer-events: none;
        }

        .cart-badge-container {
          position: relative;
          display: inline-block;
        }

        .cart-badge-dot {
          position: absolute;
          top: -6px;
          right: -8px;
          background: #ef4444;
          color: white;
          font-size: 8px;
          font-weight: 900;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1.5px solid white;
        }

        .cta-total-info {
          display: flex;
          flex-direction: column;
        }

        .cta-total-label {
          font-size: 9px;
          color: var(--text-light);
          text-transform: uppercase;
          font-weight: 700;
          letter-spacing: 0.5px;
        }

        .cta-total-val {
          font-family: var(--font-title);
          font-size: 18px;
          font-weight: 800;
          color: var(--text-dark);
          margin-top: 1px;
        }

        .cart-checkout-btn {
          flex: 1;
          max-width: 200px;
          height: 48px;
        }

        .gpay-themed {
          background: #111111 !important;
          color: white !important;
          border: none !important;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }

        /* Success screen styling */
        .checkout-success-container {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          background: linear-gradient(180deg, #fdfdfb 0%, #edf4f0 100%);
          padding: 24px;
          height: 100%;
          text-align: center;
        }

        .success-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          max-width: 320px;
        }

        .success-badge {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          background: var(--primary-color);
          color: white;
          font-family: var(--font-title);
          font-size: 22px;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1.5px solid var(--accent-color);
        }

        .success-icon-wrapper {
          position: relative;
        }

        .success-tick-icon {
          color: var(--primary-color);
        }

        .success-content h2 {
          font-family: var(--font-title);
          font-size: 22px;
          font-weight: 800;
          color: var(--text-dark);
          line-height: 1.2;
        }

        .order-id-label {
          font-size: 11px;
          font-weight: 700;
          color: var(--text-muted);
          background: #e1e9e5;
          padding: 4px 8px;
          border-radius: 4px;
          letter-spacing: 0.5px;
        }

        .success-tracking-card {
          width: 100%;
          border-radius: var(--radius-lg);
          padding: 16px;
          border: 1px solid var(--border-medium);
          background: #ffffff;
          display: flex;
          flex-direction: column;
          gap: 12px;
          text-align: left;
        }

        .tracking-row {
          display: flex;
          gap: 10px;
          align-items: flex-start;
        }

        .track-icon {
          color: var(--primary-color);
          margin-top: 2px;
        }

        .tracking-row h4 {
          font-family: var(--font-title);
          font-size: 11px;
          font-weight: 700;
          color: var(--text-dark);
          text-transform: uppercase;
        }

        .tracking-row p {
          font-size: 10px;
          color: var(--text-muted);
          margin-top: 1px;
          line-height: 1.3;
        }

        .tracking-row.highlight {
          background: var(--primary-glow);
          padding: 10px;
          border-radius: var(--radius-md);
        }

        .tracking-row.highlight .track-icon {
          color: var(--primary-color);
        }

        .success-thank-you {
          font-size: 11px;
          color: var(--text-muted);
          line-height: 1.4;
        }

        .success-btn {
          width: 100%;
          height: 48px;
          margin-top: 8px;
        }

        /* Stepper and premium improvements */
        .success-stepper {
          display: flex;
          justify-content: space-between;
          align-items: center;
          width: 100%;
          position: relative;
          padding: 8px 10px;
          margin: 10px 0;
        }

        .stepper-track {
          position: absolute;
          top: 24px;
          left: 32px;
          right: 32px;
          height: 3px;
          background: #e1e7e4;
          z-index: 1;
        }

        .stepper-step {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          z-index: 2;
          width: 25%;
        }

        .step-circle {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background: #ffffff;
          border: 2px solid #e1e7e4;
          color: var(--text-light);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          font-weight: 700;
          transition: all var(--transition-normal);
        }

        .stepper-step.completed .step-circle {
          background: var(--primary-color);
          border-color: var(--primary-color);
          color: white;
        }

        .stepper-step.active .step-circle {
          background: var(--accent-light);
          border-color: var(--accent-color);
          color: var(--primary-color);
          font-size: 15px;
          box-shadow: 0 0 12px rgba(216, 168, 72, 0.4);
        }

        .step-circle.pulse-animation {
          animation: pulse-gold 2s infinite alternate;
        }

        .step-label {
          font-size: 9px;
          font-weight: 700;
          color: var(--text-light);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .stepper-step.completed .step-label {
          color: var(--primary-color);
        }

        .stepper-step.active .step-label {
          color: var(--text-dark);
        }

        .success-tick-wrapper {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: rgba(13, 92, 58, 0.05);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 4px;
          border: 1px dashed rgba(13, 92, 58, 0.15);
          animation: pulse-green 3s infinite;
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

        /* VIP Promo Popup Styles */
        .vip-popup-backdrop {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.6);
          z-index: 1005;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          backdrop-filter: blur(4px);
        }

        .vip-popup-content {
          width: 100%;
          max-width: 340px;
          background: radial-gradient(circle at 80% 20%, rgba(255, 215, 0, 0.15), transparent 50%), linear-gradient(180deg, #121814 0%, #080a09 100%);
          border-radius: var(--radius-lg);
          border: 2px solid #ffd700;
          box-shadow: 0 10px 40px rgba(255, 215, 0, 0.2), inset 0 0 15px rgba(255, 215, 0, 0.05);
          padding: 24px 20px;
          color: white;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .vip-popup-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .vip-popup-gold-pill {
          background: linear-gradient(90deg, #ffd700, #ff8c00);
          color: #111;
          font-weight: 900;
          font-size: 10px;
          padding: 4px 12px;
          border-radius: 50px;
          letter-spacing: 0.5px;
          box-shadow: 0 0 10px rgba(255, 215, 0, 0.3);
        }

        .vip-popup-close {
          background: transparent;
          border: none;
          color: #94a3b8;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 4px;
          border-radius: 50%;
          transition: background 0.2s;
        }

        .vip-popup-close:hover {
          background: rgba(255, 255, 255, 0.08);
          color: white;
        }

        .vip-popup-title {
          font-family: var(--font-title);
          font-size: 19px;
          font-weight: 850;
          line-height: 1.25;
          text-shadow: 0 2px 4px rgba(0,0,0,0.5);
          color: white !important;
        }

        .vip-popup-subtitle {
          font-size: 11px;
          color: #cbd5e1;
          line-height: 1.45;
        }

        .vip-popup-benefits-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .vip-popup-benefit {
          display: flex;
          gap: 12px;
          align-items: flex-start;
        }

        .vip-benefit-icon {
          font-size: 20px;
          flex-shrink: 0;
        }

        .vip-popup-benefit strong {
          display: block;
          font-family: var(--font-title);
          font-size: 12px;
          font-weight: 700;
          color: #ffd700;
        }

        .vip-popup-benefit span {
          display: block;
          font-size: 10.5px;
          color: #94a3b8;
          margin-top: 2px;
          line-height: 1.35;
        }

        .vip-popup-actions {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-top: 4px;
        }

        .vip-popup-add-btn {
          width: 100%;
          height: 44px;
          font-size: 12.5px;
          font-weight: 800;
          background: linear-gradient(90deg, #ffd700 0%, #ff8c00 100%) !important;
          color: #111 !important;
          box-shadow: 0 4px 15px rgba(255, 215, 0, 0.3);
          border: none;
          border-radius: var(--radius-sm);
          cursor: pointer;
        }

        .vip-popup-add-btn:active {
          transform: scale(0.98);
        }

        .vip-popup-later-btn {
          width: 100%;
          height: 36px;
          background: transparent;
          border: 1px solid rgba(255, 255, 255, 0.15);
          color: #cbd5e1;
          font-size: 11px;
          font-weight: 600;
          border-radius: var(--radius-sm);
          cursor: pointer;
          transition: all 0.2s;
        }

        .vip-popup-later-btn:hover {
          background: rgba(255, 255, 255, 0.05);
          color: white;
          border-color: rgba(255, 255, 255, 0.3);
        }

        /* 4. Eco-Freshness Index styles */
        .cart-eco-freshness-card {
          margin: 12px 16px;
          background: rgba(240, 253, 244, 0.65) !important;
          border: 1px solid rgba(187, 247, 208, 0.8) !important;
          border-radius: var(--radius-sm);
          padding: 12px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .eco-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .eco-leaf-badge {
          font-family: var(--font-title);
          font-size: 11.5px;
          font-weight: 700;
          color: #166534;
        }

        .eco-score-badge {
          font-family: var(--font-title);
          font-size: 12px;
          font-weight: 800;
          color: #15803d;
          background: #dcfce7;
          padding: 2px 6px;
          border-radius: 4px;
        }

        .eco-progress-bar {
          background: #e2e8f0;
          height: 6px;
          border-radius: 3px;
          overflow: hidden;
          width: 100%;
        }

        .eco-progress-fill {
          background: linear-gradient(90deg, #10b981 0%, #15803d 100%);
          height: 100%;
          border-radius: 3px;
          transition: width 1s ease-out;
        }

        .eco-details {
          display: flex;
          flex-direction: column;
          gap: 4px;
          margin-top: 4px;
        }

        .eco-detail-item {
          font-size: 10px;
          color: #374151;
        }

        /* 5. Smart Substitute Styles */
        .sub-modal-backdrop {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.5);
          backdrop-filter: blur(4px);
          z-index: 20000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
        }

        .sub-modal-content {
          background: #fff;
          border-radius: var(--radius-md);
          border: 1px solid var(--border-medium);
          box-shadow: 0 10px 25px rgba(0,0,0,0.15);
          width: 100%;
          max-width: 320px;
          padding: 16px;
        }

        .sub-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }

        .sub-modal-header h3 {
          font-family: var(--font-title);
          font-size: 14px;
          font-weight: 700;
          color: var(--primary-dark);
          margin: 0;
        }

        .sub-modal-close {
          background: transparent;
          border: none;
          color: var(--text-medium);
          cursor: pointer;
        }

        .sub-modal-subtitle {
          font-size: 11px;
          color: var(--text-medium);
          line-height: 1.4;
          margin-bottom: 14px;
        }

        .sub-comparison-box {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #f8f9fa;
          padding: 12px 8px;
          border-radius: var(--radius-sm);
          border: 1px solid var(--border-medium);
          margin-bottom: 12px;
        }

        .sub-col {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        .sub-col img {
          width: 52px;
          height: 52px;
          object-fit: contain;
          margin-bottom: 6px;
        }

        .sub-col strong {
          font-size: 10px;
          font-weight: 700;
          color: var(--text-dark);
          line-height: 1.2;
          height: 24px;
          overflow: hidden;
        }

        .sub-col-label {
          font-size: 8px;
          font-weight: 700;
          color: #dc2626;
          background: #fecaca;
          padding: 1px 4px;
          border-radius: 2px;
          margin-bottom: 4px;
        }

        .sub-col-label.match-pill {
          color: #15803d;
          background: #dcfce7;
        }

        .sub-price {
          font-size: 11px;
          font-weight: 700;
          color: var(--text-medium);
          margin-top: 2px;
        }

        .sub-price.saved {
          color: #10b981;
          font-size: 12px;
        }

        .sub-rating {
          font-size: 9px;
          color: var(--text-medium);
          margin-top: 2px;
        }

        .sub-divider-vs {
          font-family: var(--font-title);
          font-size: 12px;
          font-weight: 800;
          color: var(--text-medium);
          padding: 0 4px;
        }

        .sub-savings-summary {
          font-size: 11px;
          font-weight: 600;
          color: var(--text-dark);
          text-align: center;
          margin-bottom: 14px;
        }

        .sub-swap-action-btn {
          width: 100%;
          background: var(--accent-dark);
          color: #fff;
          font-family: var(--font-title);
          font-weight: 700;
          font-size: 12px;
          border: none;
          height: 40px;
          border-radius: var(--radius-sm);
          cursor: pointer;
          transition: background 0.2s;
        }

        .sub-swap-action-btn:hover {
          background: #15452d;
        }

        /* Success Swap Toast */
        .swap-toast-banner {
          position: fixed;
          bottom: 92px;
          left: 16px;
          right: 16px;
          background: #064e3b;
          color: #fff;
          border-radius: var(--radius-sm);
          padding: 10px 14px;
          display: flex;
          align-items: center;
          gap: 10px;
          z-index: 10000;
          font-size: 11px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }

        .swap-toast-banner svg {
          color: #10b981;
          flex-shrink: 0;
        }
      `}</style>
    </div>
  );
};
