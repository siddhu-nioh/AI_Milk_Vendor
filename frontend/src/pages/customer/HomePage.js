import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { customerService } from '../../services/api';

const HomePage = () => {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [orders, setOrders] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [analyticsData, ordersData, subsData] = await Promise.all([
        customerService.getAnalytics(),
        customerService.getOrders(),
        customerService.getSubscriptions()
      ]);
      setAnalytics(analyticsData);
      setOrders(ordersData.slice(0, 5)); // Latest 5
      setSubscriptions(subsData.filter(s => s.status === 'active'));
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { label: 'Total Liters This Month', value: analytics?.totalLitersThisMonth || 0, unit: 'L', icon: '🥛', color: 'bg-blue-500' },
    { label: 'Active Subscriptions', value: subscriptions.length, unit: '', icon: '📅', color: 'bg-nature-green' },
    { label: 'This Month Spend', value: `₹${analytics?.totalSpend || 0}`, unit: '', icon: '💰', color: 'bg-purple-500' },
    { label: 'Total Savings', value: `₹${analytics?.totalSavings || 0}`, unit: '', icon: '🎉', color: 'bg-accent-yellow' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="text-6xl animate-bounce mb-4">🥛</div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8" data-testid="customer-dashboard">
      {/* Greeting */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold font-rounded text-nature-dark-green mb-2">
          Welcome Back! 👋
        </h1>
        <p className="text-gray-600">Here's your milk delivery overview</p>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="stat-card"
            data-testid={`stat-card-${index}`}
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`${stat.color} w-12 h-12 rounded-full flex items-center justify-center text-2xl`}>
                {stat.icon}
              </div>
            </div>
            <p className="text-gray-600 text-sm mb-2">{stat.label}</p>
            <p className="text-3xl font-bold text-nature-dark-green">
              {stat.value} <span className="text-lg">{stat.unit}</span>
            </p>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="glass-card p-6 rounded-xl"
      >
        <h2 className="text-xl font-bold text-nature-dark-green mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => navigate('/customer/vendors')}
            className="btn-primary flex items-center justify-center gap-2"
            data-testid="browse-vendors-btn"
          >
            <span className="text-xl">🏪</span>
            Browse Vendors
          </button>
          <button
            onClick={() => navigate('/customer/subscriptions')}
            className="btn-secondary flex items-center justify-center gap-2"
            data-testid="manage-subscriptions-btn"
          >
            <span className="text-xl">📅</span>
            Manage Subscriptions
          </button>
          <button
            onClick={() => navigate('/customer/orders')}
            className="btn-secondary flex items-center justify-center gap-2"
            data-testid="view-orders-btn"
          >
            <span className="text-xl">📦</span>
            View Orders
          </button>
        </div>
      </motion.div>

      {/* Active Subscriptions */}
      {subscriptions.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="glass-card p-6 rounded-xl"
        >
          <h2 className="text-xl font-bold text-nature-dark-green mb-4">Active Subscriptions</h2>
          <div className="space-y-3">
            {subscriptions.map((sub, index) => (
              <div
                key={sub.id}
                className="bg-white/60 p-4 rounded-lg border border-nature-green/20"
                data-testid={`subscription-${index}`}
              >
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-medium text-nature-dark-green">{sub.title}</p>
                    <p className="text-sm text-gray-600">{sub.quantityPerDelivery}L - {sub.frequency} - {sub.deliverySlot}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-nature-green">₹{sub.pricePerCycle}</p>
                    <span className="text-xs bg-nature-green/20 text-nature-dark-green px-2 py-1 rounded">
                      {sub.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Recent Orders */}
      {orders.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="glass-card p-6 rounded-xl"
        >
          <h2 className="text-xl font-bold text-nature-dark-green mb-4">Recent Orders</h2>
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
        </motion.div>
      )}
    </div>
  );
};

export default HomePage;