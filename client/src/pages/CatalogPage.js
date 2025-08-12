import React from 'react';
import { motion } from 'framer-motion';

const CatalogPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-mint-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-4">
            Каталог товаров
          </h1>
          <p className="text-xl text-gray-600">
            Здесь будет каталог с фильтрами и пагинацией
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default CatalogPage;
