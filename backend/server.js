const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// ✅ Serve images correctly
app.use('/images', express.static(path.join(__dirname, '../frontend/images')));

// Serve frontend files
app.use(express.static(path.join(__dirname, '../frontend')));

// Sample products database
const PRODUCTS = [
  {
    id: 'corrugated-30',
    name: 'Corrugated Mabati',
    type: 'corrugated',
   gauge: '28/30/32',
    price: 450,
    unit: 'per meter',
    colors: ['Brick Red', 'Blue', 'Charcoal', 'Tile Red'],
    lengths: [2, 2.5, 3, 3.5],
    description: 'Traditional corrugated iron sheets perfect for roofing and walling. High tensile strength and corrosion resistance.',
    image: '/images/dumu.jpg',
    features: ['28 gauge', 'Galvanized', 'Weather resistant', 'Easy to install']
  },
  {
    id: 'box-profile-30',
    name: 'Box Profile Mabati',
    type: 'box-profile',
    gauge: '28/30/32',
    price: 520,
    unit: 'per meter',
    colors: ['Charcoal', 'Tile Red', 'Brown'],
    lengths: [2, 2.5, 3],
    description: 'Modern box profile design with enhanced strength and aesthetic appeal. Ideal for contemporary buildings.',
    image: '/images/box.jpg',
    features: ['30 gauge', 'Box profile design', 'Superior strength', 'Modern finish']
  },
  {
    id: 'tile-profile-28',
    name: 'Tile Profile Mabati',
    type: 'tile-profile',
    gauge: '28/30/32',
    price: 680,
    unit: 'per meter',
    colors: ['Terracotta', 'Charcoal', 'Brown'],
    lengths: [2.5, 3, 3.5],
    description: 'Elegant tile profile that mimics traditional clay tiles. Combines beauty with the durability of steel.',
    image: '/images/colored.jpg',
    features: ['Tile pattern', 'Premium finish', 'Lightweight', '20-year warranty']
  },
  {
    id: 'colored-dumu-28',
    name: 'Colored Dumu Mabati',
    type: 'colored',
    gauge: '28/30/32',
    price: 580,
    unit: 'per meter',
    colors: ['Maroon', 'Blue', 'Green', 'Brown'],
    lengths: [2, 2.5, 3],
    description: 'Pre-painted colored mabati with protective coating. Vibrant colors that last for years.',
    image: '/images/tile.jpg',
    features: ['Pre-painted', 'Color warranty', 'Anti-fade coating', 'Multiple colors']
  }
];

// API Routes
app.get('/api/products', (req, res) => {
  res.json(PRODUCTS);
});

app.get('/api/products/:id', (req, res) => {
  const product = PRODUCTS.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});

// Orders endpoint
app.post('/api/orders', async (req, res) => {
  try {
    const order = {
      id: Date.now().toString(),
      ...req.body,
      status: 'pending',
      timestamp: new Date().toISOString()
    };

    let orders = [];
    try {
      const data = await fs.readFile('orders.json', 'utf8');
      orders = JSON.parse(data);
    } catch {}

    orders.push(order);
    await fs.writeFile('orders.json', JSON.stringify(orders, null, 2));

    res.status(201).json({
      success: true,
      orderId: order.id,
      message: 'Order placed successfully'
    });

  } catch {
    res.status(500).json({ error: 'Failed to place order' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running → http://localhost:${PORT}`);
});
