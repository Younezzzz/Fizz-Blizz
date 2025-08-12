import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowRight, 
  Star, 
  ShoppingCart, 
  Sparkles,
  Heart,
  Bath,
  Package
} from 'lucide-react';
import axios from 'axios';
import ProductCard from '../components/Products/ProductCard';

const HomePage = () => {
  const [popularProducts, setPopularProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPopularProducts = async () => {
      try {
        const response = await axios.get('/api/products/featured/popular');
        setPopularProducts(response.data);
      } catch (error) {
        console.error('Ошибка загрузки популярных товаров:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPopularProducts();
  }, []);

  const categories = [
    {
      name: 'Бомбочки',
      description: 'Уникальные бомбочки для ванны',
      icon: Bath,
      href: '/catalog?category=bombs',
      color: 'from-pink-500 to-rose-500'
    },
    {
      name: 'Мыло',
      description: 'Натуральное мыло ручной работы',
      icon: Sparkles,
      href: '/catalog?category=soap',
      color: 'from-mint-500 to-emerald-500'
    },
    {
      name: 'Наборы',
      description: 'Готовые наборы для спа',
      icon: Package,
      href: '/catalog?category=sets',
      color: 'from-cream-500 to-amber-500'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-50 via-white to-mint-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h1 className="text-4xl md:text-6xl font-display font-bold text-gray-900 mb-6">
                Создайте свою{' '}
                <span className="gradient-text">уникальную</span>{' '}
                бомбочку для ванны
              </h1>
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                Погрузитесь в мир релаксации с нашими бомбочками для ванны и мылом ручной работы. 
                Создайте свою идеальную бомбочку в нашем конструкторе!
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/constructor"
                  className="btn btn-primary btn-lg group"
                >
                  Создать бомбочку
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  to="/catalog"
                  className="btn btn-outline btn-lg"
                >
                  Смотреть каталог
                </Link>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <div className="relative z-10">
                <div className="w-full h-96 bg-gradient-to-br from-primary-200 to-mint-200 rounded-2xl flex items-center justify-center">
                  <div className="text-center">
                    <Sparkles className="w-24 h-24 text-primary-500 mx-auto mb-4 animate-float" />
                    <p className="text-lg text-primary-700 font-medium">
                      Создайте свою идеальную бомбочку
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Floating elements */}
              <div className="absolute top-10 left-10 w-20 h-20 bg-mint-200 rounded-full opacity-60 animate-bounce-gentle"></div>
              <div className="absolute bottom-10 right-10 w-16 h-16 bg-primary-200 rounded-full opacity-60 animate-bounce-gentle" style={{ animationDelay: '1s' }}></div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-display font-bold text-gray-900 mb-4">
              Наши категории
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Выберите то, что подходит именно вам
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {categories.map((category, index) => (
              <motion.div
                key={category.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Link
                  to={category.href}
                  className="group block bg-white rounded-2xl p-8 shadow-soft hover:shadow-glow transition-all duration-300 border border-gray-100"
                >
                  <div className={`w-16 h-16 bg-gradient-to-r ${category.color} rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                    <category.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {category.name}
                  </h3>
                  <p className="text-gray-600 mb-4">
                    {category.description}
                  </p>
                  <div className="flex items-center text-primary-600 font-medium group-hover:translate-x-2 transition-transform">
                    Перейти
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Products Section */}
      <section className="py-20 bg-gradient-to-br from-mint-50 to-primary-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-display font-bold text-gray-900 mb-4">
              Популярные товары
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Наши самые любимые бомбочки и мыло
            </p>
          </motion.div>

          {loading ? (
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {popularProducts.map((product, index) => (
                <motion.div
                  key={product._id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            viewport={{ once: true }}
            className="text-center mt-12"
          >
            <Link
              to="/catalog"
              className="btn btn-primary btn-lg group"
            >
              Смотреть все товары
              <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-display font-bold text-gray-900 mb-6">
                О нас
              </h2>
              <p className="text-lg text-gray-600 mb-6 leading-relaxed">
                Fizz&Blizz — это мастерская, где создаются уникальные бомбочки для ванны и мыло ручной работы. 
                Мы верим, что каждый заслуживает моментов настоящего релакса и удовольствия.
              </p>
              <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                Наша миссия — создавать продукты, которые не только радуют глаз, но и заботятся о вашей коже, 
                используя только натуральные ингредиенты и проверенные рецепты.
              </p>
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-2">
                  <Star className="w-5 h-5 text-yellow-500 fill-current" />
                  <span className="text-gray-700 font-medium">4.9/5</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Heart className="w-5 h-5 text-red-500 fill-current" />
                  <span className="text-gray-700 font-medium">1000+ довольных клиентов</span>
                </div>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="bg-gradient-to-br from-primary-100 to-mint-100 rounded-2xl p-8">
                <div className="grid grid-cols-2 gap-6">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-primary-500 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Sparkles className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">Уникальность</h3>
                    <p className="text-gray-600 text-sm">Каждый продукт создается вручную</p>
                  </div>
                  <div className="text-center">
                    <div className="w-16 h-16 bg-mint-500 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Heart className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">Качество</h3>
                    <p className="text-gray-600 text-sm">Только натуральные ингредиенты</p>
                  </div>
                  <div className="text-center">
                    <div className="w-16 h-16 bg-cream-500 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Bath className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">Релаксация</h3>
                    <p className="text-gray-600 text-sm">Моменты настоящего отдыха</p>
                  </div>
                  <div className="text-center">
                    <div className="w-16 h-16 bg-primary-500 rounded-full flex items-center justify-center mx-auto mb-4">
                      <ShoppingCart className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">Доставка</h3>
                    <p className="text-gray-600 text-sm">Быстрая доставка по всей России</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
