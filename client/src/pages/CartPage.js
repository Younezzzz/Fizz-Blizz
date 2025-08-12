import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, ShoppingBag, ArrowLeft } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const CartPage = () => {
  const { 
    cart, 
    removeFromCart, 
    updateQuantity, 
    clearCart, 
    getCartTotal, 
    getCartCount 
  } = useCart();

  const handleQuantityChange = (productId, newQuantity, customOptions) => {
    if (newQuantity < 1) {
      removeFromCart(productId, customOptions);
    } else {
      updateQuantity(productId, newQuantity, customOptions);
    }
  };

  const handleRemoveItem = (productId, customOptions) => {
    removeFromCart(productId, customOptions);
  };

  const handleClearCart = () => {
    if (cart.length > 0) {
      clearCart();
    }
  };

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast.error('Корзина пуста');
      return;
    }
    toast.success('Переход к оформлению заказа...');
    // Здесь будет логика перехода к оформлению заказа
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-mint-50 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-primary-200 to-mint-200 rounded-full flex items-center justify-center">
              <ShoppingBag className="w-12 h-12 text-primary-600" />
            </div>
            <h1 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-4">
              Корзина пуста
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Добавьте товары в корзину, чтобы продолжить покупки
            </p>
            <Link
              to="/"
              className="btn btn-primary btn-lg inline-flex items-center"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Вернуться к покупкам
            </Link>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-mint-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-4">
            Корзина
          </h1>
          <p className="text-xl text-gray-600">
            {getCartCount()} товар(ов) на сумму {getCartTotal().toLocaleString()} ₽
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-soft p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-semibold text-gray-900">
                  Товары в корзине
                </h2>
                {cart.length > 0 && (
                  <button
                    onClick={handleClearCart}
                    className="text-red-500 hover:text-red-700 text-sm font-medium"
                  >
                    Очистить корзину
                  </button>
                )}
              </div>

              <AnimatePresence>
                {cart.map((item, index) => (
                  <motion.div
                    key={`${item.product._id}-${JSON.stringify(item.customOptions)}`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: index * 0.1 }}
                    className="border-b border-gray-200 last:border-b-0 py-6"
                  >
                    <div className="flex items-center space-x-4">
                      {/* Product Image */}
                      <div className="w-20 h-20 bg-gradient-to-br from-primary-200 to-mint-200 rounded-lg flex items-center justify-center flex-shrink-0">
                        {item.product.image ? (
                          <img
                            src={item.product.image}
                            alt={item.product.name}
                            className="w-full h-full object-cover rounded-lg"
                          />
                        ) : (
                          <ShoppingBag className="w-8 h-8 text-primary-600" />
                        )}
                      </div>

                      {/* Product Info */}
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-semibold text-gray-900 truncate">
                          {item.product.name}
                        </h3>
                        <p className="text-gray-600 text-sm mb-2">
                          {item.product.description}
                        </p>
                        
                        {/* Custom Options */}
                        {item.customOptions && (
                          <div className="flex flex-wrap gap-2 mb-2">
                            {Object.entries(item.customOptions).map(([key, value]) => (
                              <span
                                key={key}
                                className="badge badge-primary text-xs"
                              >
                                {key}: {value}
                              </span>
                            ))}
                          </div>
                        )}
                        
                        <p className="text-primary-600 font-semibold">
                          {item.price.toLocaleString()} ₽
                        </p>
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleQuantityChange(
                            item.product._id, 
                            item.quantity - 1, 
                            item.customOptions
                          )}
                          className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 hover:text-gray-800"
                        >
                          -
                        </button>
                        <span className="w-12 text-center font-medium text-gray-900">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleQuantityChange(
                            item.product._id, 
                            item.quantity + 1, 
                            item.customOptions
                          )}
                          className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 hover:text-gray-800"
                        >
                          +
                        </button>
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => handleRemoveItem(
                          item.product._id, 
                          item.customOptions
                        )}
                        className="text-red-500 hover:text-red-700 p-2"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-soft p-6 sticky top-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-6">
                Итого заказа
              </h2>

              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span>Товары ({getCartCount()}):</span>
                  <span>{getCartTotal().toLocaleString()} ₽</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Доставка:</span>
                  <span>Бесплатно</span>
                </div>
                <div className="border-t border-gray-200 pt-4">
                  <div className="flex justify-between text-xl font-bold text-gray-900">
                    <span>Итого:</span>
                    <span>{getCartTotal().toLocaleString()} ₽</span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                className="w-full btn btn-primary btn-lg"
              >
                Оформить заказ
              </button>

              <Link
                to="/"
                className="w-full btn btn-outline btn-md mt-4 inline-flex items-center justify-center"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Продолжить покупки
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
