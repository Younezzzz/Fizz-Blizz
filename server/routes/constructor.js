const express = require('express');
const { body, validationResult } = require('express-validator');
const Product = require('../models/Product');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Конфигурация конструктора
const CONSTRUCTOR_CONFIG = {
  shapes: [
    { id: 'sphere', name: 'Сфера', price: 0 },
    { id: 'heart', name: 'Сердце', price: 50 },
    { id: 'cube', name: 'Куб', price: 30 },
    { id: 'star', name: 'Звезда', price: 80 },
    { id: 'flower', name: 'Цветок', price: 100 }
  ],
  colors: [
    { id: 'pink', name: 'Розовый', hex: '#FCE7F3', price: 0 },
    { id: 'mint', name: 'Мятный', hex: '#D1FAE5', price: 0 },
    { id: 'lavender', name: 'Лавандовый', hex: '#E0E7FF', price: 0 },
    { id: 'yellow', name: 'Жёлтый', hex: '#FEF3C7', price: 0 },
    { id: 'blue', name: 'Голубой', hex: '#DBEAFE', price: 0 },
    { id: 'purple', name: 'Фиолетовый', hex: '#F3E8FF', price: 20 },
    { id: 'gold', name: 'Золотой', hex: '#FEF3C7', price: 50 },
    { id: 'rainbow', name: 'Радужный', hex: 'linear-gradient(45deg, #ff0000, #ff8000, #ffff00, #80ff00, #00ff00, #00ff80, #00ffff, #0080ff, #0000ff, #8000ff, #ff00ff, #ff0080)', price: 100 }
  ],
  scents: [
    { id: 'vanilla', name: 'Ваниль', price: 0 },
    { id: 'lavender', name: 'Лаванда', price: 0 },
    { id: 'citrus', name: 'Цитрус', price: 0 },
    { id: 'rose', name: 'Роза', price: 20 },
    { id: 'jasmine', name: 'Жасмин', price: 30 },
    { id: 'coconut', name: 'Кокос', price: 25 },
    { id: 'chocolate', name: 'Шоколад', price: 40 },
    { id: 'mint', name: 'Мята', price: 15 },
    { id: 'strawberry', name: 'Клубника', price: 20 },
    { id: 'ocean', name: 'Океан', price: 35 }
  ],
  extras: [
    { id: 'flowers', name: 'Сухоцветы', price: 50 },
    { id: 'glitter', name: 'Блёстки', price: 30 },
    { id: 'pearls', name: 'Жемчужная пудра', price: 60 },
    { id: 'herbs', name: 'Травы', price: 40 },
    { id: 'oils', name: 'Эфирные масла', price: 80 },
    { id: 'salt', name: 'Морская соль', price: 25 }
  ],
  basePrice: 200
};

// Получение конфигурации конструктора
router.get('/config', (req, res) => {
  res.json(CONSTRUCTOR_CONFIG);
});

