import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { MobileFrame } from './components/MobileFrame';
import { AuthScreen } from './components/AuthScreen';
import { HomeScreen } from './components/HomeScreen';
import { ProductDetailScreen } from './components/ProductDetailScreen';
import { CartCheckoutScreen } from './components/CartCheckoutScreen';
import { PantryScreen } from './components/PantryScreen';
import { Chatbot } from './components/Chatbot';

const AppContent: React.FC = () => {
  const { currentScreen, user } = useApp();

  const renderScreen = () => {
    switch (currentScreen) {
      case 'auth':
        return <AuthScreen />;
      case 'home':
        return <HomeScreen />;
      case 'pdp':
        return <ProductDetailScreen />;
      case 'cart':
        return <CartCheckoutScreen />;
      case 'pantry':
        return <PantryScreen />;
      default:
        return <AuthScreen />;
    }
  };

  return (
    <MobileFrame>
      {renderScreen()}
      {/* Show Chatbot only after user logs in */}
      {user && <Chatbot />}
    </MobileFrame>
  );
};

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
