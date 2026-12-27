const Order = require('../models/Order');
const Product = require('../models/Product');
const Category = require('../models/Category');

async function getDashboardStats(req, res, next) {
  try {
    const [products, categoriesCount, orders] = await Promise.all([
      Product.find().populate('category', 'name'),
      Category.countDocuments(),
      Order.find().sort({ createdAt: -1 }),
    ]);

    const lowStockProducts = products.filter((p) => p.stock <= p.lowStockThreshold);
    const inventoryValue = products.reduce((sum, p) => sum + p.price * p.stock, 0);
    const revenue = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.totalAmount, 0);

    res.json({
      stats: {
        totalProducts: products.length,
        totalCategories: categoriesCount,
        totalOrders: orders.length,
        lowStockCount: lowStockProducts.length,
        inventoryValue,
        revenue,
      },
      lowStockProducts: lowStockProducts.slice(0, 6),
      recentOrders: orders.slice(0, 5),
    });
  } catch (err) {
    next(err);
  }
}

async function getOrders(req, res, next) {
  try {
    const { status = 'All' } = req.query;
    const filter = status && status !== 'All' ? { status } : {};
    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.json({ count: orders.length, orders });
  } catch (err) {
    next(err);
  }
}

async function createOrder(req, res, next) {
  try {
    const { customerName, customerEmail, items, notes } = req.body;
    if (!customerName || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Customer name and at least one item are required' });
    }

    const orderItems = [];
    let totalAmount = 0;
    const stockUpdates = [];

    for (const item of items) {
      const qty = Number(item.quantity);
      if (!item.productId || !Number.isInteger(qty) || qty < 1) {
        return res.status(400).json({ message: 'Each item must have a valid product and positive quantity' });
      }

      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ message: 'One of the selected products does not exist' });
      }

      if (product.stock < qty) {
        return res.status(400).json({
          message: `Insufficient stock for ${product.name}. Available: ${product.stock}`,
        });
      }

      const lineTotal = product.price * qty;
      totalAmount += lineTotal;
      orderItems.push({
        product: product._id,
        productName: product.name,
        quantity: qty,
        unitPrice: product.price,
        lineTotal,
      });
      stockUpdates.push({ product, qty });
    }

    for (const update of stockUpdates) {
      update.product.stock -= update.qty;
      await update.product.save();
    }

    const orderNumber = `ORD-${Date.now().toString().slice(-6)}`;
    const order = await Order.create({
      orderNumber,
      customerName: customerName.trim(),
      customerEmail: customerEmail ? customerEmail.trim() : '',
      items: orderItems,
      totalAmount,
      status: 'Pending',
      notes: notes || '',
    });

    res.status(201).json({ message: 'Order created and stock updated', order });
  } catch (err) {
    next(err);
  }
}

async function updateOrderStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (!['Pending', 'Completed', 'Cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid order status' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const prevStatus = order.status;
    if (prevStatus === status) {
      return res.json({ message: 'Order status unchanged', order });
    }

    // Restore stock when moving to Cancelled
    if (status === 'Cancelled' && prevStatus !== 'Cancelled') {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
      }
    }

    order.status = status;
    await order.save();
    res.json({ message: `Order marked as ${status}`, order });
  } catch (err) {
    next(err);
  }
}

module.exports = { getDashboardStats, getOrders, createOrder, updateOrderStatus };