// Расчет цены кастомной бомбочки
router.post('/calculate-price', [
  body('shape').isString(),
  body('color').isString(),
  body('scent').isString(),
  body('extras').isArray()
], (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Ошибка валидации',
        errors: errors.array() 
      });
    }

    const { shape, color, scent, extras = [] } = req.body;

    // Находим выбранные опции
    const selectedShape = CONSTRUCTOR_CONFIG.shapes.find(s => s.id === shape);
    const selectedColor = CONSTRUCTOR_CONFIG.colors.find(c => c.id === color);
    const selectedScent = CONSTRUCTOR_CONFIG.scents.find(s => s.id === scent);
    const selectedExtras = CONSTRUCTOR_CONFIG.extras.filter(e => extras.includes(e.id));

    if (!selectedShape || !selectedColor || !selectedScent) {
      return res.status(400).json({ message: 'Неверные параметры конструктора' });
    }

    // Расчет цены
    let totalPrice = CONSTRUCTOR_CONFIG.basePrice;
    totalPrice += selectedShape.price;
    totalPrice += selectedColor.price;
    totalPrice += selectedScent.price;
    totalPrice += selectedExtras.reduce((sum, extra) => sum + extra.price, 0);

    // Формируем детализацию
    const breakdown = {
      base: CONSTRUCTOR_CONFIG.basePrice,
      shape: selectedShape.price,
      color: selectedColor.price,
      scent: selectedScent.price,
      extras: selectedExtras.reduce((sum, extra) => sum + extra.price, 0)
    };

    res.json({
      totalPrice,
      breakdown,
      selectedOptions: {
        shape: selectedShape,
        color: selectedColor,
        scent: selectedScent,
        extras: selectedExtras
      }
    });
  } catch (error) {
    console.error('Ошибка расчета цены:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Создание кастомной бомбочки и добавление в корзину
router.post('/create', authenticateToken, [
  body('shape').isString(),
  body('color').isString(),
  body('scent').isString(),
  body('extras').isArray(),
  body('quantity').isInt({ min: 1, max: 10 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Ошибка валидации',
        errors: errors.array() 
      });
    }

    const { shape, color, scent, extras = [], quantity = 1 } = req.body;

    // Находим выбранные опции
    const selectedShape = CONSTRUCTOR_CONFIG.shapes.find(s => s.id === shape);
    const selectedColor = CONSTRUCTOR_CONFIG.colors.find(c => c.id === color);
    const selectedScent = CONSTRUCTOR_CONFIG.scents.find(s => s.id === scent);
    const selectedExtras = CONSTRUCTOR_CONFIG.extras.filter(e => extras.includes(e.id));

    if (!selectedShape || !selectedColor || !selectedScent) {
      return res.status(400).json({ message: 'Неверные параметры конструктора' });
    }

    // Расчет цены
    let totalPrice = CONSTRUCTOR_CONFIG.basePrice;
    totalPrice += selectedShape.price;
    totalPrice += selectedColor.price;
    totalPrice += selectedScent.price;
    totalPrice += selectedExtras.reduce((sum, extra) => sum + extra.price, 0);

    // Создаем уникальное название
    const extrasNames = selectedExtras.map(e => e.name).join(', ');
    const productName = `Кастомная бомбочка "${selectedScent.name}" (${selectedShape.name}, ${selectedColor.name})${extrasNames ? ` + ${extrasNames}` : ''}`;

    // Создаем описание
    const description = `Уникальная бомбочка для ванны ручной работы. Форма: ${selectedShape.name}. Цвет: ${selectedColor.name}. Аромат: ${selectedScent.name}.${extrasNames ? ` Дополнительно: ${extrasNames}.` : ''}`;

    // Создаем кастомный товар
    const customProduct = new Product({
      name: productName,
      description,
      price: totalPrice,
      category: 'bombs',
      images: ['/images/custom-bomb.jpg'], // Заглушка
      colors: [selectedColor.name],
      scents: [selectedScent.name],
      isCustom: true,
      customOptions: {
        shapes: [selectedShape.id],
        basePrice: CONSTRUCTOR_CONFIG.basePrice,
        colorPrice: selectedColor.price,
        scentPrice: selectedScent.price,
        extrasPrice: selectedExtras.reduce((sum, extra) => sum + extra.price, 0)
      },
      inStock: true,
      stockQuantity: 999, // Кастомные товары всегда в наличии
      featured: false
    });

    await customProduct.save();

    // Возвращаем информацию о созданном товаре
    res.status(201).json({
      message: 'Кастомная бомбочка создана',
      product: customProduct,
      cartItem: {
        product: customProduct._id,
        quantity,
        price: totalPrice,
        customOptions: {
          shape: selectedShape.id,
          color: selectedColor.id,
          scent: selectedScent.id,
          extras: selectedExtras.map(e => e.id)
        }
      }
    });
  } catch (error) {
    console.error('Ошибка создания кастомной бомбочки:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Получение превью кастомной бомбочки (SVG)
router.post('/preview', [
  body('shape').isString(),
  body('color').isString(),
  body('extras').isArray()
], (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Ошибка валидации',
        errors: errors.array() 
      });
    }

    const { shape, color, extras = [] } = req.body;

    const selectedColor = CONSTRUCTOR_CONFIG.colors.find(c => c.id === color);
    if (!selectedColor) {
      return res.status(400).json({ message: 'Неверный цвет' });
    }

    // Генерируем SVG превью
    let svg = '';
    
    switch (shape) {
      case 'sphere':
        svg = `<svg width="200" height="200" viewBox="0 0 200 200">
          <defs>
            <radialGradient id="sphereGradient">
              <stop offset="0%" style="stop-color:${selectedColor.hex};stop-opacity:1" />
              <stop offset="70%" style="stop-color:${selectedColor.hex};stop-opacity:0.8" />
              <stop offset="100%" style="stop-color:${selectedColor.hex};stop-opacity:0.6" />
            </radialGradient>
          </defs>
          <circle cx="100" cy="100" r="80" fill="url(#sphereGradient)" stroke="#ddd" stroke-width="2"/>
          ${extras.includes('glitter') ? '<circle cx="60" cy="60" r="3" fill="#FFD700" opacity="0.8"/><circle cx="140" cy="80" r="2" fill="#FFD700" opacity="0.8"/><circle cx="90" cy="130" r="2.5" fill="#FFD700" opacity="0.8"/>' : ''}
          ${extras.includes('flowers') ? '<circle cx="70" cy="70" r="8" fill="#FF69B4" opacity="0.7"/><circle cx="130" cy="90" r="6" fill="#FF69B4" opacity="0.7"/>' : ''}
        </svg>`;
        break;
        
      case 'heart':
        svg = `<svg width="200" height="200" viewBox="0 0 200 200">
          <defs>
            <radialGradient id="heartGradient">
              <stop offset="0%" style="stop-color:${selectedColor.hex};stop-opacity:1" />
              <stop offset="100%" style="stop-color:${selectedColor.hex};stop-opacity:0.7" />
            </radialGradient>
          </defs>
          <path d="M100 160 C60 120, 40 80, 100 40 C160 80, 140 120, 100 160" fill="url(#heartGradient)" stroke="#ddd" stroke-width="2"/>
          ${extras.includes('glitter') ? '<circle cx="80" cy="80" r="2" fill="#FFD700" opacity="0.8"/><circle cx="120" cy="90" r="2.5" fill="#FFD700" opacity="0.8"/>' : ''}
        </svg>`;
        break;
        
      case 'cube':
        svg = `<svg width="200" height="200" viewBox="0 0 200 200">
          <defs>
            <linearGradient id="cubeGradient">
              <stop offset="0%" style="stop-color:${selectedColor.hex};stop-opacity:1" />
              <stop offset="100%" style="stop-color:${selectedColor.hex};stop-opacity:0.8" />
            </linearGradient>
          </defs>
          <polygon points="60,120 140,120 140,40 60,40" fill="url(#cubeGradient)" stroke="#ddd" stroke-width="2"/>
          <polygon points="140,40 180,60 180,140 140,120" fill="url(#cubeGradient)" stroke="#ddd" stroke-width="2" opacity="0.7"/>
          ${extras.includes('glitter') ? '<circle cx="80" cy="80" r="2" fill="#FFD700" opacity="0.8"/><circle cx="120" cy="100" r="2.5" fill="#FFD700" opacity="0.8"/>' : ''}
        </svg>`;
        break;
        
      default:
        svg = `<svg width="200" height="200" viewBox="0 0 200 200">
          <circle cx="100" cy="100" r="80" fill="${selectedColor.hex}" stroke="#ddd" stroke-width="2"/>
        </svg>`;
    }

    res.json({ svg });
  } catch (error) {
    console.error('Ошибка генерации превью:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

module.exports = router;
