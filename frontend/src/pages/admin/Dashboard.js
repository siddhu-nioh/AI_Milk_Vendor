import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { adminService } from '../../services/api';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [dashData, vendorsData] = await Promise.all([
        adminService.getDashboard(),
        adminService.getVendors('pending')
      ]);
      setDashboard(dashData);
      setVendors(vendorsData.slice(0, 5));
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (vendorId) => {
    try {
      await adminService.updateVendorStatus(vendorId, 'approved');
      loadData();
    } catch (error) {
      console.error('Error approving vendor:', error);
    }
  };

  const handleReject = async (vendorId) => {
    try {
      await adminService.updateVendorStatus(vendorId, 'rejected');
      loadData();
    } catch (error) {
      console.error('Error rejecting vendor:', error);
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
          <div className="text-6xl animate-bounce mb-4">⚙️</div>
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
            <span className="text-xl font-bold font-rounded text-nature-dark-green">Milkflix Admin</span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="font-medium text-nature-dark-green">{user?.name}</p>
              <p className="text-sm text-gray-500">Admin</p>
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
            Admin Dashboard ⚙️
          </h1>
          <p className="text-gray-600">Manage the Milkflix platform</p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {[
            { label: 'Total Customers', value: dashboard?.totalCustomers || 0, icon: '👥' },
            { label: 'Total Vendors', value: dashboard?.totalVendors || 0, icon: '🏪' },
            { label: 'Active Subscriptions', value: dashboard?.activeSubscriptions || 0, icon: '📅' },
            { label: 'Orders Today', value: dashboard?.ordersToday || 0, icon: '📦' },
            { label: 'Revenue (30 days)', value: `₹${dashboard?.revenue30Days || 0}`, icon: '💰' },
            { label: 'Delivery Agents', value: dashboard?.totalDeliveryAgents || 0, icon: '🚚' },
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

        {/* Pending Vendors */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="glass-card p-6 rounded-xl mt-8"
        >
          <h2 className="text-xl font-bold text-nature-dark-green mb-4">Pending Vendor Approvals</h2>
          {vendors.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <div className="text-6xl mb-4">✓</div>
              <p>No pending approvals</p>
            </div>
          ) : (
            <div className="space-y-3">
              {vendors.map((vendor, index) => (
                <div
                  key={vendor.id}
                  className="bg-white/60 p-4 rounded-lg border border-gray-200"
                  data-testid={`vendor-${index}`}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium text-nature-dark-green">{vendor.brandName}</p>
                      <p className="text-sm text-gray-600">{vendor.description}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApprove(vendor.id)}
                        className="bg-nature-green text-white px-4 py-2 rounded-lg hover:bg-nature-dark-green transition-colors"
                        data-testid="approve-btn"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleReject(vendor.id)}
                        className="bg-accent-red/10 text-accent-red px-4 py-2 rounded-lg hover:bg-accent-red/20 transition-colors"
                        data-testid="reject-btn"
                      >
                        Reject
                      </button>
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

export default AdminDashboard;