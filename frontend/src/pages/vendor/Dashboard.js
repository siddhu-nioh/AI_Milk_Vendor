import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { vendorService } from '../../services/api';

const VendorDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [dashData, ordersData] = await Promise.all([
        vendorService.getDashboard(),
        vendorService.getOrders()
      ]);
      setDashboard(dashData);
      setOrders(ordersData.slice(0, 10));
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-milk-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl animate-bounce mb-4">🏪</div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-milk-white">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-nature-green rounded-full flex items-center justify-center">
              <span className="text-xl">🥛</span>
            </div>
            <span className="text-xl font-bold font-rounded text-nature-dark-green">Milkflix Vendor</span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="font-medium text-nature-dark-green">{user?.name}</p>
              <p className="text-sm text-gray-500">Vendor</p>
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

      <div className="container mx-auto px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold font-rounded text-nature-dark-green mb-2">
            Vendor Dashboard 🏪
          </h1>
          <p className="text-gray-600">Manage your products and orders</p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
          {[
            { label: 'Orders Today', value: dashboard?.ordersToday || 0, icon: '📦', color: 'bg-blue-500' },
            { label: 'Active Subscriptions', value: dashboard?.activeSubscriptions || 0, icon: '📅', color: 'bg-nature-green' },
            { label: 'Revenue Today', value: `₹${dashboard?.revenueToday || 0}`, icon: '💰', color: 'bg-purple-500' },
            { label: 'Rating', value: dashboard?.rating || 0, icon: '⭐', color: 'bg-accent-yellow' },
          ].map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="stat-card"
              data-testid={`stat-card-${index}`}
            >
              <div className={`${stat.color} w-12 h-12 rounded-full flex items-center justify-center text-2xl mb-4`}>
                {stat.icon}
              </div>
              <p className="text-gray-600 text-sm mb-2">{stat.label}</p>
              <p className="text-3xl font-bold text-nature-dark-green">{stat.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Recent Orders */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="glass-card p-6 rounded-xl mt-8"
        >
          <h2 className="text-xl font-bold text-nature-dark-green mb-4">Recent Orders</h2>
          {orders.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <div className="text-6xl mb-4">📦</div>
              <p>No orders yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((order, index) => (
                <div
                  key={order.id}
                  className="bg-white/60 p-4 rounded-lg border border-gray-200"
                  data-testid={`order-${index}`}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium text-nature-dark-green">{order.orderNumber}</p>
                      <p className="text-sm text-gray-600">{new Date(order.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-nature-dark-green">₹{order.total}</p>
                      <span className={`text-xs px-2 py-1 rounded ${
                        order.status === 'delivered' ? 'bg-nature-green/20 text-nature-green' :
                        order.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default VendorDashboard;