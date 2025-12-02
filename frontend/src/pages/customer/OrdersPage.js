import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { customerService } from '../../services/api';

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const data = await customerService.getOrders();
      setOrders(data);
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-700',
      confirmed: 'bg-blue-100 text-blue-700',
      packed: 'bg-purple-100 text-purple-700',
      out_for_delivery: 'bg-indigo-100 text-indigo-700',
      delivered: 'bg-nature-green/20 text-nature-green',
      cancelled: 'bg-accent-red/20 text-accent-red',
      failed: 'bg-gray-200 text-gray-700'
    };
    return colors[status] || 'bg-gray-200 text-gray-700';
  };

  if (loading) {
    return (
      <div className="text-center py-20">
        <div className="text-6xl animate-bounce mb-4">📦</div>
        <p className="text-gray-600">Loading orders...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="orders-page">
      <div>
        <h1 className="text-3xl font-bold font-rounded text-nature-dark-green mb-2">
          My Orders 📦
        </h1>
        <p className="text-gray-600">Track your milk delivery orders</p>
      </div>

      {orders.length === 0 ? (
        <div className="glass-card p-12 rounded-xl text-center">
          <div className="text-6xl mb-4">📦</div>
          <h3 className="text-xl font-bold text-nature-dark-green mb-2">No Orders Yet</h3>
          <p className="text-gray-600 mb-6">Start by placing your first order</p>
          <button className="btn-primary">Browse Products</button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order, index) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="glass-card p-6 rounded-xl"
              data-testid={`order-card-${index}`}
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold text-nature-dark-green">{order.orderNumber}</h3>
                  <p className="text-sm text-gray-600">
                    {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString()}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                  {order.status.replace('_', ' ')}
                </span>
              </div>

              <div className="space-y-2 mb-4">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span className="text-gray-700">
                      {item.productName} x {item.quantity}
                    </span>
                    <span className="font-medium text-nature-dark-green">₹{item.total}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-200 pt-4">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-gray-600">Total Amount</p>
                    <p className="text-2xl font-bold text-nature-green">₹{order.total}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Delivery Slot</p>
                    <span className="bg-nature-green/20 text-nature-dark-green px-3 py-1 rounded-full text-sm font-medium">
                      {order.deliverySlot}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrdersPage;