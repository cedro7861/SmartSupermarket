const express = require('express');
const { getAllShelves, createShelf } = require('../controllers/shelfController');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/', auth, getAllShelves);
router.post('/', auth, createShelf);

module.exports = router;