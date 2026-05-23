const db = require('../config/db');

// GET /supermarkets - Get all supermarkets
exports.getAllSupermarkets = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT * FROM supermarkets 
      WHERE is_active = TRUE 
      ORDER BY name ASC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// GET /supermarkets/:id - Get supermarket by ID
exports.getSupermarketById = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await db.query('SELECT * FROM supermarkets WHERE id = ?', [id]);
    if (!rows.length) {
      return res.status(404).json({ message: 'Supermarket not found' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// POST /supermarkets - Create new supermarket
exports.createSupermarket = async (req, res) => {
  const { name, address, city, phone, email, logo, description } = req.body;
  
  if (!name) {
    return res.status(400).json({ message: 'Supermarket name is required' });
  }

  try {
    const [result] = await db.query(
      `INSERT INTO supermarkets (name, address, city, phone, email, logo, description) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, address || null, city || null, phone || null, email || null, logo || null, description || null]
    );
    
    res.status(201).json({ 
      id: result.insertId, 
      name, 
      address, 
      city, 
      phone, 
      email, 
      logo, 
      description 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// PUT /supermarkets/:id - Update supermarket
exports.updateSupermarket = async (req, res) => {
  const { id } = req.params;
  const { name, address, city, phone, email, logo, description, is_active } = req.body;
  
  try {
    const [result] = await db.query(
      `UPDATE supermarkets 
       SET name = ?, address = ?, city = ?, phone = ?, email = ?, logo = ?, description = ?, is_active = ?
       WHERE id = ?`,
      [name, address, city, phone, email, logo, description, is_active, id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Supermarket not found' });
    }
    
    res.json({ message: 'Supermarket updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// DELETE /supermarkets/:id - Delete supermarket
exports.deleteSupermarket = async (req, res) => {
  const { id } = req.params;
  
  try {
    const [result] = await db.query('DELETE FROM supermarkets WHERE id = ?', [id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Supermarket not found' });
    }
    
    res.json({ message: 'Supermarket deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// GET /supermarkets/:id/products - Get products for a specific supermarket
exports.getSupermarketProducts = async (req, res) => {
  const { id } = req.params;
  
  try {
    const [rows] = await db.query(`
      SELECT 
        p.id, p.name, p.description, p.price, p.image, p.category, p.barcode,
        sp.id as supermarket_product_id, sp.is_available,
        s.quantity as stock_quantity, s.min_quantity, s.max_quantity,
        sh.aisle, sh.shelf_label, sh.position_x, sh.position_y
      FROM supermarket_products sp
      JOIN products p ON sp.product_id = p.id
      LEFT JOIN stock s ON sp.id = s.supermarket_product_id
      LEFT JOIN shelves sh ON sp.shelf_id = sh.id
      WHERE sp.supermarket_id = ?
      ORDER BY p.name ASC
    `, [id]);
    
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// GET /supermarkets/:id/shelves - Get shelves for a specific supermarket
exports.getSupermarketShelves = async (req, res) => {
  const { id } = req.params;
  
  try {
    const [rows] = await db.query(`
      SELECT * FROM shelves 
      WHERE supermarket_id = ?
      ORDER BY aisle ASC, shelf_label ASC
    `, [id]);
    
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// POST /supermarkets/:id/products - Add product to supermarket
exports.addProductToSupermarket = async (req, res) => {
  const { id } = req.params;
  const { product_id, shelf_id, is_available } = req.body;
  
  if (!product_id) {
    return res.status(400).json({ message: 'Product ID is required' });
  }
  
  try {
    const [result] = await db.query(
      `INSERT INTO supermarket_products (supermarket_id, product_id, shelf_id, is_available) 
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE shelf_id = ?, is_available = ?`,
      [id, product_id, shelf_id || null, is_available !== false, shelf_id || null, is_available !== false]
    );
    
    res.status(201).json({ message: 'Product added to supermarket' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// PUT /supermarkets/:id/products/:productId - Update product in supermarket
exports.updateSupermarketProduct = async (req, res) => {
  const { id, productId } = req.params;
  const { shelf_id, is_available } = req.body;
  
  try {
    const [result] = await db.query(
      `UPDATE supermarket_products 
       SET shelf_id = ?, is_available = ?
       WHERE supermarket_id = ? AND product_id = ?`,
      [shelf_id, is_available, id, productId]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Product not found in this supermarket' });
    }
    
    res.json({ message: 'Product updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// DELETE /supermarkets/:id/products/:productId - Remove product from supermarket
exports.removeProductFromSupermarket = async (req, res) => {
  const { id, productId } = req.params;
  
  try {
    const [result] = await db.query(
      `DELETE FROM supermarket_products 
       WHERE supermarket_id = ? AND product_id = ?`,
      [id, productId]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Product not found in this supermarket' });
    }
    
    res.json({ message: 'Product removed from supermarket' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// PUT /supermarkets/:id/products/:productId/stock - Update stock for a product
exports.updateProductStock = async (req, res) => {
  const { id, productId } = req.params;
  const { quantity, min_quantity, max_quantity } = req.body;
  
  try {
    // Get the supermarket_product_id
    const [sp] = await db.query(
      `SELECT id FROM supermarket_products WHERE supermarket_id = ? AND product_id = ?`,
      [id, productId]
    );
    
    if (!sp.length) {
      return res.status(404).json({ message: 'Product not found in this supermarket' });
    }
    
    const supermarketProductId = sp[0].id;
    
    // Update or insert stock
    const [existing] = await db.query('SELECT id FROM stock WHERE supermarket_product_id = ?', [supermarketProductId]);
    
    if (existing.length) {
      await db.query(
        `UPDATE stock SET quantity = ?, min_quantity = ?, max_quantity = ?, last_restocked = NOW() 
         WHERE supermarket_product_id = ?`,
        [quantity, min_quantity || 5, max_quantity || 100, supermarketProductId]
      );
    } else {
      await db.query(
        `INSERT INTO stock (supermarket_product_id, quantity, min_quantity, max_quantity) 
         VALUES (?, ?, ?, ?)`,
        [supermarketProductId, quantity, min_quantity || 5, max_quantity || 100]
      );
    }
    
    res.json({ message: 'Stock updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};