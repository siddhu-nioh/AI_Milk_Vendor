import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const LandingPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    if (isAuthenticated && user) {
      // Redirect based on role
      const roleRoutes = {
        customer: '/customer',
        vendor: '/vendor',
        admin: '/admin',
        delivery_agent: '/delivery'
      };
      navigate(roleRoutes[user.role] || '/');
    }
  }, [isAuthenticated, user, navigate]);

  return (
    <div className="min-h-screen hero-gradient">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <div className="flex justify-between items-center">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <div className="w-12 h-12 bg-nature-green rounded-full flex items-center justify-center">
              <span className="text-2xl">🥛</span>
            </div>
            <span className="text-2xl font-bold font-rounded text-nature-dark-green">Milkflix</span>
          </motion.div>
          
          <motion.button
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={() => navigate('/auth')}
            className="btn-primary"
            data-testid="get-started-btn"
          >
            Get Started
          </motion.button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h1 className="text-6xl font-bold font-rounded text-nature-dark-green mb-6">
              Fresh Milk,
              <br />
              <span className="text-nature-green">Delivered Daily</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Subscribe to premium quality milk delivery. Choose from organic, A2, toned milk and more.
              Netflix-style plans for your daily dairy needs.
            </p>
            <div className="flex gap-4">
              <button 
                onClick={() => navigate('/auth')}
                className="btn-primary text-lg"
                data-testid="hero-cta-btn"
              >
                Start Your Subscription
              </button>
              <button className="btn-secondary text-lg">
                Learn More
              </button>
            </div>
          </motion.div>

          {/* Right - Animated Illustration */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="relative"
          >
            <div className="relative w-full h-96 flex items-center justify-center">
              <motion.div
                animate={{ y: [0, -20, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="text-9xl"
              >
                🥛
              </motion.div>
              <motion.div
                animate={{ y: [0, -15, 0], x: [0, 10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                className="absolute top-10 right-20 text-6xl"
              >
                🌿
              </motion.div>
              <motion.div
                animate={{ y: [0, -10, 0], x: [0, -10, 0] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="absolute bottom-10 left-20 text-6xl"
              >
                🌾
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-20">
        <motion.h2
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          className="text-4xl font-bold font-rounded text-center text-nature-dark-green mb-16"
        >
          Why Choose Milkflix?
        </motion.h2>
        
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { icon: '🌟', title: 'Premium Quality', desc: 'Top-rated vendors with quality scores and hygiene ratings' },
            { icon: '📅', title: 'Flexible Plans', desc: 'Daily, alternate days, or custom schedules. Pause anytime.' },
            { icon: '🚚', title: 'Track Orders', desc: 'Real-time tracking with live ETA and delivery updates' },
            { icon: '💰', title: 'Save More', desc: 'Special offers, coupons, and subscription discounts' },
            { icon: '🥇', title: 'Quality Bars', desc: 'Visual indicators for fat%, organic score, freshness rating' },
            { icon: '📊', title: 'Analytics', desc: 'Track your consumption, spending, and savings over time' }
          ].map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="glass-card p-8 rounded-2xl hover:scale-105 transition-transform"
              data-testid={`feature-card-${index}`}
            >
              <div className="text-5xl mb-4">{feature.icon}</div>
              <h3 className="text-xl font-bold mb-2 text-nature-dark-green">{feature.title}</h3>
              <p className="text-gray-600">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Plans Section */}
      <section className="container mx-auto px-4 py-20">
        <motion.h2
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          className="text-4xl font-bold font-rounded text-center text-nature-dark-green mb-16"
        >
          Choose Your Plan
        </motion.h2>
        
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { name: 'Basic', price: '₹299/month', features: ['500ml daily', 'Regular milk', 'Morning delivery', 'Skip up to 3 days'] },
            { name: 'Standard', price: '₹599/month', features: ['1L daily', 'A2 or Organic milk', 'Flexible time slots', 'Skip anytime', 'Priority support'], popular: true },
            { name: 'Premium', price: '₹899/month', features: ['1.5L daily', 'Premium A2 milk', 'Any time delivery', 'Unlimited skips', 'Free dairy products', '24/7 support'] }
          ].map((plan, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`glass-card p-8 rounded-2xl ${plan.popular ? 'ring-4 ring-nature-green scale-105' : ''} relative`}
              data-testid={`plan-card-${plan.name.toLowerCase()}`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-accent-yellow text-nature-dark-green px-4 py-1 rounded-full text-sm font-bold">
                  Most Popular
                </div>
              )}
              <h3 className="text-2xl font-bold mb-2 text-nature-dark-green">{plan.name}</h3>
              <p className="text-3xl font-bold text-nature-green mb-6">{plan.price}</p>
              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <span className="text-nature-green">✓</span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <button className="w-full btn-primary">Choose Plan</button>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-nature-dark-green text-white py-12">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-10 h-10 bg-nature-green rounded-full flex items-center justify-center">
              <span className="text-xl">🥛</span>
            </div>
            <span className="text-2xl font-bold font-rounded">Milkflix</span>
          </div>
          <p className="text-milk-beige mb-4">Fresh milk delivered to your doorstep, every day.</p>
          <p className="text-sm text-milk-beige/70">© 2024 Milkflix. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;