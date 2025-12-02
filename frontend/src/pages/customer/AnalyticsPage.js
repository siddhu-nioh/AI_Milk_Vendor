import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { customerService } from '../../services/api';

const AnalyticsPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const data = await customerService.getAnalytics();
      setAnalytics(data);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-20">
        <div className="text-6xl animate-bounce mb-4">📊</div>
        <p className="text-gray-600">Loading analytics...</p>
      </div>
    );
  }

  const COLORS = ['#5BBF7A', '#94D5FF', '#FFD95A', '#F56565'];

  return (
    <div className="space-y-6" data-testid="analytics-page">
      <div>
        <h1 className="text-3xl font-bold font-rounded text-nature-dark-green mb-2">
          Analytics 📊
        </h1>
        <p className="text-gray-600">Your milk consumption insights</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6 rounded-xl"
          data-testid="total-liters-card"
        >
          <div className="text-4xl mb-2">🥛</div>
          <p className="text-gray-600 text-sm mb-1">Total Liters This Month</p>
          <p className="text-3xl font-bold text-nature-dark-green">{analytics?.totalLitersThisMonth || 0}L</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-6 rounded-xl"
          data-testid="total-spend-card"
        >
          <div className="text-4xl mb-2">💰</div>
          <p className="text-gray-600 text-sm mb-1">Total Spend</p>
          <p className="text-3xl font-bold text-nature-dark-green">₹{analytics?.totalSpend || 0}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-6 rounded-xl"
          data-testid="total-savings-card"
        >
          <div className="text-4xl mb-2">🎉</div>
          <p className="text-gray-600 text-sm mb-1">Total Savings</p>
          <p className="text-3xl font-bold text-nature-green">₹{analytics?.totalSavings || 0}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6 rounded-xl"
          data-testid="avg-price-card"
        >
          <div className="text-4xl mb-2">📈</div>
          <p className="text-gray-600 text-sm mb-1">Avg Price/Liter</p>
          <p className="text-3xl font-bold text-nature-dark-green">₹{analytics?.avgPricePerLiter || 0}</p>
        </motion.div>
      </div>

      {/* Charts would go here */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="glass-card p-6 rounded-xl"
      >
        <h2 className="text-xl font-bold text-nature-dark-green mb-4">Monthly Overview</h2>
        <div className="text-center py-12 text-gray-500">
          <p>Chart visualization coming soon...</p>
          <p className="text-sm mt-2">Orders this month: {analytics?.ordersThisMonth || 0}</p>
        </div>
      </motion.div>
    </div>
  );
};

export default AnalyticsPage;