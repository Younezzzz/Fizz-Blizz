const express = require('express');
const { body, validationResult } = require('express-validator');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Получение всех заказов пользователя
router.get('/my-orders', authenticateToken, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate('items.product', 'name images price')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    console.error('Ошибка получения заказов:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Получение всех заказов (для админов)
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const filter = {};
    
    if (status) filter.status = status;

    const skip = (Number(page) - 1) * Number(limit);
    
    const orders = await Order.find(filter)
      .populate('user', 'name email')
      .populate('items.product', 'name images price')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Order.countDocuments(filter);

    res.json({
      orders,
      pagination: {
        currentPage: Number(page),
        totalPages: Math.ceil(total / Number(limit)),
        totalOrders: total
      }
    });
  } catch (error) {
    console.error('Ошибка получения заказов:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Получение одного заказа
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email phone address')
      .populate('items.product', 'name images price description');

    if (!order) {
      return res.status(404).json({ message: 'Заказ не найден' });
    }

    // Проверка доступа (пользователь может видеть только свои заказы, админ - все)
    if (req.user.role !== 'admin' && order.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Доступ запрещён' });
    }

    res.json(order);
  } catch (error) {
    console.error('Ошибка получения заказа:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Создание нового заказа
router.post('/', authenticateToken, [
  body('items').isArray({ min: 1 }),
  body('items.*.product').isMongoId(),
  body('items.*.quantity').isInt({ min: 1 }),
  body('shippingAddress.street').trim().isLength({ min: 5 }),
  body('shippingAddress.city').trim().isLength({ min: 2 }),
  body('shippingAddress.postalCode').trim().isLength({ min: 5 }),
  body('shippingAddress.phone').trim().isLength({ min: 10 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Ошибка валидации',
        errors: errors.array() 
      });
    }

    const { items, shippingAddress, paymentMethod, notes } = req.body;

    // Проверка товаров и расчет общей суммы
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.product);
      
      if (!product) {
        return res.status(400).json({ message: `Товар с ID ${item.product} не найден` });
      }

      if (!product.inStock || product.stockQuantity < item.quantity) {
        return res.status(400).json({ 
          message: `Товар "${product.name}" недоступен в нужном количестве` 
        });
      }

      const itemTotal = product.price * item.quantity;
      totalAmount += itemTotal;

      orderItems.push({
        product: product._id,
        quantity: item.quantity,
        price: product.price,
        customOptions: item.customOptions || {}
      });

      // Обновление количества товара
      await Product.findByIdAndUpdate(product._id, {
        $inc: { stockQuantity: -item.quantity }
      });
    }

    // Создание заказа
    const order = new Order({
      user: req.user._id,
      items: orderItems,
      totalAmount,
      shippingAddress,
      paymentMethod: paymentMethod || 'card',
      notes
    });

    await order.save();

    // Получение заказа с заполненными данными
    const populatedOrder = await Order.findById(order._id)
      .populate('items.product', 'name images price')
      .populate('user', 'name email');

    res.status(201).json({
      message: 'Заказ успешно создан',
      order: populatedOrder
    });
  } catch (error) {
    console.error('Ошибка создания заказа:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Обновление статуса заказа (только для админов)
router.patch('/:id/status', authenticateToken, requireAdmin, [
  body('status').isIn(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']),
  body('trackingNumber').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Ошибка валидации',
        errors: errors.array() 
      });
    }

    const { status, trackingNumber } = req.body;
    const updateData = { status };

    if (trackingNumber) {
      updateData.trackingNumber = trackingNumber;
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    ).populate('user', 'name email')
     .populate('items.product', 'name images price');

    if (!order) {
      return res.status(404).json({ message: 'Заказ не найден' });
    }

    res.json({
      message: 'Статус заказа обновлён',
      order
    });
  } catch (error) {
    console.error('Ошибка обновления статуса заказа:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Повтор заказа
router.post('/:id/reorder', authenticateToken, async (req, res) => {
  try {
    const originalOrder = await Order.findById(req.params.id)
      .populate('items.product');

    if (!originalOrder) {
      return res.status(404).json({ message: 'Заказ не найден' });
    }

    // Проверка доступа
    if (req.user.role !== 'admin' && originalOrder.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Доступ запрещён' });
    }

    // Создание нового заказа с теми же товарами
    const newOrder = new Order({
      user: req.user._id,
      items: originalOrder.items,
      totalAmount: originalOrder.totalAmount,
      shippingAddress: req.user.address || originalOrder.shippingAddress,
      paymentMethod: 'card',
      notes: 'Повтор заказа'
    });

    await newOrder.save();

    const populatedOrder = await Order.findById(newOrder._id)
      .populate('items.product', 'name images price')
      .populate('user', 'name email');

    res.status(201).json({
      message: 'Заказ повторён',
      order: populatedOrder
    });
  } catch (error) {
    console.error('Ошибка повторного заказа:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Получение статистики заказов (для админов)
router.get('/stats/overview', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const [totalOrders, totalRevenue, pendingOrders, todayOrders] = await Promise.all([
      Order.countDocuments(),
      Order.aggregate([
        { $match: { status: { $in: ['delivered', 'shipped'] } } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]),
      Order.countDocuments({ status: 'pending' }),
      Order.countDocuments({
        createdAt: {
          $gte: new Date(new Date().setHours(0, 0, 0, 0))
        }
      })
    ]);

    res.json({
      totalOrders,
      totalRevenue: totalRevenue[0]?.total || 0,
      pendingOrders,
      todayOrders
    });
  } catch (error) {
    console.error('Ошибка получения статистики:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

module.exports = router;
