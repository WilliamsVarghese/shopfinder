import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ShoppingListProvider } from './context/ShoppingListContext';
import ShoppingListDrawer from './components/common/ShoppingListDrawer';
import ChatBotWidget from './components/common/ChatBotWidget';
import HomePage from './components/HomePage';
import LoginPage from './components/LoginPage';
import UserPage from './components/UserPage';
import ShopList from './components/ShopList';
import ShopDetailPage from './components/ShopDetailPage';
import ShopkeeperDashboard from './components/ShopkeeperDashboard';
import RegisterPage from './components/RegisterPage';

function App() {
  return (
    <ShoppingListProvider>
      <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/user" element={<UserPage />} />
          <Route path="/shops" element={<ShopList />} />
          <Route path="/shops/:shopName" element={<ShopDetailPage />} />
          <Route path="/shopkeeper-dashboard" element={<ShopkeeperDashboard />} />
        </Routes>
        <ShoppingListDrawer />
        <ChatBotWidget />
      </Router>
    </ShoppingListProvider>
  );
}

export default App;
