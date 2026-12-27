const DB_KEY = 'sp_demo_db_v1';

function seedDb() {
  return {
    users: [
      { id: 'u1', name: 'Suraj Giri', email: 'owner@stockpulse.com', businessName: 'Giri Electronics & Supply', password: 'password123' },
    ],
    categories: [
      { _id: 'c1', name: 'Electronics', description: 'Peripherals, audio gear, and gadgets' },
      { _id: 'c2', name: 'Stationery', description: 'Office notebooks, pens, and desk essentials' },
      { _id: 'c3', name: 'Home Appliances', description: 'Small kitchen and utility appliances' },
      { _id: 'c4', name: 'Accessories', description: 'Cables, chargers, and protective cases' },
    ],
    products: [
      { _id: 'p1', name: 'Wireless Ergonomic Mouse', sku: 'EL-1001', categoryId: 'c1', price: 899, stock: 28, lowStockThreshold: 10, supplier: 'LogiTech Distributors' },
      { _id: 'p2', name: 'Mechanical Keyboard TKL', sku: 'EL-1002', categoryId: 'c1', price: 2499, stock: 6, lowStockThreshold: 8, supplier: 'KeyPro India' },
      { _id: 'p3', name: 'USB-C Fast Charger 65W', sku: 'AC-2001', categoryId: 'c4', price: 1299, stock: 4, lowStockThreshold: 10, supplier: 'VoltEdge' },
      { _id: 'p4', name: 'Braided HDMI Cable 2m', sku: 'AC-2002', categoryId: 'c4', price: 399, stock: 52, lowStockThreshold: 12, supplier: 'VoltEdge' },
      { _id: 'p5', name: 'Hardcover A5 Notebook', sku: 'ST-3001', categoryId: 'c2', price: 249, stock: 7, lowStockThreshold: 15, supplier: 'PaperCraft Co.' },
      { _id: 'p6', name: 'Electric Kettle 1.5L', sku: 'HA-4001', categoryId: 'c3', price: 1199, stock: 19, lowStockThreshold: 6, supplier: 'HomePlus' },
    ],
    orders: [
      {
        _id: 'o1', orderNumber: 'ORD-104210', customerName: 'Vikram Singh', customerEmail: 'vikram@example.com',
        items: [
          { product: 'p1', productName: 'Wireless Ergonomic Mouse', quantity: 2, unitPrice: 899, lineTotal: 1798 },
          { product: 'p4', productName: 'Braided HDMI Cable 2m', quantity: 3, unitPrice: 399, lineTotal: 1197 },
        ],
        totalAmount: 2995, status: 'Completed', createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      },
      {
        _id: 'o2', orderNumber: 'ORD-104211', customerName: 'Priya Sharma', customerEmail: 'priya@example.com',
        items: [
          { product: 'p2', productName: 'Mechanical Keyboard TKL', quantity: 1, unitPrice: 2499, lineTotal: 2499 },
          { product: 'p3', productName: 'USB-C Fast Charger 65W', quantity: 1, unitPrice: 1299, lineTotal: 1299 },
        ],
        totalAmount: 3798, status: 'Pending', createdAt: new Date(Date.now() - 86400000).toISOString(),
      },
    ],
  };
}

function loadDb() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  const db = seedDb();
  localStorage.setItem(DB_KEY, JSON.stringify(db));
  return db;
}

function saveDb(db) { localStorage.setItem(DB_KEY, JSON.stringify(db)); }
function fail(status, message) { const err = new Error(message); err.response = { status, data: { message } }; throw err; }
function sanitize(u) { return { id: u.id, name: u.name, email: u.email, businessName: u.businessName }; }
function getCurrentUser(db) {
  const t = localStorage.getItem('sp_token');
  if (!t || !t.startsWith('demo:')) fail(401, 'Please log in.');
  const u = db.users.find((x) => x.id === t.slice(5));
  if (!u) fail(401, 'Session expired.');
  return u;
}
function popProduct(db, p) {
  const c = db.categories.find((x) => x._id === p.categoryId);
  return { ...p, category: c ? { _id: c._id, name: c.name } : null };
}

