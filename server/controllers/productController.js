const Product = require('../models/Product');
const Category = require('../models/Category');

async function getProducts(req, res, next) {
  try {
    const { search = '', category = 'All', stockFilter = 'all' } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { sku: regex }, { supplier: regex }];
    }

    if (stockFilter === 'low') {
      filter.$expr = { $lte: ['$stock', '$lowStockThreshold'] };
    } else if (stockFilter === 'out') {
      filter.stock = 0;
    }

    const products = await Product.find(filter)
      .populate('category', 'name')
      .sort({ createdAt: -1 });

    res.json({ count: products.length, products });
  } catch (err) {
    next(err);
  }
}

async function createProduct(req, res, next) {
  try {
    const { name, sku, category, price, stock, lowStockThreshold, supplier } = req.body;
    if (!name || !sku || !category || price === undefined) {
      return res.status(400).json({ message: 'Name, SKU, category, and price are required' });
    }

    const catExists = await Category.findById(category);
    if (!catExists) return res.status(404).json({ message: 'Selected category not found' });

    const created = await Product.create({
      name,
      sku,
      category,
      price: Number(price),
      stock: Number(stock) || 0,
      lowStockThreshold: Number(lowStockThreshold ?? 10),
      supplier: supplier || '',
    });

    const product = await Product.findById(created._id).populate('category', 'name');
    res.status(201).json({ message: 'Product added', product });
  } catch (err) {
    next(err);
  }
}

async function updateProduct(req, res, next) {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('category', 'name');

    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product updated', product });
  } catch (err) {
    next(err);
  }
}

async function deleteProduct(req, res, next) {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = { getProducts, createProduct, updateProduct, deleteProduct };
