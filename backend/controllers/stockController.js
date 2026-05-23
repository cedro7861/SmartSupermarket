const db = require('../config/db');

// GET /stock/:product_id
exports.getStock = async (req, res) => {
  const { product_id } = req.params;
  try {
    const [rows] = await db.query('SELECT * FROM stock WHERE product_id = ?', [product_id]);
    if (!rows.length) {
      return res.status(404).json({ message: 'Stock not found' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// PUT /stock/:product_id
exports.updateStock = async (req, res) => {
  const { product_id } = req.params;
  const { quantity } = req.body;
  if (quantity === undefined) {
    return res.status(400).json({ message: 'Quantity is required' });
  }

  try {
    const [existing] = await db.query('SELECT id FROM stock WHERE product_id = ?', [product_id]);
    if (existing.length) {
      await db.query('UPDATE stock SET quantity=?, updated_at=NOW() WHERE product_id=?', [quantity, product_id]);
    } else {
      await db.query('INSERT INTO stock (product_id, quantity) VALUES (?, ?)', [product_id, quantity]);
    }
    res.json({ message: 'Stock updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};