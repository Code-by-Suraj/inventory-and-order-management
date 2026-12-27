require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Category = require('./models/Category');
const Product = require('./models/Product');
const Order = require('./models/Order');

async function seed() {
  await connectDB();

  let user = await User.findOne({ email: 'owner@stockpulse.com' });
  if (!user) {
    user = await User.create({
      name: 'Suraj Giri',
      email: 'owner@stockpulse.com',
      businessName: 'Giri Electronics & Supply',
      password: 'password123',
    });
  }

  await Order.deleteMany({});
  await Product.deleteMany({});
  await Category.deleteMany({});

  const categories = await Category.insertMany([
    { name: 'Electronics', description: 'Peripherals, audio gear, and gadgets' },
    { name: 'Stationery', description: 'Office notebooks, pens, and desk essentials' },
    { name: 'Home Appliances', description: 'Small kitchen and utility appliances' },
    { name: 'Accessories', description: 'Cables, chargers, and protective cases' },
  ]);

  const products = await Product.insertMany([
    { name: 'Wireless Ergonomic Mouse', sku: 'EL-1001', category: categories[0]._id, price: 899, stock: 28, lowStockThreshold: 10, supplier: 'LogiTech Distributors' },
    { name: 'Mechanical Keyboard TKL', sku: 'EL-1002', category: categories[0]._id, price: 2499, stock: 6, lowStockThreshold: 8, supplier: 'KeyPro India' },
    { name: 'USB-C Fast Charger 65W', sku: 'AC-2001', category: categories[3]._id, price: 1299, stock: 4, lowStockThreshold: 10, supplier: 'VoltEdge' },
    { name: 'Braided HDMI Cable 2m', sku: 'AC-2002', category: categories[3]._id, price: 399, stock: 52, lowStockThreshold: 12, supplier: 'VoltEdge' },
    { name: 'Hardcover A5 Notebook', sku: 'ST-3001', category: categories[1]._id, price: 249, stock: 7, lowStockThreshold: 15, supplier: 'PaperCraft Co.' },
    { name: 'Electric Kettle 1.5L', sku: 'HA-4001', category: categories[2]._id, price: 1199, stock: 19, lowStockThreshold: 6, supplier: 'HomePlus' },
  ]);

  await Order.insertMany([
    {
      orderNumber: 'ORD-104210',
      customerName: 'Vikram Singh',
      customerEmail: 'vikram@example.com',
      items: [
        { product: products[0]._id, productName: products[0].name, quantity: 2, unitPrice: 899, lineTotal: 1798 },
        { product: products[3]._id, productName: products[3].name, quantity: 3, unitPrice: 399, lineTotal: 1197 },
      ],
      totalAmount: 2995,
      status: 'Completed',
    },
    {
      orderNumber: 'ORD-104211',
      customerName: 'Priya Sharma',
      customerEmail: 'priya@example.com',
      items: [
        { product: products[1]._id, productName: products[1].name, quantity: 1, unitPrice: 2499, lineTotal: 2499 },
        { product: products[2]._id, productName: products[2].name, quantity: 1, unitPrice: 1299, lineTotal: 1299 },
      ],
      totalAmount: 3798,
      status: 'Pending',
    },
  ]);

  console.log('Seed completed! Demo login: owner@stockpulse.com / password123');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
