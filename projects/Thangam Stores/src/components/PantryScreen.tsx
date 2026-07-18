import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  ChevronLeft, 
  ChefHat, 
  RefreshCw, 
  Plus, 
  Check, 
  ShoppingBag, 
  Sparkles, 
  Layers, 
  AlertTriangle,
  TrendingDown
} from 'lucide-react';

interface ThangamIngredientMatch {
  productId: string;
  quantity: number;
  reason: string;
}

interface ThangamRecipeResponse {
  dishName: string;
  matchedIngredients: ThangamIngredientMatch[];
}

export const PantryScreen: React.FC = () => {
  const {
    products,
    cart,
    setScreen,
    addToCart,
    pantryItems,
    refillPantryItem,
    refillAllLow,
    thangamApiKey
  } = useApp();

  // AI Recipe Parser States
  const [recipeInput, setRecipeInput] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [parsedResult, setParsedResult] = useState<ThangamRecipeResponse | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [scanLines, setScanLines] = useState<string[]>([]);
  
  // Visual Confirmation Toast State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToastMessage(null);
    setTimeout(() => {
      setToastMessage(message);
    }, 50);
  };

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => {
        setToastMessage(null);
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  // Parallax Tilt states for 3D Pantry
  const [tiltStyles, setTiltStyles] = useState<{ [key: string]: React.CSSProperties }>({});

  // Simulated Scanning Log lines for the AI scanning interface
  const scanningLogs = [
    "Initializing neural parser...",
    "Analyzing culinary parameters...",
    "Matching ingredients with Thangam Stores catalog...",
    "Cross-referencing home pantry levels...",
    "Filtering items already in cart...",
    "Finalizing optimized grocery checklist..."
  ];

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (isParsing) {
      setScanLines([]);
      let currentIdx = 0;
      
      interval = setInterval(() => {
        if (currentIdx < scanningLogs.length) {
          setScanLines(logs => [...logs, scanningLogs[currentIdx]]);
          currentIdx++;
        } else {
          if (interval) clearInterval(interval);
        }
      }, 400); // Accelerated from 700ms to 400ms (2.4s total animation time)
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isParsing]);

  // Live Thangam API Recipe Parser Call
  const handleParseRecipe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipeInput.trim()) return;

    setIsParsing(true);
    setParseError(null);
    setParsedResult(null);

    const parseStart = Date.now();

    // Get API key from context or environment variable
    const apiKey = thangamApiKey || import.meta.env.VITE_THANGAM_API_KEY;

    if (!apiKey) {
      setTimeout(() => {
        setIsParsing(false);
        setParseError("API Key missing: Please add VITE_THANGAM_API_KEY in the .env file.");
      }, 2000);
      return;
    }

    // Compile product catalog mapping to feed to Thangam AI
    const catalogString = products.map(p => `ID: "${p.id}", Name: "${p.name}", Category: "${p.category}", Price: ₹${p.price}`).join("\n");

    const prompt = `
You are the Thangam Stores AI Smart Chef. A customer has requested ingredients for this recipe or dish:
"${recipeInput}"

Your job is to identify the required ingredients and map them directly to the closest corresponding product IDs in our store catalog. 

AVAILABLE PRODUCTS CATALOG:
${catalogString}

INSTRUCTIONS:
1. Map recipe ingredients to ONLY the available products listed above. If an ingredient cannot be found, skip it or match the closest alternative (e.g. mapping "sweet chocolate" to "sweet-dairymilk-10").
2. Respond with ONLY a raw JSON object matching this exact schema:
{
  "dishName": "Name of the analyzed dish",
  "matchedIngredients": [
    {
      "productId": "id of the matched product in catalog",
      "quantity": 1,
      "reason": "1-sentence explanation of how it matches the recipe"
    }
  ]
}
3. Do not wrap the JSON in markdown code blocks like \`\`\`json. Return only the raw JSON string.
`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    try {
      // Changed to gemini-3.5-flash to match the Ask AI chatbot model
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" }
          }),
          signal: controller.signal
        }
      );
      clearTimeout(timeoutId);

      if (!response.ok) {
        let serverError = `Thangam API returned status ${response.status}`;
        try {
          const errData = await response.json();
          if (errData?.error?.message) {
            serverError = errData.error.message;
          }
        } catch (e) {
          // ignore
        }
        throw new Error(serverError);
      }

      const data = await response.json();
      const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;
      
      if (!textResponse) {
        throw new Error("Invalid response format received from Thangam.");
      }

      const parsedJson: ThangamRecipeResponse = JSON.parse(textResponse.trim());
      
      // Calculate remaining animation time to avoid double wait
      const elapsed = Date.now() - parseStart;
      const delay = Math.max(0, 2400 - elapsed);

      setTimeout(() => {
        setParsedResult(parsedJson);
        setIsParsing(false);
      }, delay);

    } catch (err: any) {
      clearTimeout(timeoutId);
      console.error("Thangam API Error:", err);
      
      // Calculate remaining animation time to avoid double wait
      const elapsed = Date.now() - parseStart;
      const delay = Math.max(0, 2400 - elapsed);

      setTimeout(() => {
        setIsParsing(false);
        setParseError(`Thangam API offline (using local fallback extraction).`);
        // Fallback mock result if connection fails
        showOfflineFallback(recipeInput);
      }, delay);
    }
  };

  const showOfflineFallback = (input: string) => {
    const dish = input.toLowerCase();
    let mockResult: ThangamRecipeResponse = {
      dishName: input,
      matchedIngredients: [
        { productId: "sweet-dairymilk-10", quantity: 1, reason: "Default chocolate treat for dessert." },
        { productId: "bisc-bourbon-10", quantity: 1, reason: "Bourbon biscuits for tea." }
      ]
    };

    if (dish.includes("dosa") || dish.includes("idli") || dish.includes("batter") || dish.includes("south indian")) {
      mockResult = {
        dishName: "Authentic South Indian Breakfast (Idli/Dosa)",
        matchedIngredients: [
          { productId: "batter-1", quantity: 1, reason: "iD Fresh Idly Dosa Batter (1kg) to make crispy, soft dosas or fluffy idlis." },
          { productId: "ghee-amul", quantity: 1, reason: "Amul Pure Cow Ghee (500ml) to roast your dosas to golden perfection." },
          { productId: "butter-amul", quantity: 1, reason: "Amul Pasteurised Butter (100g) for delicious butter dosa toppings." }
        ]
      };
    } else if (dish.includes("paneer") || dish.includes("butter")) {
      mockResult = {
        dishName: "Paneer Specialty Dish",
        matchedIngredients: [
          { productId: "paneer-1", quantity: 1, reason: "Premium Fresh Paneer block (200g) as the core ingredient." },
          { productId: "butter-amul", quantity: 1, reason: "Amul Pasteurised Butter (100g) for rich flavoring." }
        ]
      };
    } else if (dish.includes("pizza") || dish.includes("garlic") || dish.includes("italian") || dish.includes("cheese")) {
      mockResult = {
        dishName: "Homemade Paneer Pizza & Garlic Bread",
        matchedIngredients: [
          { productId: "bread-2", quantity: 1, reason: "English Oven Gourmet Garlic Bread for base or side." },
          { productId: "paneer-2", quantity: 1, reason: "Amul Fresh Paneer Block (200g) to grate as cheese topping." },
          { productId: "butter-amul", quantity: 1, reason: "Amul Pasteurised Butter for cooking and crust glossing." },
          { productId: "drink-coke", quantity: 1, reason: "Coke (250ml) to pair with your hot pizza." }
        ]
      };
    } else if (dish.includes("tea") || dish.includes("coffee") || dish.includes("biscuit")) {
      mockResult = {
        dishName: "Teatime Snacks",
        matchedIngredients: [
          { productId: "beverage-nescafe", quantity: 1, reason: "Nescafe Classic Coffee Jar." },
          { productId: "bisc-bourbon-10", quantity: 1, reason: "Britannia Bourbon Chocolate biscuits." }
        ]
      };
    } else if (dish.includes("oats") || dish.includes("breakfast")) {
      mockResult = {
        dishName: "Healthy Breakfast Bowl",
        matchedIngredients: [
          { productId: "bfast-oats", quantity: 1, reason: "Saffola Masala Oats Classic Masala." },
          { productId: "egg-1", quantity: 1, reason: "Henko free-range Organic Brown Eggs." }
        ]
      };
    }

    setParsedResult(mockResult);
  };

  const handleAddIngredientsToCart = (matches: ThangamIngredientMatch[]) => {
    matches.forEach(m => {
      // Check if item is already fully stocked or in cart
      const inCart = cart.some(item => item.product.id === m.productId);
      const pantryItem = pantryItems.find(item => item.productId === m.productId);
      const isStocked = pantryItem && pantryItem.level > 30;

      if (!inCart && !isStocked) {
        addToCart(m.productId);
      }
    });
    
    // Smooth redirect to checkout
    setScreen('cart');
  };

  // 3D Parallax effect on hover
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>, itemId: string) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const rotateX = ((y / rect.height) - 0.5) * -16; // tilt range -8 to +8 degrees
    const rotateY = ((x / rect.width) - 0.5) * 16;

    setTiltStyles(prev => ({
      ...prev,
      [itemId]: {
        transform: `perspective(300px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.05, 1.05, 1.05)`,
        transition: 'all 0.05s ease-out'
      }
    }));
  };

  const handleMouseLeave = (itemId: string) => {
    setTiltStyles(prev => ({
      ...prev,
      [itemId]: {
        transform: `perspective(300px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`,
        transition: 'all 0.35s ease'
      }
    }));
  };

  const handlePantryItemDrag = (productId: string) => {
    addToCart(productId);
    
    // Find product name for toast
    const product = products.find(p => p.id === productId);
    const productName = product ? product.name : "Item";
    showToast(`🛒 Added ${productName} to Cart!`);

    // Trigger success feedback
    const element = document.getElementById(`package-${productId}`);
    if (element) {
      element.classList.add('slide-to-cart');
      setTimeout(() => {
        element.classList.remove('slide-to-cart');
      }, 800);
    }
  };

  const handleRefillItemClick = (productId: string, name: string) => {
    refillPantryItem(productId);
    showToast(`🔄 Refilled & Added ${name} to Cart!`);
  };

  const handleRefillAllClick = () => {
    refillAllLow();
    const lowCount = pantryItems.filter(item => item.level <= 30).length;
    if (lowCount > 0) {
      showToast(`🔄 Refilled ${lowCount} low items & added to Cart!`);
    } else {
      showToast(`✨ All pantry items are already fully stocked!`);
    }
  };

  return (
    <div className="pantry-screen-container">
      {/* Self-contained premium styles */}
      <style dangerouslySetInnerHTML={{ __html: `
        .pantry-screen-container {
          background: #fbfbfd;
          color: var(--text-dark);
          font-family: var(--font-body);
          padding: 16px;
          min-height: calc(100vh - 80px);
          padding-bottom: 96px;
          overflow-y: auto;
        }

        .pantry-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
          position: sticky;
          top: 0;
          background: rgba(251, 251, 253, 0.95);
          backdrop-filter: blur(10px);
          z-index: 10;
          padding: 4px 0;
        }

        .pantry-header h2 {
          font-family: var(--font-title);
          font-size: 18px;
          font-weight: 700;
          color: var(--primary-dark);
          margin: 0;
        }

        .pantry-header span {
          font-size: 11px;
          color: var(--text-medium);
          display: block;
        }

        .back-btn {
          background: #fff;
          border: 1px solid var(--border-medium);
          border-radius: 50%;
          width: 34px;
          height: 34px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--primary-dark);
          box-shadow: 0 2px 4px rgba(0,0,0,0.02);
          cursor: pointer;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .back-btn:hover {
          background: #f4f4f5;
          transform: scale(1.08);
          border-color: var(--primary-color);
        }

        .back-btn:active {
          transform: scale(0.92);
        }

        .section-card {
          background: #fff;
          border-radius: var(--radius-md);
          border: 1px solid var(--border-medium);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.03);
          padding: 16px;
          margin-bottom: 20px;
          position: relative;
          overflow: hidden;
          transition: min-height 0.3s ease;
        }

        .section-card.scanning-active {
          min-height: 250px;
        }

        .section-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-family: var(--font-title);
          font-size: 14px;
          font-weight: 700;
          color: var(--primary-dark);
          margin-bottom: 12px;
        }

        .section-title svg {
          color: var(--accent-dark);
        }

        /* 1. Recipe AI Chef Styles */
        .recipe-input-wrapper {
          display: flex;
          gap: 8px;
          margin-top: 8px;
        }

        .recipe-input {
          flex: 1;
          background: #f5f5f7;
          border: 1px solid transparent;
          border-radius: var(--radius-sm);
          padding: 10px 14px;
          font-size: 12px;
          outline: none;
          transition: all 0.25s ease;
        }

        .recipe-input:focus {
          border-color: var(--accent-dark);
          background: #fff;
          box-shadow: 0 0 0 3px rgba(30, 96, 64, 0.08);
        }

        .parse-btn {
          background: var(--accent-dark);
          color: #fff;
          border: none;
          border-radius: var(--radius-sm);
          width: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          cursor: pointer;
        }

        /* Scanning overlay styles */
        .scanning-overlay {
          background: rgba(10, 10, 15, 0.96);
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 100;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 24px;
          color: #10b981;
          font-family: monospace;
          font-size: 11px;
        }

        .scanning-brain {
          position: relative;
          margin-bottom: 20px;
          animation: pulse 1.5s infinite alternate;
        }

        .scanning-line {
          position: absolute;
          width: 80px;
          height: 2px;
          background: #10b981;
          box-shadow: 0 0 8px #10b981;
          top: 0;
          animation: scan 2s infinite linear;
        }

        .scanning-terminal {
          width: 100%;
          background: rgba(0,0,0,0.5);
          border: 1px solid #10b981;
          border-radius: 4px;
          padding: 10px;
          height: 100px;
          overflow-y: auto;
          text-align: left;
          flex-shrink: 0;
        }

        .scanning-terminal::-webkit-scrollbar {
          width: 6px;
        }

        .scanning-terminal::-webkit-scrollbar-track {
          background: rgba(0, 0, 0, 0.3);
          border-radius: 4px;
        }

        .scanning-terminal::-webkit-scrollbar-thumb {
          background: #10b981;
          border-radius: 4px;
        }

        .scanning-terminal::-webkit-scrollbar-thumb:hover {
          background: #34d399;
        }

        .terminal-row {
          margin-bottom: 4px;
          display: flex;
          gap: 6px;
        }

        .terminal-cursor {
          display: inline-block;
          width: 6px;
          height: 12px;
          background: #10b981;
          animation: blink 0.8s infinite;
        }

        /* Recipe Result checklist styles */
        .recipe-result-title {
          font-size: 13px;
          font-weight: 700;
          color: var(--primary-dark);
          margin-bottom: 10px;
        }

        .ingredient-checklist {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 14px;
        }

        .ingredient-item {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          background: #f8f9fa;
          padding: 8px 12px;
          border-radius: var(--radius-sm);
          border-left: 3px solid var(--accent-light);
        }

        .ingredient-item.owned {
          border-left-color: #10b981;
          background: #f0fdf4;
          opacity: 0.85;
        }

        .ingredient-details {
          flex: 1;
        }

        .ingredient-name {
          font-size: 12px;
          font-weight: 600;
          color: var(--text-dark);
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .ingredient-badge {
          font-size: 9px;
          padding: 1px 5px;
          border-radius: 10px;
          font-weight: 700;
        }

        .ingredient-badge.owned-pantry {
          background: #dcfce7;
          color: #15803d;
        }

        .ingredient-badge.in-cart {
          background: #e0f2fe;
          color: #0369a1;
        }

        .ingredient-reason {
          font-size: 10px;
          color: var(--text-medium);
          margin-top: 2px;
        }

        .add-recipe-btn {
          width: 100%;
          background: var(--primary-dark);
          color: #fff;
          font-family: var(--font-title);
          font-weight: 700;
          font-size: 13px;
          border: none;
          border-radius: var(--radius-sm);
          padding: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          cursor: pointer;
          transition: background 0.2s ease;
        }

        .add-recipe-btn:hover {
          background: #0d1e15;
        }

        /* 2. Smart Refill Status Styles */
        .refill-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 14px;
        }

        .refill-header-text {
          font-size: 11px;
          color: var(--text-medium);
        }

        .refill-all-btn {
          font-family: var(--font-title);
          font-weight: 700;
          font-size: 11px;
          color: var(--accent-dark);
          background: rgba(30, 96, 64, 0.08);
          border: 1px solid transparent;
          padding: 6px 12px;
          border-radius: var(--radius-sm);
          display: flex;
          align-items: center;
          gap: 6px;
          cursor: pointer;
        }

        .pantry-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
        }

        .pantry-item-card {
          background: #fcfcfd;
          border: 1px solid var(--border-medium);
          border-radius: var(--radius-sm);
          padding: 10px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        .gauge-container {
          position: relative;
          width: 64px;
          height: 64px;
          margin-bottom: 8px;
        }

        .gauge-svg {
          transform: rotate(-90deg);
          width: 100%;
          height: 100%;
        }

        .gauge-bg {
          fill: none;
          stroke: #eef0f2;
          stroke-width: 6;
        }

        .gauge-fill {
          fill: none;
          stroke-width: 6;
          stroke-linecap: round;
          transition: stroke-dashoffset 0.6s ease;
        }

        .gauge-text {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          font-size: 11px;
          font-weight: 700;
          color: var(--text-dark);
        }

        .pantry-item-name {
          font-size: 11px;
          font-weight: 600;
          color: var(--text-dark);
          line-height: 1.2;
          height: 28px;
          overflow: hidden;
          margin-bottom: 6px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
        }

        .refill-item-btn {
          font-size: 10px;
          font-weight: 700;
          padding: 4px 8px;
          border-radius: 4px;
          border: 1px solid var(--border-medium);
          background: #fff;
          color: var(--text-dark);
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .refill-item-btn.low {
          background: #fff5f5;
          border-color: #feb2b2;
          color: #e53e3e;
        }

        .refill-item-btn:hover {
          background: var(--primary-dark);
          color: #fff;
          border-color: var(--primary-dark);
        }

        /* 3. 3D Parallax Cabinet Styles */
        .cabinet-outer {
          background: #8b5a2b; /* Wooden brown border */
          border: 6px solid #5c3a21;
          border-radius: 12px;
          padding: 12px;
          box-shadow: inset 0 0 20px rgba(0,0,0,0.6), 0 8px 24px rgba(0,0,0,0.15);
          position: relative;
        }

        .cabinet-shelf {
          background: radial-gradient(circle, #a06d3b 0%, #704724 100%);
          border-bottom: 12px solid #4a2e16;
          box-shadow: 0 4px 8px rgba(0,0,0,0.4);
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          padding: 14px 6px;
          margin-bottom: 14px;
          position: relative;
        }

        .cabinet-shelf:last-child {
          margin-bottom: 0;
        }

        .cabinet-shelf::after {
          content: "";
          position: absolute;
          bottom: -22px;
          left: 0;
          right: 0;
          height: 10px;
          background: rgba(0,0,0,0.25);
          pointer-events: none;
        }

        .virtual-package {
          background: #fff;
          border-radius: 6px;
          box-shadow: 0 4px 10px rgba(0,0,0,0.3);
          padding: 8px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          cursor: pointer;
          transform-style: preserve-3d;
          will-change: transform;
          border: 1px solid rgba(255,255,255,0.8);
          position: relative;
        }

        .virtual-package::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0) 50%, rgba(0,0,0,0.05) 100%);
          pointer-events: none;
          border-radius: 6px;
        }

        .package-image {
          width: 44px;
          height: 44px;
          object-fit: contain;
          margin-bottom: 6px;
          transform: translateZ(15px); /* Push forward in 3D space */
        }

        .package-name {
          font-size: 9px;
          font-weight: 700;
          color: var(--text-dark);
          line-height: 1.1;
          height: 20px;
          overflow: hidden;
          margin-bottom: 4px;
          transform: translateZ(10px);
        }

        .package-tap-badge {
          font-size: 8px;
          font-weight: 700;
          background: var(--accent-light);
          color: var(--accent-dark);
          padding: 1px 4px;
          border-radius: 2px;
          transform: translateZ(5px);
        }

        /* sliding package animation to visual cart */
        @keyframes slideToCart {
          0% { transform: scale(1) translateY(0); opacity: 1; }
          40% { transform: scale(1.1) translateY(-10px); z-index: 1000; }
          100% { transform: scale(0.1) translateY(200px); opacity: 0; }
        }

        .virtual-package.slide-to-cart {
          animation: slideToCart 0.8s cubic-bezier(0.25, 1, 0.5, 1) forwards;
        }

        .package-tap-badge.in-cart {
          background: #10b981 !important;
          color: white !important;
          border: 1px solid rgba(255, 255, 255, 0.2) !important;
        }

        .cart-toast-notification {
          position: fixed;
          top: 24px;
          left: 50%;
          transform: translateX(-50%);
          background: rgba(16, 185, 129, 0.95);
          color: white;
          padding: 12px 24px;
          border-radius: 30px;
          font-weight: 600;
          font-size: 13px;
          box-shadow: 0 10px 25px rgba(16, 185, 129, 0.35);
          z-index: 9999;
          display: flex;
          align-items: center;
          gap: 8px;
          backdrop-filter: blur(8px);
          animation: fadeInOut 2.5s ease forwards;
          border: 1px solid rgba(255, 255, 255, 0.2);
        }

        @keyframes fadeInOut {
          0% { opacity: 0; transform: translate(-50%, -20px); }
          15% { opacity: 1; transform: translate(-50%, 0); }
          85% { opacity: 1; transform: translate(-50%, 0); }
          100% { opacity: 0; transform: translate(-50%, -20px); }
        }

        /* Keyframes */
        @keyframes pulse {
          0% { transform: scale(0.98); opacity: 0.9; }
          100% { transform: scale(1.02); opacity: 1; }
        }

        @keyframes scan {
          0% { top: 0; }
          50% { top: 76px; }
          100% { top: 0; }
        }

        @keyframes blink {
          0%, 100% { opacity: 0; }
          50% { opacity: 1; }
        }
      `}} />

      {/* 1. Page Header */}
      <div className="pantry-header">
        <button className="back-btn" onClick={() => setScreen('home')}>
          <ChevronLeft size={20} />
        </button>
        <div>
          <h2>Smart Pantry & AI Kitchen</h2>
          <span>Futuristic inventory tracking & recipe assistance</span>
        </div>
      </div>

      {/* 2. AI Recipe-to-Cart Chef Card */}
      <div className={`section-card ${isParsing ? 'scanning-active' : ''}`}>
        {/* Live scanning HUD overlay */}
        {isParsing && (
          <div className="scanning-overlay">
            <div className="scanning-brain">
              <ChefHat size={40} />
              <div className="scanning-line"></div>
            </div>
            <div style={{ fontWeight: 700, fontSize: '13px', marginBottom: '10px' }}>AI SCANNING RECIPE</div>
            <div className="scanning-terminal">
              {scanLines.map((line, idx) => (
                <div key={idx} className="terminal-row">
                  <span>&gt;</span>
                  <span>{line}</span>
                </div>
              ))}
              {scanLines.length < scanningLogs.length && (
                <div className="terminal-row">
                  <span>&gt;</span>
                  <span className="terminal-cursor"></span>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="section-title">
          <ChefHat size={18} />
          <h3>AI Recipe-to-Cart Chef</h3>
        </div>
        <p style={{ fontSize: '11px', color: 'var(--text-medium)', lineHeight: 1.4, margin: '0 0 10px 0' }}>
          Type a dish or paste a cooking recipe. Our Thangam AI assistant will extract ingredients and map them directly to our grocery products.
        </p>

        <form onSubmit={handleParseRecipe} className="recipe-input-wrapper">
          <input 
            type="text" 
            className="recipe-input"
            placeholder="e.g. Dosa with tea, Paneer Butter Masala..."
            value={recipeInput}
            onChange={(e) => setRecipeInput(e.target.value)}
            disabled={isParsing}
          />
          <button type="submit" className="parse-btn" disabled={isParsing}>
            <Sparkles size={16} />
          </button>
        </form>

        {parseError && (
          <div style={{ marginTop: '12px', background: '#fffbeb', border: '1px solid #fde68a', color: '#b45309', padding: '8px 12px', borderRadius: 'var(--radius-sm)', fontSize: '10px', display: 'flex', gap: '6px' }}>
            <AlertTriangle size={14} style={{ flexShrink: 0 }} />
            <span>{parseError}</span>
          </div>
        )}

        {/* Recipe match result breakdown */}
        {parsedResult && !isParsing && (
          <div style={{ marginTop: '16px', borderTop: '1px dashed var(--border-medium)', paddingTop: '14px' }}>
            <div className="recipe-result-title">
              👨‍🍳 Parsed: <strong>{parsedResult.dishName}</strong>
            </div>
            
            <div className="ingredient-checklist">
              {parsedResult.matchedIngredients.map((match, idx) => {
                const product = products.find(p => p.id === match.productId);
                if (!product) return null;

                const inCart = cart.some(item => item.product.id === match.productId);
                const pantryItem = pantryItems.find(item => item.productId === match.productId);
                const isStocked = pantryItem && pantryItem.level > 30;

                return (
                  <div key={idx} className={`ingredient-item ${(isStocked || inCart) ? 'owned' : ''}`}>
                    <div className="ingredient-details">
                      <div className="ingredient-name">
                        {product.name}
                        {isStocked && (
                          <span className="ingredient-badge owned-pantry">
                            In Pantry ({pantryItem.level}%)
                          </span>
                        )}
                        {inCart && (
                          <span className="ingredient-badge in-cart">
                            Already in Cart
                          </span>
                        )}
                      </div>
                      <div className="ingredient-reason">{match.reason}</div>
                    </div>
                    {!isStocked && !inCart && (
                      <button 
                        onClick={() => addToCart(match.productId)}
                        style={{ background: 'transparent', border: 'none', color: 'var(--accent-dark)', cursor: 'pointer', padding: '4px' }}
                      >
                        <Plus size={16} />
                      </button>
                    )}
                    {(isStocked || inCart) && (
                      <span style={{ color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Check size={16} />
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <button 
              className="add-recipe-btn"
              onClick={() => handleAddIngredientsToCart(parsedResult.matchedIngredients)}
            >
              <ShoppingBag size={16} />
              Add Missing Ingredients & Checkout
            </button>
          </div>
        )}
      </div>

      {/* 3. Smart Refill Pantry Status Card */}
      <div className="section-card">
        <div className="refill-header">
          <div>
            <div className="section-title" style={{ marginBottom: '2px' }}>
              <RefreshCw size={14} />
              <h3>Smart Refill Status</h3>
            </div>
            <span className="refill-header-text">Automatic usage prediction & refill utility</span>
          </div>
          <button className="refill-all-btn" onClick={handleRefillAllClick}>
            <TrendingDown size={14} />
            Refill All Low
          </button>
        </div>

        <div className="pantry-grid">
          {pantryItems.map(item => {
            const isLow = item.level <= 30;
            // Circle stroke calculations
            const radius = 26;
            const circumference = 2 * Math.PI * radius;
            const strokeDashoffset = circumference - (item.level / 100) * circumference;
            
            // Color grading based on level
            const gaugeColor = item.level <= 20 ? '#ef4444' : item.level <= 50 ? '#f59e0b' : '#10b981';

            return (
              <div key={item.id} className="pantry-item-card">
                <div className="gauge-container">
                  <svg className="gauge-svg">
                    <circle className="gauge-bg" cx="32" cy="32" r={radius} />
                    <circle 
                      className="gauge-fill" 
                      cx="32" 
                      cy="32" 
                      r={radius} 
                      stroke={gaugeColor}
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                    />
                  </svg>
                  <span className="gauge-text">{item.level}%</span>
                </div>
                <div className="pantry-item-name">{item.name}</div>
                <button 
                  className={`refill-item-btn ${isLow ? 'low' : ''}`}
                  onClick={() => handleRefillItemClick(item.productId, item.name)}
                >
                  {isLow ? 'Refill Now' : 'Stock Up'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. 3D Parallax Virtual Pantry Cabinet */}
      <div className="section-card" style={{ background: 'transparent', border: 'none', boxShadow: 'none', padding: 0 }}>
        <div className="section-title">
          <Layers size={16} />
          <h3>Virtual Pantry Shelf</h3>
        </div>
        <p style={{ fontSize: '11px', color: 'var(--text-medium)', lineHeight: 1.4, margin: '0 0 12px 0' }}>
          Hover items to see 3D parallax tilt. Tap packages to slide them directly into your shopping cart.
        </p>

        <div className="cabinet-outer">
          {/* Shelf 1 - Snacking cabinet */}
          <div className="cabinet-shelf">
            <div 
              id="package-sweet-dairymilk-10"
              className="virtual-package"
              style={tiltStyles['sweet-dairymilk-10']}
              onMouseMove={(e) => handleMouseMove(e, 'sweet-dairymilk-10')}
              onMouseLeave={() => handleMouseLeave('sweet-dairymilk-10')}
              onClick={() => handlePantryItemDrag('sweet-dairymilk-10')}
            >
              <img src="/assets/dairymilk-10.png" alt="Dairy Milk" className="package-image" />
              <div className="package-name">Dairy Milk</div>
              {cart.some(c => c.product.id === 'sweet-dairymilk-10') ? (
                <span className="package-tap-badge in-cart">✓ In Cart</span>
              ) : (
                <span className="package-tap-badge">Tap</span>
              )}
            </div>

            <div 
              id="package-bisc-bourbon-10"
              className="virtual-package"
              style={tiltStyles['bisc-bourbon-10']}
              onMouseMove={(e) => handleMouseMove(e, 'bisc-bourbon-10')}
              onMouseLeave={() => handleMouseLeave('bisc-bourbon-10')}
              onClick={() => handlePantryItemDrag('bisc-bourbon-10')}
            >
              <img src="https://www.bbassets.com/media/uploads/p/l/280474_25-britannia-bourbon-chocolate-cream-biscuits.jpg" alt="Bourbon" className="package-image" />
              <div className="package-name">Bourbon</div>
              {cart.some(c => c.product.id === 'bisc-bourbon-10') ? (
                <span className="package-tap-badge in-cart">✓ In Cart</span>
              ) : (
                <span className="package-tap-badge">Tap</span>
              )}
            </div>

            <div 
              id="package-beverage-nescafe"
              className="virtual-package"
              style={tiltStyles['beverage-nescafe']}
              onMouseMove={(e) => handleMouseMove(e, 'beverage-nescafe')}
              onMouseLeave={() => handleMouseLeave('beverage-nescafe')}
              onClick={() => handlePantryItemDrag('beverage-nescafe')}
            >
              <img src="https://www.bbassets.com/media/uploads/p/l/40160594_11-nescafe-classic-coffee.jpg" alt="Coffee" className="package-image" />
              <div className="package-name">Nescafe</div>
              {cart.some(c => c.product.id === 'beverage-nescafe') ? (
                <span className="package-tap-badge in-cart">✓ In Cart</span>
              ) : (
                <span className="package-tap-badge">Tap</span>
              )}
            </div>
          </div>

          {/* Shelf 2 - Staples cabinet */}
          <div className="cabinet-shelf">
            <div 
              id="package-bfast-oats"
              className="virtual-package"
              style={tiltStyles['bfast-oats']}
              onMouseMove={(e) => handleMouseMove(e, 'bfast-oats')}
              onMouseLeave={() => handleMouseLeave('bfast-oats')}
              onClick={() => handlePantryItemDrag('bfast-oats')}
            >
              <img src="https://www.bbassets.com/media/uploads/p/l/40128454_17-saffola-masala-oats-classic-masala.jpg" alt="Oats" className="package-image" />
              <div className="package-name">Masala Oats</div>
              {cart.some(c => c.product.id === 'bfast-oats') ? (
                <span className="package-tap-badge in-cart">✓ In Cart</span>
              ) : (
                <span className="package-tap-badge">Tap</span>
              )}
            </div>

            <div 
              id="package-masala-fortune"
              className="virtual-package"
              style={tiltStyles['masala-fortune']}
              onMouseMove={(e) => handleMouseMove(e, 'masala-fortune')}
              onMouseLeave={() => handleMouseLeave('masala-fortune')}
              onClick={() => handlePantryItemDrag('masala-fortune')}
            >
              <img src="https://www.bbassets.com/media/uploads/p/l/276756_14-fortune-fortune-premium-kachi-ghani-pure-mustard-oil.jpg" alt="Oil" className="package-image" />
              <div className="package-name">Mustard Oil</div>
              {cart.some(c => c.product.id === 'masala-fortune') ? (
                <span className="package-tap-badge in-cart">✓ In Cart</span>
              ) : (
                <span className="package-tap-badge">Tap</span>
              )}
            </div>

            <div 
              id="package-staple-indiagate"
              className="virtual-package"
              style={tiltStyles['staple-indiagate']}
              onMouseMove={(e) => handleMouseMove(e, 'staple-indiagate')}
              onMouseLeave={() => handleMouseLeave('staple-indiagate')}
              onClick={() => handlePantryItemDrag('staple-indiagate')}
            >
              <img src="https://www.bbassets.com/media/uploads/p/l/190594_8-india-gate-basmati-rice-super.jpg" alt="Rice" className="package-image" />
              <div className="package-name">Basmati Rice</div>
              {cart.some(c => c.product.id === 'staple-indiagate') ? (
                <span className="package-tap-badge in-cart">✓ In Cart</span>
              ) : (
                <span className="package-tap-badge">Tap</span>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Visual Confirmation Toast Notification */}
      {toastMessage && (
        <div className="cart-toast-notification">
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
