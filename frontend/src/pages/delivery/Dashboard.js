import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { deliveryService } from '../../services/api';

const DeliveryDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [orders, setOrders] = useState([]);
  const [earnings, setEarnings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [ordersData, earningsData] = await Promise.all([
        deliveryService.getAssignedOrders(),
        deliveryService.getEarnings()
      ]);
      setOrders(ordersData);
      setEarnings(earningsData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId, status) => {
    try {
      await deliveryService.updateOrderStatus(orderId, { status, note: `Status updated to ${status}` });
      loadData();
    } catch (error) {
      console.error('Error updating status:', error);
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
          <div className="text-6xl animate-bounce mb-4">🚚</div>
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
            <span className="text-xl font-bold font-rounded text-nature-dark-green">Milkflix Delivery</span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="font-medium text-nature-dark-green">{user?.name}</p>
              <p className="text-sm text-gray-500">Delivery Agent</p>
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
            Delivery Dashboard 🚚
          </h1>
          <p className="text-gray-600">Manage your deliveries and earnings</p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          {[
            { label: 'Total Earnings', value: `₹${earnings?.totalEarnings || 0}`, icon: '💰' },
            { label: 'Completed Deliveries', value: earnings?.completedDeliveries || 0, icon: '✓' },
            { label: 'Rating', value: earnings?.rating || 0, icon: '⭐' },
          ].map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="stat-card"
              data-testid={`stat-card-${index}`}
            >
              <div className="text-4xl mb-2">{stat.icon}</div>
              <p className="text-gray-600 text-sm mb-2">{stat.label}</p>
              <p className="text-3xl font-bold text-nature-dark-green">{stat.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Assigned Orders */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6 rounded-xl mt-8"
        >
          <h2 className="text-xl font-bold text-nature-dark-green mb-4">Assigned Orders</h2>
          {orders.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <div className="text-6xl mb-4">📦</div>
              <p>No orders assigned</p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order, index) => (
                <div
                  key={order.id}
                  className="bg-white/60 p-4 rounded-lg border border-gray-200"
                  data-testid={`order-${index}`}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-medium text-nature-dark-green">{order.orderNumber}</p>
                      <p className="text-sm text-gray-600">₹{order.total}</p>
                    </div>
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                      {order.status}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    {order.status === 'packed' && (
                      <button
                        onClick={() => handleStatusUpdate(order.id, 'out_for_delivery')}
                        className="btn-primary text-sm px-3 py-1"
                        data-testid="pickup-btn"
                      >
                        Pick Up
                      </button>
                    )}
                    {order.status === 'out_for_delivery' && (
                      <button
                        onClick={() => handleStatusUpdate(order.id, 'delivered')}
                        className="btn-primary text-sm px-3 py-1"
                        data-testid="deliver-btn"
                      >
                        Mark Delivered
                      </button>
                    )}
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

export default DeliveryDashboard;