const express = require('express');
const app = express();
app.use(express.json());
app.use(express.static('.'));  // serves index.html automatically

// --- Simple in-memory "database" ---
let users    = [{ id: 1, name: 'Admin', email: 'admin@shop.com', password: '1234', role: 'admin' }];
let products = [
  { id: 1, name: 'Phone',  price: 9999, stock: 10, image: '' },
  { id: 2, name: 'Laptop', price: 49999, stock: 5, image: '' },
  { id: 3, name: 'Watch',  price: 2999, stock: 20, image: '' },
];
let orders = [];
let nextOrderId = 1;

// --- AUTH ---
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) return res.status(401).json({ message: 'Wrong email or password' });
  res.json({ user: { id: user.id, name: user.name, role: user.role } });
});

app.post('/api/register', (req, res) => {
  const { name, email, password } = req.body;
  if (users.find(u => u.email === email))
    return res.status(400).json({ message: 'Email already exists' });
  const user = { id: users.length + 1, name, email, password, role: 'user' };
  users.push(user);
  res.json({ user: { id: user.id, name: user.name, role: user.role } });
});

// --- PRODUCTS ---
app.get('/api/products', (req, res) => res.json(products));

app.post('/api/products', (req, res) => {
  const p = { id: products.length + 1, ...req.body };
  products.push(p);
  res.json(p);
});

app.put('/api/products/:id', (req, res) => {
  const i = products.findIndex(p => p.id == req.params.id);
  if (i === -1) return res.status(404).json({ message: 'Not found' });
  products[i] = { ...products[i], ...req.body };
  res.json(products[i]);
});

app.delete('/api/products/:id', (req, res) => {
  products = products.filter(p => p.id != req.params.id);
  res.json({ message: 'Deleted' });
});

// --- ORDERS ---
app.post('/api/orders', (req, res) => {
  const order = { id: nextOrderId++, ...req.body, status: 'pending', date: new Date().toLocaleDateString() };
  orders.push(order);
  res.json(order);
});

app.get('/api/orders', (req, res) => res.json(orders));

app.put('/api/orders/:id/status', (req, res) => {
  const order = orders.find(o => o.id == req.params.id);
  if (!order) return res.status(404).json({ message: 'Not found' });
  order.status = req.body.status;
  res.json(order);
});

app.listen(3000, () => console.log('Shop running at http://localhost:3000'));