export async function mockRequest(method, url, body = {}, config = {}) {
  const db = loadDb();
  const params = config.params || {};

  if (method === 'post' && url === '/auth/register') {
    const email = String(body.email || '').trim().toLowerCase();
    if (!body.name || !email || !body.password || body.password.length < 6) fail(400, 'Fill all required fields.');
    if (db.users.some((u) => u.email === email)) fail(409, 'Email already registered.');
    const user = { id: `u${Date.now()}`, name: body.name.trim(), email, businessName: body.businessName || 'My Store', password: body.password };
    db.users.push(user); saveDb(db);
    return { data: { token: `demo:${user.id}`, user: sanitize(user) } };
  }
  if (method === 'post' && url === '/auth/login') {
    const email = String(body.email || '').trim().toLowerCase();
    const user = db.users.find((u) => u.email === email && u.password === body.password);
    if (!user) fail(401, 'Invalid email or password.');
    return { data: { token: `demo:${user.id}`, user: sanitize(user) } };
  }
  if (method === 'get' && url === '/auth/me') return { data: { user: sanitize(getCurrentUser(db)) } };

  getCurrentUser(db);

  if (method === 'get' && url === '/categories') {
    const categories = db.categories.map((c) => ({ ...c, productCount: db.products.filter((p) => p.categoryId === c._id).length }));
    return { data: { categories } };
  }
  if (method === 'post' && url === '/categories') {
    if (!body.name) fail(400, 'Category name is required.');
    const c = { _id: `c${Date.now()}`, name: body.name.trim(), description: body.description || '' };
    db.categories.push(c); saveDb(db);
    return { data: { category: c } };
  }
  const catMatch = url.match(/^\/categories\/([^/]+)$/);
  if (catMatch && method === 'delete') {
    const inUse = db.products.filter((p) => p.categoryId === catMatch[1]).length;
    if (inUse > 0) fail(400, `Cannot delete category while ${inUse} product(s) belong to it.`);
    db.categories = db.categories.filter((c) => c._id !== catMatch[1]); saveDb(db);
    return { data: { message: 'Deleted' } };
  }

  if (method === 'get' && url === '/products') {
    let list = db.products;
    if (params.category && params.category !== 'All') list = list.filter((p) => p.categoryId === params.category);
    if (params.search && params.search.trim()) {
      const q = params.search.trim().toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || (p.supplier || '').toLowerCase().includes(q));
    }
    if (params.stockFilter === 'low') list = list.filter((p) => p.stock <= p.lowStockThreshold);
    if (params.stockFilter === 'out') list = list.filter((p) => p.stock === 0);
    return { data: { count: list.length, products: list.map((p) => popProduct(db, p)) } };
  }
  if (method === 'post' && url === '/products') {
    const p = {
      _id: `p${Date.now()}`, name: body.name, sku: String(body.sku).toUpperCase(),
      categoryId: body.category, price: Number(body.price), stock: Number(body.stock),
      lowStockThreshold: Number(body.lowStockThreshold ?? 10), supplier: body.supplier || '',
    };
    db.products.unshift(p); saveDb(db);
    return { data: { product: popProduct(db, p) } };
  }
  const prodMatch = url.match(/^\/products\/([^/]+)$/);
  if (prodMatch) {
    const idx = db.products.findIndex((p) => p._id === prodMatch[1]);
    if (idx === -1) fail(404, 'Product not found.');
    if (method === 'put') {
      db.products[idx] = {
        ...db.products[idx], name: body.name, sku: String(body.sku).toUpperCase(),
        categoryId: body.category || db.products[idx].categoryId, price: Number(body.price),
        stock: Number(body.stock), lowStockThreshold: Number(body.lowStockThreshold ?? 10), supplier: body.supplier || '',
      };
      saveDb(db);
      return { data: { product: popProduct(db, db.products[idx]) } };
    }
    if (method === 'delete') {
      db.products.splice(idx, 1); saveDb(db);
      return { data: { message: 'Deleted' } };
    }
  }

  if (method === 'get' && url === '/orders/stats') {
    const lowStockProducts = db.products.filter((p) => p.stock <= p.lowStockThreshold).map((p) => popProduct(db, p));
    const inventoryValue = db.products.reduce((s, p) => s + p.price * p.stock, 0);
    const revenue = db.orders.filter((o) => o.status !== 'Cancelled').reduce((s, o) => s + o.totalAmount, 0);
    return {
      data: {
        stats: { totalProducts: db.products.length, totalCategories: db.categories.length, totalOrders: db.orders.length, lowStockCount: lowStockProducts.length, inventoryValue, revenue },
        lowStockProducts: lowStockProducts.slice(0, 6),
        recentOrders: db.orders.slice(0, 5),
      },
    };
  }
  if (method === 'get' && url === '/orders') {
    const list = params.status && params.status !== 'All' ? db.orders.filter((o) => o.status === params.status) : db.orders;
    return { data: { count: list.length, orders: list } };
  }
  if (method === 'post' && url === '/orders') {
    if (!body.customerName || !Array.isArray(body.items) || body.items.length === 0) fail(400, 'Customer name and items required.');
    const items = [];
    let totalAmount = 0;
    for (const it of body.items) {
      const p = db.products.find((x) => x._id === it.productId);
      const qty = Number(it.quantity);
      if (!p) fail(404, 'Product not found.');
      if (p.stock < qty) fail(400, `Insufficient stock for ${p.name}. Available: ${p.stock}`);
      p.stock -= qty;
      const lineTotal = p.price * qty;
      totalAmount += lineTotal;
      items.push({ product: p._id, productName: p.name, quantity: qty, unitPrice: p.price, lineTotal });
    }
    const order = { _id: `o${Date.now()}`, orderNumber: `ORD-${Date.now().toString().slice(-6)}`, customerName: body.customerName, customerEmail: body.customerEmail || '', items, totalAmount, status: 'Pending', createdAt: new Date().toISOString() };
    db.orders.unshift(order); saveDb(db);
    return { data: { order } };
  }
  const ordStatus = url.match(/^\/orders\/([^/]+)\/status$/);
  if (method === 'patch' && ordStatus) {
    const ord = db.orders.find((o) => o._id === ordStatus[1]);
    if (!ord) fail(404, 'Order not found.');
    if (body.status === 'Cancelled' && ord.status !== 'Cancelled') {
      ord.items.forEach((it) => { const p = db.products.find((x) => x._id === it.product); if (p) p.stock += it.quantity; });
    }
    ord.status = body.status; saveDb(db);
    return { data: { order: ord } };
  }

  fail(404, `Demo route not implemented: ${method.toUpperCase()} ${url}`);
}
