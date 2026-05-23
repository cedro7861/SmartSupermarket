const express = require('express');
const { getStock, updateStock } = require('../controllers/stockController');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/:product_id', auth, getStock);
router.put('/:product_id', auth, updateStock);

module.exports = router;