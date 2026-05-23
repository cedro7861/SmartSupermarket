const db = require('../config/db');

// GET /shelves
exports.getAllShelves = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM shelves');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// POST /shelves
exports.createShelf = async (req, res) => {
  const { aisle, shelf_label, position_x, position_y } = req.body;
  if (!aisle || !shelf_label || position_x === undefined || position_y === undefined) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    const [result] = await db.query(
      'INSERT INTO shelves (aisle, shelf_label, position_x, position_y) VALUES (?, ?, ?, ?)',
      [aisle, shelf_label, position_x, position_y]
    );
    res.status(201).json({ shelf_id: result.insertId, ...req.body });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};