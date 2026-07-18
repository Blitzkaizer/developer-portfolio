import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ChevronLeft, Clock, ShieldCheck, MapPin, AlertCircle, ShoppingBag, Plus, Minus, TrendingDown, TrendingUp } from 'lucide-react';
import { TransformationSlider } from './TransformationSlider';

export const ProductDetailScreen: React.FC = () => {
  const {
    products,
    cart,
    selectedProductId,
    setScreen,
    setSelectedProductId,
    addToCart,
    removeFromCart,
    verifyPincode,
    pincodeChecked,
    pincodeError,
    deliveryMinutes,
    switchTheme,
    setSelectedCategory
  } = useApp();

  const [pinInput, setPinInput] = useState('');
  const [pinSuccessMsg, setPinSuccessMsg] = useState('');

  // Find active product
  const product = products.find(p => p.id === selectedProductId);

  if (!product) {
    return (
      <div className="pdp-container">
        <p>Product not found.</p>
        <button onClick={() => setScreen('home')}>Back to Shop</button>
      </div>
    );
  }

  // Get current cart quantity
  const cartItem = cart.find(item => item.product.id === product.id);
  const quantity = cartItem ? cartItem.quantity : 0;

  // Filter relevant items (same category or frequently bought)
  const relevantProducts = products.filter(
    p => p.category === product.category && p.id !== product.id
  );

  // If not enough from same category, pull top-rated ones
  const recommendationShelf = relevantProducts.length >= 3 
    ? relevantProducts 
    : [...relevantProducts, ...products.filter(p => p.category !== product.category && p.rating >= 4.8)].slice(0, 5);

  const handlePincodeCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinInput.trim()) return;
    const isValid = verifyPincode(pinInput);
    if (isValid) {
      setPinSuccessMsg(`Express delivery available! Sourced fresh from Mylapore hub.`);
    } else {
      setPinSuccessMsg('');
    }
  };

  const handleBack = () => {
    setSelectedCategory(product.category);
    setSelectedProductId(null);
    setScreen('home');
  };

  const handleRecommendClick = (id: string) => {
    setSelectedProductId(id);
    // Stay on PDP but update active product
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="pdp-container animate-fade-in no-scrollbar">
      {/* Header Sticky */}
      <div className="pdp-header glass">
        <button className="pdp-back-btn" onClick={handleBack}>
          <ChevronLeft size={20} />
        </button>
        <span className="pdp-header-title">{product.category}</span>
        <button className="pdp-cart-btn" onClick={() => setScreen('cart')}>
          <ShoppingBag size={20} />
          {cart.length > 0 && <span className="pdp-cart-badge">{cart.reduce((s, i) => s + i.quantity, 0)}</span>}
        </button>
      </div>

      {/* Main PDP Scroll Area */}
      <div className="pdp-scroll-content no-scrollbar">
        {/* Product Image Frame */}
        <div className="pdp-img-frame animate-scale-in">
          <img src={product.image} alt={product.name} />
          <div className="pdp-tag-badge">Premium Grade</div>
        </div>

        {/* Product Metadata */}
        <div className="pdp-meta-section animate-slide-up">
          <span className="pdp-weight-badge">{product.weight}</span>
          <h1 className="pdp-name">{product.name}</h1>
          
          <div className="pdp-reviews-row">
            <span className="rating-star">⭐ {product.rating}</span>
            <span className="reviews-count">({product.reviewsCount} reviews from Chennai neighbors)</span>
          </div>

          <div className="pdp-price-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div className="pdp-prices">
                <span className="pdp-price">₹{product.price}</span>
                <span className="pdp-original-price">₹{product.originalPrice}</span>
              </div>
              <span className="pdp-discount-badge">
                {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
              </span>
            </div>

            {/* PDP Inline Stepper */}
            {quantity > 0 ? (
              <div className="stepper-container pdp-inline-stepper animate-scale-in" style={{ width: '120px', height: '38px', background: 'var(--primary-color)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
                <button className="stepper-btn" style={{ flex: 1, height: '100%', border: 'none', background: 'transparent', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }} onClick={() => removeFromCart(product.id)}>
                  <Minus size={14} />
                </button>
                <span className="stepper-value" style={{ width: '36px', textAlign: 'center', color: 'white', fontWeight: 700, fontSize: '14px', fontFamily: 'var(--font-title)' }}>{quantity}</span>
                <button className="stepper-btn" style={{ flex: 1, height: '100%', border: 'none', background: 'transparent', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }} onClick={() => addToCart(product.id)}>
                  <Plus size={14} />
                </button>
              </div>
            ) : (
              <button 
                className="btn-primary" 
                onClick={() => addToCart(product.id)}
                style={{ 
                  padding: '8px 16px', 
                  borderRadius: 'var(--radius-sm)', 
                  fontSize: '11px', 
                  fontFamily: 'var(--font-title)', 
                  fontWeight: 700, 
                  height: '38px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <Plus size={12} /> ADD
              </button>
            )}
          </div>

          {/* Koyambedu Wholesale Market Rate Trend Indicator */}
          {product.priceTrend && product.priceTrend.direction !== 'stable' && (
            <div className={`pdp-market-trend-card animate-scale-in ${product.priceTrend.direction}`}>
              {product.priceTrend.direction === 'down' ? (
                <>
                  <TrendingDown size={16} />
                  <span><strong>Rate Drop:</strong> Sourced {product.priceTrend.percentage}% cheaper today from Koyambedu market!</span>
                </>
              ) : (
                <>
                  <TrendingUp size={16} />
                  <span><strong>Rate Alert:</strong> Price rose {product.priceTrend.percentage}% today based on fresh auction yields.</span>
                </>
              )}
            </div>
          )}

          <p className="pdp-description">{product.description}</p>
        </div>

        {/* Pincode & Express Delivery Checker */}
        <div className="pdp-delivery-card glass animate-slide-up">
          <div className="del-card-header">
            <MapPin size={18} className="del-pin-icon" />
            <div>
              <h3>Pincode & Freshness Checker</h3>
              <p>Check if we deliver hot & fresh to your doorstep</p>
            </div>
          </div>

          <form onSubmit={handlePincodeCheck} className="del-checker-form">
            <input
              type="tel"
              placeholder="Enter 6-digit Pincode (e.g. 600004)"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="pincode-input"
            />
            <button type="submit" className="pincode-check-btn">
              Check
            </button>
          </form>

          {pincodeChecked && (
            <div className={`pincode-result-message animate-scale-in ${pincodeError ? 'error' : 'success'}`}>
              {pincodeError ? (
                <>
                  <AlertCircle size={14} />
                  <span>{pincodeError}</span>
                </>
              ) : (
                <>
                  <ShieldCheck size={14} />
                  <div>
                    <strong>Delivering in {deliveryMinutes} minutes!</strong>
                    <span>{pinSuccessMsg}</span>
                  </div>
                </>
              )}
            </div>
          )}

          <div className="freshness-indicator">
            <div className="freshness-indicator-row">
              <Clock size={14} className="fresh-clock" />
              <span>Chennai Market Dispatch: Picked and packed from cool rooms under 15 mins.</span>
            </div>
            {(product.category === 'Atta, Rice & Dal' || product.category === 'Masala, Oil & More') && (
              <div className="freshness-indicator-row highlight">
                <ShieldCheck size={14} className="fresh-shield" />
                <span>Koyambedu wholesale rate index active: Prices refresh daily at 6:00 AM.</span>
              </div>
            )}
          </div>
        </div>

        {/* Fitness Transformation Slider (Fit Journey Products Only) */}
        {(product.tags?.includes('fit_journey') || product.id === 'healthy-chia' || product.id === 'healthy-honey') && (
          <div style={{ padding: '0 16px' }} className="animate-slide-up">
            <TransformationSlider 
              title="Thangam Fit Swap Transformation"
              subtitle={`Swap processed foods for organic alternatives!`}
              description={`See the transformation! Swapping processed snacks and sugars for healthy foods like ${product.name} supercharges your energy and promotes healthy, natural weight loss! Click to browse all healthy foods.`}
              onClick={() => {
                switchTheme('fit_journey');
                setScreen('home');
                setSelectedProductId(null);
                setTimeout(() => {
                  const shelf = document.querySelector('.theme-products-shelf');
                  if (shelf) {
                    shelf.scrollIntoView({ behavior: 'smooth' });
                  }
                }, 100);
              }}
            />
          </div>
        )}

        {/* Frequently Bought Together / Carousel */}
        <div className="pdp-related-section animate-slide-up">
          <div className="section-header">
            <h3 className="section-title">Frequently Bought Together</h3>
            <span className="section-subtitle">Customers also loved</span>
          </div>

          <div className="related-carousel no-scrollbar">
            {recommendationShelf.map((item) => {
              const inCartQty = cart.find(c => c.product.id === item.id)?.quantity || 0;
              return (
                <div key={item.id} className="related-prod-card">
                  <img 
                    src={item.image} 
                    alt={item.name} 
                    onClick={() => handleRecommendClick(item.id)}
                    className="related-prod-img"
                  />
                  <div className="related-prod-meta">
                    <h4 className="related-prod-name" onClick={() => handleRecommendClick(item.id)}>
                      {item.name}
                    </h4>
                    <span className="related-prod-weight">{item.weight}</span>
                    <div className="related-prod-footer">
                      <span className="related-prod-price">₹{item.price}</span>
                      {inCartQty > 0 ? (
                        <button 
                          className="related-add-btn added"
                          onClick={() => addToCart(item.id)}
                        >
                          +{inCartQty}
                        </button>
                      ) : (
                        <button 
                          className="related-add-btn"
                          onClick={() => addToCart(item.id)}
                        >
                          ADD
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Floating Bottom Add-To-Cart Action Ticker */}
      <div className="pdp-bottom-cta-bar glass animate-slide-up">
        <button 
          className="pdp-view-cart-btn"
          onClick={() => setScreen('cart')}
        >
          <div className="view-cart-content">
            <ShoppingBag size={18} style={{ strokeWidth: 2.5 }} />
            <div className="view-cart-text">
              <span className="view-cart-title">View Cart</span>
              <span className="view-cart-subtitle">
                {cart.length > 0 
                  ? `${cart.reduce((s, i) => s + i.quantity, 0)} items • ₹${cart.reduce((s, i) => s + i.product.price * i.quantity, 0)}` 
                  : 'Empty'
                }
              </span>
            </div>
          </div>
        </button>

        {quantity > 0 ? (
          <div className="stepper-container pdp-stepper animate-scale-in">
            <button className="stepper-btn pdp-stepper-btn" onClick={() => removeFromCart(product.id)}>
              <Minus size={16} />
            </button>
            <span className="stepper-value pdp-stepper-value">{quantity}</span>
            <button className="stepper-btn pdp-stepper-btn" onClick={() => addToCart(product.id)}>
              <Plus size={16} />
            </button>
          </div>
        ) : (
          <button className="btn-primary pdp-cta-btn pulse-green" onClick={() => addToCart(product.id)}>
            Add to Basket
          </button>
        )}
      </div>

      <style>{`
        .pdp-container {
          flex: 1;
          display: flex;
          flex-direction: column;
          background: #fbfbfa;
          height: 100%;
          position: relative;
        }

        .pdp-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 16px;
          border-bottom: 1px solid var(--border-light);
          z-index: 100;
          background: var(--bg-glass);
        }

        .pdp-back-btn {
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
          z-index: 9999;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .pdp-back-btn:hover {
          background: #f4f4f5;
          transform: scale(1.08);
          border-color: var(--primary-color);
        }

        .pdp-back-btn:active {
          transform: scale(0.92);
        }

        .pdp-cart-btn {
          background: transparent;
          border: none;
          color: var(--text-dark);
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          position: relative;
        }

        .pdp-cart-btn:active {
          background: #f0f3f1;
        }

        .pdp-header-title {
          font-family: var(--font-title);
          font-size: 11px;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.5px;
          max-width: 140px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .pdp-cart-badge {
          position: absolute;
          top: 0;
          right: 0;
          background: var(--primary-color);
          color: white;
          font-size: 9px;
          font-weight: 800;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1.5px solid white;
        }

        .pdp-scroll-content {
          flex: 1;
          overflow-y: auto;
          padding: 16px 16px 20px 16px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .pdp-img-frame {
          position: relative;
          width: 100%;
          height: 280px;
          border-radius: var(--radius-lg);
          overflow: hidden;
          background: #f4f6f4;
          border: 1px solid var(--border-light);
        }

        .pdp-img-frame img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .pdp-tag-badge {
          position: absolute;
          top: 12px;
          right: 12px;
          background: rgba(255, 255, 255, 0.9);
          backdrop-filter: blur(4px);
          border: 1px solid var(--accent-color);
          color: var(--accent-dark);
          font-family: var(--font-title);
          font-size: 9px;
          font-weight: 700;
          padding: 4px 8px;
          border-radius: 6px;
          letter-spacing: 0.5px;
          text-transform: uppercase;
        }

        .pdp-meta-section {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .pdp-weight-badge {
          background: rgba(13, 92, 58, 0.06);
          color: var(--primary-color);
          font-size: 11px;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 100px;
          align-self: flex-start;
        }

        .pdp-name {
          font-family: var(--font-title);
          font-size: 20px;
          font-weight: 800;
          color: var(--text-dark);
          line-height: 1.3;
        }

        .pdp-reviews-row {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 11px;
        }

        .rating-star {
          font-weight: 700;
          color: var(--text-dark);
        }

        .reviews-count {
          color: var(--text-muted);
        }

        .pdp-price-row {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-top: 4px;
        }

        .pdp-prices {
          display: flex;
          align-items: baseline;
          gap: 8px;
        }

        .pdp-price {
          font-family: var(--font-title);
          font-size: 24px;
          font-weight: 800;
          color: var(--text-dark);
        }

        .pdp-original-price {
          font-size: 16px;
          text-decoration: line-through;
          color: var(--text-light);
        }

        .pdp-discount-badge {
          background: #e6f7e8;
          color: #2e7d32;
          font-size: 11px;
          font-weight: 700;
          padding: 4px 8px;
          border-radius: var(--radius-sm);
        }

        /* PDP Rate Trend Banner Styles */
        .pdp-market-trend-card {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 14px;
          border-radius: var(--radius-md);
          font-size: 11px;
          line-height: 1.4;
          margin-top: 4px;
        }

        .pdp-market-trend-card.down {
          background: #e6f7e8;
          color: #1b5e20;
          border: 1.5px solid #a3cfb5;
        }

        .pdp-market-trend-card.up {
          background: #fce8e6;
          color: #c5221f;
          border: 1.5px solid #f5c2c1;
        }

        .pdp-description {
          font-size: 13px;
          color: var(--text-muted);
          line-height: 1.5;
          margin-top: 6px;
        }

        .pdp-delivery-card {
          border-radius: var(--radius-lg);
          padding: 16px;
          border: 1.5px solid var(--border-medium);
          background: #ffffff;
        }

        .del-card-header {
          display: flex;
          gap: 10px;
          align-items: flex-start;
        }

        .del-pin-icon {
          color: var(--primary-color);
          margin-top: 2px;
        }

        .del-card-header h3 {
          font-family: var(--font-title);
          font-size: 13px;
          font-weight: 700;
          color: var(--text-dark);
        }

        .del-card-header p {
          font-size: 10px;
          color: var(--text-muted);
          margin-top: 1px;
        }

        .del-checker-form {
          display: flex;
          gap: 8px;
          margin-top: 12px;
        }

        .pincode-input {
          flex: 1;
          padding: 10px 14px;
          border-radius: var(--radius-md);
          border: 1.5px solid var(--border-medium);
          outline: none;
          font-size: 12px;
          font-family: var(--font-body);
        }

        .pincode-input:focus {
          border-color: var(--primary-color);
        }

        .pincode-check-btn {
          background: var(--text-dark);
          color: white;
          border: none;
          font-family: var(--font-title);
          font-weight: 600;
          padding: 0 16px;
          border-radius: var(--radius-md);
          cursor: pointer;
          font-size: 12px;
        }

        .pincode-result-message {
          margin-top: 12px;
          padding: 10px 12px;
          border-radius: var(--radius-sm);
          display: flex;
          gap: 8px;
          align-items: flex-start;
          font-size: 11px;
        }

        .pincode-result-message.success {
          background: #e6f4ea;
          color: #137333;
          border: 1.5px solid #a3cfb5;
        }

        .pincode-result-message.success strong {
          display: block;
          font-weight: 700;
        }

        .pincode-result-message.success span {
          display: block;
          opacity: 0.9;
          margin-top: 2px;
        }

        .pincode-result-message.error {
          background: #fce8e6;
          color: #c5221f;
          border: 1.5px solid #f5c2c1;
        }

        .freshness-indicator {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-top: 12px;
          padding-top: 12px;
          border-top: 1px dashed var(--border-medium);
          font-size: 10px;
          color: var(--text-muted);
          line-height: 1.4;
        }

        .freshness-indicator-row {
          display: flex;
          gap: 8px;
          align-items: flex-start;
        }

        .freshness-indicator-row.highlight {
          color: var(--primary-color);
          font-weight: 600;
          margin-top: 4px;
        }

        .fresh-clock, .fresh-shield {
          flex-shrink: 0;
          margin-top: 1px;
        }

        .fresh-shield {
          color: var(--primary-color);
        }

        .pdp-related-section {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .related-carousel {
          display: flex;
          gap: 12px;
          overflow-x: auto;
          padding: 4px 0 12px 0;
        }

        .related-prod-card {
          flex-shrink: 0;
          width: 140px;
          background: white;
          border-radius: var(--radius-md);
          border: 1px solid var(--border-medium);
          overflow: hidden;
          box-shadow: var(--shadow-sm);
        }

        .related-prod-img {
          width: 100%;
          height: 90px;
          object-fit: cover;
          cursor: pointer;
        }

        .related-prod-meta {
          padding: 8px;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .related-prod-name {
          font-size: 11px;
          font-weight: 600;
          color: var(--text-dark);
          line-height: 1.2;
          height: 26px;
          overflow: hidden;
          cursor: pointer;
        }

        .related-prod-weight {
          font-size: 9px;
          color: var(--text-muted);
        }

        .related-prod-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 4px;
        }

        .related-prod-price {
          font-size: 11px;
          font-weight: 700;
          color: var(--text-dark);
        }

        .related-add-btn {
          border: 1.5px solid var(--primary-color);
          background: transparent;
          color: var(--primary-color);
          font-size: 10px;
          font-weight: 700;
          padding: 2px 8px;
          border-radius: var(--radius-xs);
          cursor: pointer;
        }

        .related-add-btn.added {
          background: var(--primary-color);
          color: white;
        }

        /* Bottom Sticky CTA bar styles */
        .pdp-bottom-cta-bar {
          height: 84px;
          padding-bottom: 12px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-left: 16px;
          padding-right: 16px;
          border-top: 1px solid var(--border-light);
          z-index: 1000;
          pointer-events: auto;
          background: var(--bg-glass);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          flex-shrink: 0;
        }

        .pdp-view-cart-btn {
          background: rgba(13, 92, 58, 0.08);
          border: 1px solid rgba(13, 92, 58, 0.15);
          border-radius: var(--radius-md);
          padding: 8px 14px;
          cursor: pointer;
          display: flex;
          align-items: center;
          transition: all var(--transition-fast);
          max-width: 170px;
        }

        .pdp-view-cart-btn:active {
          transform: scale(0.96);
          background: rgba(13, 92, 58, 0.15);
        }

        .view-cart-content {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--primary-color);
          text-align: left;
        }

        .view-cart-text {
          display: flex;
          flex-direction: column;
        }

        .view-cart-title {
          font-family: var(--font-title);
          font-size: 10px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          line-height: 1.1;
        }

        .view-cart-subtitle {
          font-size: 11px;
          font-weight: 700;
          color: var(--text-dark);
          margin-top: 2px;
          line-height: 1.1;
          white-space: nowrap;
        }

        .pdp-cta-btn {
          flex: 1;
          max-width: 200px;
          height: 46px;
        }

        /* Highly Optimized PDP Stepper styles */
        .pdp-stepper {
          width: 140px;
          height: 44px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: var(--primary-color);
          border-radius: var(--radius-md);
          overflow: hidden;
          box-shadow: 0 4px 10px rgba(13, 92, 58, 0.15);
        }

        .pdp-stepper-btn {
          flex: 1;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: white;
          border: none;
          background: transparent;
          transition: background var(--transition-fast);
        }

        .pdp-stepper-btn:active {
          background: rgba(255, 255, 255, 0.15);
        }

        .pdp-stepper-value {
          width: 44px;
          text-align: center;
          font-weight: 750;
          color: white;
          font-family: var(--font-title);
          font-size: 16px;
        }

        .pulse-green {
          animation: pulse-green 3s infinite;
        }
      `}</style>
    </div>
  );
};
