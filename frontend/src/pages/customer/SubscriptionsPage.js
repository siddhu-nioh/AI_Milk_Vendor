import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { customerService } from '../../services/api';

const SubscriptionsPage = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSubscriptions();
  }, []);

  const loadSubscriptions = async () => {
    try {
      const data = await customerService.getSubscriptions();
      setSubscriptions(data);
    } catch (error) {
      console.error('Error loading subscriptions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePause = async (id) => {
    try {
      await customerService.updateSubscription(id, { status: 'paused' });
      loadSubscriptions();
    } catch (error) {
      console.error('Error pausing subscription:', error);
    }
  };

  const handleResume = async (id) => {
    try {
      await customerService.updateSubscription(id, { status: 'active' });
      loadSubscriptions();
    } catch (error) {
      console.error('Error resuming subscription:', error);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-20">
        <div className="text-6xl animate-bounce mb-4">📅</div>
        <p className="text-gray-600">Loading subscriptions...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="subscriptions-page">
      <div>
        <h1 className="text-3xl font-bold font-rounded text-nature-dark-green mb-2">
          My Subscriptions 📅
        </h1>
        <p className="text-gray-600">Manage your milk delivery subscriptions</p>
      </div>

      {subscriptions.length === 0 ? (
        <div className="glass-card p-12 rounded-xl text-center">
          <div className="text-6xl mb-4">🚫</div>
          <h3 className="text-xl font-bold text-nature-dark-green mb-2">No Subscriptions Yet</h3>
          <p className="text-gray-600 mb-6">Start by browsing vendors and creating a subscription</p>
          <button className="btn-primary">Browse Vendors</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {subscriptions.map((sub, index) => (
            <motion.div
              key={sub.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="glass-card p-6 rounded-xl"
              data-testid={`subscription-card-${index}`}
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-nature-dark-green mb-1">{sub.title}</h3>
                  <p className="text-sm text-gray-600">{sub.description || 'Regular milk delivery'}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  sub.status === 'active' ? 'bg-nature-green/20 text-nature-green' :
                  sub.status === 'paused' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-gray-200 text-gray-700'
                }`}>
                  {sub.status}
                </span>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Plan Type</span>
                  <span className="font-medium text-nature-dark-green">{sub.planType}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Quantity</span>
                  <span className="font-medium text-nature-dark-green">{sub.quantityPerDelivery}L per delivery</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Frequency</span>
                  <span className="font-medium text-nature-dark-green">{sub.frequency}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Delivery Slot</span>
                  <span className="font-medium text-nature-dark-green">{sub.deliverySlot}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Price</span>
                  <span className="font-bold text-nature-green text-lg">₹{sub.pricePerCycle}</span>
                </div>
              </div>

              <div className="flex gap-2">
                {sub.status === 'active' ? (
                  <button
                    onClick={() => handlePause(sub.id)}
                    className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white font-medium px-4 py-2 rounded-lg transition-colors"
                    data-testid="pause-btn"
                  >
                    Pause
                  </button>
                ) : (
                  <button
                    onClick={() => handleResume(sub.id)}
                    className="flex-1 btn-primary"
                    data-testid="resume-btn"
                  >
                    Resume
                  </button>
                )}
                <button className="flex-1 btn-secondary">Modify</button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SubscriptionsPage;