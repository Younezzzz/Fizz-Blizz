import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, 
  ArrowRight, 
  Sparkles, 
  ShoppingCart,
  Palette,
  Heart,
  Box,
  Star,
  Flower,
  Zap
} from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import toast from 'react-hot-toast';

const ConstructorPage = () => {
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const [config, setConfig] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState({
    shape: 'sphere',
    color: 'pink',
    scent: 'vanilla',
    extras: []
  });
  const [price, setPrice] = useState(0);
  const [loading, setLoading] = useState(true);
  const [previewSvg, setPreviewSvg] = useState('');

  const steps = [
    { id: 1, name: 'Форма', icon: Box },
    { id: 2, name: 'Цвет', icon: Palette },
    { id: 3, name: 'Аромат', icon: Sparkles },
    { id: 4, name: 'Дополнения', icon: Zap }
  ];

  useEffect(() => {
    fetchConfig();
  }, []);

  useEffect(() => {
    if (config) {
      calculatePrice();
      generatePreview();
    }
  }, [selectedOptions, config]);

  const fetchConfig = async () => {
    try {
      const response = await axios.get('/api/constructor/config');
      setConfig(response.data);
      setPrice(response.data.basePrice);
    } catch (error) {
      console.error('Ошибка загрузки конфигурации:', error);
      toast.error('Ошибка загрузки конструктора');
    } finally {
      setLoading(false);
    }
  };

  const calculatePrice = async () => {
    try {
      const response = await axios.post('/api/constructor/calculate-price', selectedOptions);
      setPrice(response.data.totalPrice);
    } catch (error) {
      console.error('Ошибка расчета цены:', error);
    }
  };

  const generatePreview = async () => {
    try {
      const response = await axios.post('/api/constructor/preview', {
        shape: selectedOptions.shape,
        color: selectedOptions.color,
        extras: selectedOptions.extras
      });
      setPreviewSvg(response.data.svg);
    } catch (error) {
      console.error('Ошибка генерации превью:', error);
    }
  };

  const handleOptionSelect = (type, value) => {
    setSelectedOptions(prev => ({
      ...prev,
      [type]: value
    }));
  };

  const handleExtraToggle = (extraId) => {
    setSelectedOptions(prev => ({
      ...prev,
      extras: prev.extras.includes(extraId)
        ? prev.extras.filter(id => id !== extraId)
        : [...prev.extras, extraId]
    }));
  };

  const handleCreateBomb = async () => {
    if (!isAuthenticated) {
      toast.error('Необходимо войти в систему для создания кастомной бомбочки');
      return;
    }

    try {
      const response = await axios.post('/api/constructor/create', {
        ...selectedOptions,
        quantity: 1
      });

      const { product, cartItem } = response.data;
      addToCart(product, 1, cartItem.customOptions);
      
      toast.success('Кастомная бомбочка добавлена в корзину!');
    } catch (error) {
      console.error('Ошибка создания бомбочки:', error);
      toast.error('Ошибка создания бомбочки');
    }
  };

  const nextStep = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (!config) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Ошибка загрузки конструктора</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-mint-50 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-4">
            Конструктор бомбочек
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Создайте свою уникальную бомбочку для ванны. Выберите форму, цвет, аромат и дополнения.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Constructor Panel */}
          <div className="bg-white rounded-2xl shadow-soft p-8">
            {/* Progress Steps */}
            <div className="flex items-center justify-between mb-8">
              {steps.map((step, index) => (
                <div key={step.id} className="flex items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      currentStep >= step.id
                        ? 'bg-primary-500 text-white'
                        : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    <step.icon className="w-5 h-5" />
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={`w-16 h-1 mx-2 ${
                        currentStep > step.id ? 'bg-primary-500' : 'bg-gray-200'
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>

            {/* Step Content */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                {/* Step 1: Shape */}
                {currentStep === 1 && (
                  <div>
                    <h3 className="text-2xl font-semibold text-gray-900 mb-6">Выберите форму</h3>
                    <div className="grid grid-cols-2 gap-4">
                      {config.shapes.map((shape) => (
                        <button
                          key={shape.id}
                          onClick={() => handleOptionSelect('shape', shape.id)}
                          className={`p-4 rounded-xl border-2 transition-all ${
                            selectedOptions.shape === shape.id
                              ? 'border-primary-500 bg-primary-50'
                              : 'border-gray-200 hover:border-primary-300'
                          }`}
                        >
                          <div className="text-center">
                            <div className="w-16 h-16 mx-auto mb-3 bg-gradient-to-br from-primary-200 to-mint-200 rounded-full flex items-center justify-center">
                                              {shape.id === 'sphere' && <Box className="w-8 h-8 text-primary-600" />}
                {shape.id === 'heart' && <Heart className="w-8 h-8 text-primary-600" />}
                {shape.id === 'cube' && <Box className="w-8 h-8 text-primary-600" />}
                              {shape.id === 'star' && <Star className="w-8 h-8 text-primary-600" />}
                              {shape.id === 'flower' && <Flower className="w-8 h-8 text-primary-600" />}
                            </div>
                            <h4 className="font-medium text-gray-900">{shape.name}</h4>
                            {shape.price > 0 && (
                              <p className="text-sm text-gray-600">+{shape.price} ₽</p>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Step 2: Color */}
                {currentStep === 2 && (
                  <div>
                    <h3 className="text-2xl font-semibold text-gray-900 mb-6">Выберите цвет</h3>
                    <div className="grid grid-cols-3 gap-4">
                      {config.colors.map((color) => (
                        <button
                          key={color.id}
                          onClick={() => handleOptionSelect('color', color.id)}
                          className={`p-4 rounded-xl border-2 transition-all ${
                            selectedOptions.color === color.id
                              ? 'border-primary-500 bg-primary-50'
                              : 'border-gray-200 hover:border-primary-300'
                          }`}
                        >
                          <div className="text-center">
                            <div
                              className="w-16 h-16 mx-auto mb-3 rounded-full border-2 border-gray-200"
                              style={{
                                background: color.hex.includes('gradient') 
                                  ? color.hex 
                                  : color.hex
                              }}
                            />
                            <h4 className="font-medium text-gray-900">{color.name}</h4>
                            {color.price > 0 && (
                              <p className="text-sm text-gray-600">+{color.price} ₽</p>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Step 3: Scent */}
                {currentStep === 3 && (
                  <div>
                    <h3 className="text-2xl font-semibold text-gray-900 mb-6">Выберите аромат</h3>
                    <div className="grid grid-cols-2 gap-4">
                      {config.scents.map((scent) => (
                        <button
                          key={scent.id}
                          onClick={() => handleOptionSelect('scent', scent.id)}
                          className={`p-4 rounded-xl border-2 transition-all ${
                            selectedOptions.scent === scent.id
                              ? 'border-primary-500 bg-primary-50'
                              : 'border-gray-200 hover:border-primary-300'
                          }`}
                        >
                          <div className="text-center">
                            <div className="w-16 h-16 mx-auto mb-3 bg-gradient-to-br from-mint-200 to-primary-200 rounded-full flex items-center justify-center">
                              <Sparkles className="w-8 h-8 text-mint-600" />
                            </div>
                            <h4 className="font-medium text-gray-900">{scent.name}</h4>
                            {scent.price > 0 && (
                              <p className="text-sm text-gray-600">+{scent.price} ₽</p>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Step 4: Extras */}
                {currentStep === 4 && (
                  <div>
                    <h3 className="text-2xl font-semibold text-gray-900 mb-6">Дополнения</h3>
                    <div className="grid grid-cols-2 gap-4">
                      {config.extras.map((extra) => (
                        <button
                          key={extra.id}
                          onClick={() => handleExtraToggle(extra.id)}
                          className={`p-4 rounded-xl border-2 transition-all ${
                            selectedOptions.extras.includes(extra.id)
                              ? 'border-primary-500 bg-primary-50'
                              : 'border-gray-200 hover:border-primary-300'
                          }`}
                        >
                          <div className="text-center">
                            <div className="w-16 h-16 mx-auto mb-3 bg-gradient-to-br from-cream-200 to-mint-200 rounded-full flex items-center justify-center">
                              <Zap className="w-8 h-8 text-cream-600" />
                            </div>
                            <h4 className="font-medium text-gray-900">{extra.name}</h4>
                            <p className="text-sm text-gray-600">+{extra.price} ₽</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Navigation */}
            <div className="flex justify-between mt-8">
              <button
                onClick={prevStep}
                disabled={currentStep === 1}
                className="btn btn-outline btn-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Назад
              </button>

              {currentStep < 4 ? (
                <button
                  onClick={nextStep}
                  className="btn btn-primary btn-md"
                >
                  Далее
                  <ArrowRight className="w-4 h-4 ml-2" />
                </button>
              ) : (
                <button
                  onClick={handleCreateBomb}
                  className="btn btn-primary btn-md"
                >
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  Добавить в корзину
                </button>
              )}
            </div>
          </div>

          {/* Preview Panel */}
          <div className="bg-white rounded-2xl shadow-soft p-8">
            <h3 className="text-2xl font-semibold text-gray-900 mb-6">Превью</h3>
            
            {/* SVG Preview */}
            <div className="flex justify-center mb-8">
              <div className="w-64 h-64 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl flex items-center justify-center">
                {previewSvg ? (
                  <div 
                    dangerouslySetInnerHTML={{ __html: previewSvg }}
                    className="w-48 h-48"
                  />
                ) : (
                  <div className="text-center text-gray-400">
                    <Sparkles className="w-16 h-16 mx-auto mb-4" />
                    <p>Выберите параметры для превью</p>
                  </div>
                )}
              </div>
            </div>

            {/* Price */}
            <div className="text-center mb-6">
              <p className="text-sm text-gray-600 mb-2">Итоговая цена</p>
              <p className="text-4xl font-bold text-primary-600">
                {price.toLocaleString()} ₽
              </p>
            </div>

            {/* Selected Options Summary */}
            <div className="space-y-4">
              <h4 className="font-semibold text-gray-900">Выбранные параметры:</h4>
              
              {config.shapes.find(s => s.id === selectedOptions.shape) && (
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-700">Форма:</span>
                  <span className="font-medium">
                    {config.shapes.find(s => s.id === selectedOptions.shape)?.name}
                  </span>
                </div>
              )}

              {config.colors.find(c => c.id === selectedOptions.color) && (
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-700">Цвет:</span>
                  <span className="font-medium">
                    {config.colors.find(c => c.id === selectedOptions.color)?.name}
                  </span>
                </div>
              )}

              {config.scents.find(s => s.id === selectedOptions.scent) && (
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-700">Аромат:</span>
                  <span className="font-medium">
                    {config.scents.find(s => s.id === selectedOptions.scent)?.name}
                  </span>
                </div>
              )}

              {selectedOptions.extras.length > 0 && (
                <div className="p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-700 block mb-2">Дополнения:</span>
                  <div className="flex flex-wrap gap-2">
                    {selectedOptions.extras.map(extraId => {
                      const extra = config.extras.find(e => e.id === extraId);
                      return extra ? (
                        <span key={extraId} className="badge badge-mint">
                          {extra.name}
                        </span>
                      ) : null;
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConstructorPage;
