import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { customerService } from '../../services/api';

// Sub pages
import HomePage from './HomePage';
import VendorsPage from './VendorsPage';
import SubscriptionsPage from './SubscriptionsPage';
import OrdersPage from './OrdersPage';
import AnalyticsPage from './AnalyticsPage';

const Dashboard = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const menuItems = [
    { path: '/customer', label: 'Dashboard', icon: '🏠' },
    { path: '/customer/vendors', label: 'Browse Vendors', icon: '🏪' },
    { path: '/customer/subscriptions', label: 'Subscriptions', icon: '📅' },
    { path: '/customer/orders', label: 'Orders', icon: '📦' },
    { path: '/customer/analytics', label: 'Analytics', icon: '📊' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-milk-white">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-2xl lg:hidden"
            >
              ☰
            </button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-nature-green rounded-full flex items-center justify-center">
                <span className="text-xl">🥛</span>
              </div>
              <span className="text-xl font-bold font-rounded text-nature-dark-green">Milkflix</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="font-medium text-nature-dark-green">{user?.name}</p>
              <p className="text-sm text-gray-500">Customer</p>
            </div>
            <button
              onClick={handleLogout}
              className="bg-accent-red/10 hover:bg-accent-red/20 text-accent-red px-4 py-2 rounded-lg transition-colors"
              data-testid="logout-btn"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className={`${sidebarOpen ? 'w-64' : 'w-0'} lg:w-64 bg-white border-r border-gray-200 min-h-screen transition-all duration-300 overflow-hidden`}>
          <nav className="p-4 space-y-2">
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                    isActive
                      ? 'bg-nature-green text-white'
                      : 'hover:bg-nature-green/10 text-gray-700'
                  }`}
                  data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
                >
                  <span className="text-2xl">{item.icon}</span>
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8">
          <Routes>
            <Route index element={<HomePage />} />
            <Route path="vendors" element={<VendorsPage />} />
            <Route path="subscriptions" element={<SubscriptionsPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;