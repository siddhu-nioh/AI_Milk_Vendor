import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { customerService } from '../../services/api';

const VendorsPage = () => {
  const [vendors, setVendors] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pincode, setPincode] = useState('');

  useEffect(() => {
    loadVendors();
  }, []);

  const loadVendors = async (searchPincode = '') => {
    setLoading(true);
    try {
      const data = await customerService.getVendors(searchPincode);
      setVendors(data);
    } catch (error) {
      console.error('Error loading vendors:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadProducts = async (vendorId) => {
    try {
      const data = await customerService.getProducts(vendorId);
      setProducts(data);
      setSelectedVendor(vendorId);
    } catch (error) {
      console.error('Error loading products:', error);
    }
  };

  const handleSearch = () => {
    loadVendors(pincode);
  };

  const QualityBar = ({ label, value, max = 100 }) => (
    <div className="mb-2">
      <div className="flex justify-between text-xs mb-1">
        <span className="text-gray-600">{label}</span>
        <span className="text-nature-dark-green font-medium">{value}%</span>
      </div>
      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.5 }}
          className="quality-bar h-full"
        />
      </div>
    </div>
  );

  return (
    <div className="space-y-6" data-testid="vendors-page">
      <div>
        <h1 className="text-3xl font-bold font-rounded text-nature-dark-green mb-2">
          Browse Vendors 🏪
        </h1>
        <p className="text-gray-600">Find the best milk vendors in your area</p>
      </div>

      {/* Search */}
      <div className="glass-card p-6 rounded-xl">
        <div className="flex gap-4">
          <input
            type="text"
            value={pincode}
            onChange={(e) => setPincode(e.target.value)}
            placeholder="Enter your pincode"
            className="input-field flex-1"
            data-testid="pincode-input"
          />
          <button
            onClick={handleSearch}
            className="btn-primary"
            data-testid="search-btn"
          >
            Search
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20">
          <div className="text-6xl animate-bounce mb-4">🏪</div>
          <p className="text-gray-600">Loading vendors...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vendors.map((vendor, index) => (
            <motion.div
              key={vendor.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="glass-card p-6 rounded-xl hover:scale-105 transition-transform cursor-pointer"
              onClick={() => loadProducts(vendor.id)}
              data-testid={`vendor-card-${index}`}
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 bg-nature-green/20 rounded-full flex items-center justify-center text-3xl">
                  🥛
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-lg text-nature-dark-green">{vendor.brandName}</h3>
                  <p className="text-sm text-gray-600 line-clamp-1">{vendor.description}</p>
                </div>
              </div>

              {/* Quality Bars */}
              <div className="space-y-2">
                <QualityBar label="Quality Score" value={Math.round(vendor.qualityScore * 10)} />
                <QualityBar label="Rating" value={Math.round(vendor.rating * 20)} />
                <QualityBar label="On-Time Delivery" value={Math.round(vendor.onTimeDeliveryScore * 10)} />
              </div>

              <button className="w-full btn-primary mt-4">
                View Products
              </button>
            </motion.div>
          ))}
        </div>
      )}

      {/* Products Modal */}
      {selectedVendor && products.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedVendor(null)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
            data-testid="products-modal"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-nature-dark-green">Products</h2>
              <button
                onClick={() => setSelectedVendor(null)}
                className="text-3xl text-gray-500 hover:text-gray-700"
              >
                ×
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {products.map((product, index) => (
                <div
                  key={product.id}
                  className="glass-card p-4 rounded-xl"
                  data-testid={`product-${index}`}
                >
                  <h3 className="font-bold text-nature-dark-green mb-2">{product.name}</h3>
                  <div className="space-y-1 text-sm mb-3">
                    {product.isOrganic && <span className="bg-nature-green/20 text-nature-green px-2 py-1 rounded-full text-xs">Organic</span>}
                    {product.isA2 && <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs">A2</span>}
                    {product.fatPercentage && <p className="text-gray-600">Fat: {product.fatPercentage}%</p>}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-2xl font-bold text-nature-green">₹{product.price}</span>
                    <span className="text-sm text-gray-600">per {product.unit}</span>
                  </div>
                  <button className="w-full btn-primary mt-3">Order Now</button>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

export default VendorsPage;