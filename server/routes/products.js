const express = require('express');
const { body, validationResult } = require('express-validator');
const Product = require('../models/Product');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Получение всех товаров с фильтрацией и пагинацией
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      minPrice,
      maxPrice,
      color,
      scent,
      search,
      featured,
      sort = 'createdAt'
    } = req.query;

    const filter = {};

    // Фильтры
    if (category) filter.category = category;
    if (featured === 'true') filter.featured = true;
    if (color) filter.colors = { $in: [color] };
    if (scent) filter.scents = { $in: [scent] };
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (search) {
      filter.$text = { $search: search };
    }

    // Сортировка
    let sortOption = {};
    switch (sort) {
      case 'price_asc':
        sortOption = { price: 1 };
        break;
      case 'price_desc':
        sortOption = { price: -1 };
        break;
      case 'name':
        sortOption = { name: 1 };
        break;
      case 'rating':
        sortOption = { 'rating.average': -1 };
        break;
      default:
        sortOption = { createdAt: -1 };
    }

    const skip = (Number(page) - 1) * Number(limit);
    
    const products = await Product.find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(Number(limit));

    const total = await Product.countDocuments(filter);

    res.json({
      products,
      pagination: {
        currentPage: Number(page),
        totalPages: Math.ceil(total / Number(limit)),
        totalProducts: total,
        hasNext: skip + products.length < total,
        hasPrev: Number(page) > 1
      }
    });
  } catch (error) {
    console.error('Ошибка получения товаров:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Получение одного товара по ID
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({ message: 'Товар не найден' });
    }

    res.json(product);
  } catch (error) {
    console.error('Ошибка получения товара:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Получение популярных товаров
router.get('/featured/popular', async (req, res) => {
  try {
    const products = await Product.find({ featured: true })
      .sort({ 'rating.average': -1, 'rating.count': -1 })
      .limit(6);

    res.json(products);
  } catch (error) {
    console.error('Ошибка получения популярных товаров:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Создание нового товара (только для админов)
router.post('/', authenticateToken, requireAdmin, [
  body('name').trim().isLength({ min: 2 }),
  body('description').trim().isLength({ min: 10 }),
  body('price').isFloat({ min: 0 }),
  body('category').isIn(['bombs', 'soap', 'sets']),
  body('images').isArray({ min: 1 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Ошибка валидации',
        errors: errors.array() 
      });
    }

    const product = new Product(req.body);
    await product.save();

    res.status(201).json({
      message: 'Товар успешно создан',
      product
    });
  } catch (error) {
    console.error('Ошибка создания товара:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Обновление товара (только для админов)
router.put('/:id', authenticateToken, requireAdmin, [
  body('name').optional().trim().isLength({ min: 2 }),
  body('description').optional().trim().isLength({ min: 10 }),
  body('price').optional().isFloat({ min: 0 }),
  body('category').optional().isIn(['bombs', 'soap', 'sets'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Ошибка валидации',
        errors: errors.array() 
      });
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({ message: 'Товар не найден' });
    }

    res.json({
      message: 'Товар успешно обновлён',
      product
    });
  } catch (error) {
    console.error('Ошибка обновления товара:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Удаление товара (только для админов)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Товар не найден' });
    }

    res.json({ message: 'Товар успешно удалён' });
  } catch (error) {
    console.error('Ошибка удаления товара:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Получение фильтров для каталога
router.get('/filters/options', async (req, res) => {
  try {
    const [categories, colors, scents] = await Promise.all([
      Product.distinct('category'),
      Product.distinct('colors'),
      Product.distinct('scents')
    ]);

    res.json({
      categories,
      colors: colors.filter(Boolean),
      scents: scents.filter(Boolean)
    });
  } catch (error) {
    console.error('Ошибка получения фильтров:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

module.exports = router;
