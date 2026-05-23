const db = require('../config/db');
const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/config');

// Middleware to verify JWT token
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }
  
  try {
    const decoded = jwt.verify(token, jwtSecret);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

// GET /products - Get all global products
exports.getAllProducts = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT p.*, c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category = c.name
      ORDER BY p.name ASC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// GET /products/:id - Get product by ID
exports.getProductById = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await db.query('SELECT * FROM products WHERE id = ?', [id]);
    if (!rows.length) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// POST /products - Create new product (admin only)
exports.createProduct = async (req, res) => {
  const { name, description, price, image, category, barcode } = req.body;
  
  if (!name || !price) {
    return res.status(400).json({ message: 'Product name and price are required' });
  }

  try {
    const [result] = await db.query(
      'INSERT INTO products (name, description, price, image, category, barcode) VALUES (?, ?, ?, ?, ?, ?)',
      [name, description || null, price, image || null, category || null, barcode || null]
    );
    
    res.status(201).json({ 
      id: result.insertId, 
      name, 
      description, 
      price, 
      image, 
      category, 
      barcode 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// PUT /products/:id - Update product (admin only)
exports.updateProduct = async (req, res) => {
  const { id } = req.params;
  const { name, description, price, image, category, barcode } = req.body;
  
  try {
    const [result] = await db.query(
      'UPDATE products SET name = ?, description = ?, price = ?, image = ?, category = ?, barcode = ? WHERE id = ?',
      [name, description, price, image, category, barcode, id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    res.json({ message: 'Product updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// DELETE /products/:id - Delete product (admin only)
exports.deleteProduct = async (req, res) => {
  const { id } = req.params;
  
  try {
    const [result] = await db.query('DELETE FROM products WHERE id = ?', [id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// GET /categories - Get all categories
exports.getAllCategories = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM categories ORDER BY name ASC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// POST /categories - Create category (admin only)
exports.createCategory = async (req, res) => {
  const { name, description, image } = req.body;
  
  if (!name) {
    return res.status(400).json({ message: 'Category name is required' });
  }
  
  try {
    const [result] = await db.query(
      'INSERT INTO categories (name, description, image) VALUES (?, ?, ?)',
      [name, description || null, image || null]
    );
    
    res.status(201).json({ id: result.insertId, name, description, image });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// DELETE /categories/:id - Delete category (admin only)
exports.deleteCategory = async (req, res) => {
  const { id } = req.params;
  
  try {
    const [result] = await db.query('DELETE FROM categories WHERE id = ?', [id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Category not found' });
    }
    
    res.json({ message: 'Category deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};