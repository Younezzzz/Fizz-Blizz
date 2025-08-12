import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, ShoppingCart, Heart } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';

const ProductCard = ({ product }) => {
  const { addToCart, isInCart } = useCart();

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
  };

  const isProductInCart = isInCart(product._id);

  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="group bg-white rounded-2xl shadow-soft hover:shadow-glow transition-all duration-300 overflow-hidden border border-gray-100"
    >
      <Link to={`/product/${product._id}`} className="block">
        {/* Image */}
        <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-primary-50 to-mint-50">
          <div className="w-full h-full flex items-center justify-center">
            <div className="w-32 h-32 bg-gradient-to-br from-primary-200 to-mint-200 rounded-full flex items-center justify-center">
              <span className="text-2xl font-bold text-primary-600">
                {product.name.charAt(0)}
              </span>
            </div>
          </div>
          
          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            {product.featured && (
              <span className="badge badge-primary">
                Популярное
              </span>
            )}
            {product.isCustom && (
              <span className="badge badge-mint">
                Кастомное
              </span>
            )}
          </div>

          {/* Quick Actions */}
          <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
            <button className="w-8 h-8 bg-white rounded-full shadow-md flex items-center justify-center hover:bg-primary-50 transition-colors">
              <Heart className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Category */}
          <div className="mb-2">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
              {product.category === 'bombs' && 'Бомбочки'}
              {product.category === 'soap' && 'Мыло'}
              {product.category === 'sets' && 'Наборы'}
            </span>
          </div>

          {/* Title */}
          <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-primary-600 transition-colors">
            {product.name}
          </h3>

          {/* Description */}
          <p className="text-gray-600 text-sm mb-4 line-clamp-2">
            {product.description}
          </p>

          {/* Rating */}
          {product.rating && (
            <div className="flex items-center mb-4">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.floor(product.rating.average)
                        ? 'text-yellow-400 fill-current'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm text-gray-600 ml-2">
                ({product.rating.count})
              </span>
            </div>
          )}

          {/* Price and Actions */}
          <div className="flex items-center justify-between">
            <div className="flex items-baseline space-x-2">
              <span className="text-2xl font-bold text-gray-900">
                {product.price.toLocaleString()} ₽
              </span>
              {product.weight && (
                <span className="text-sm text-gray-500">
                  {product.weight}г
                </span>
              )}
            </div>

            <button
              onClick={handleAddToCart}
              disabled={isProductInCart}
              className={`btn btn-sm ${
                isProductInCart
                  ? 'btn-outline text-green-600 border-green-600'
                  : 'btn-primary'
              }`}
            >
              <ShoppingCart className="w-4 h-4" />
              {isProductInCart ? 'В корзине' : 'В корзину'}
            </button>
          </div>

          {/* Stock Status */}
          {!product.inStock && (
            <div className="mt-3">
              <span className="text-sm text-red-600 font-medium">
                Нет в наличии
              </span>
            </div>
          )}
        </div>
      </Link>
    </motion.div>
  );
};

export default ProductCard;
