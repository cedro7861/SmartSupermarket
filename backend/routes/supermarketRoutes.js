const express = require('express');
const router = express.Router();
const {
  getAllSupermarkets,
  getSupermarketById,
  createSupermarket,
  updateSupermarket,
  deleteSupermarket,
  getSupermarketProducts,
  getSupermarketShelves,
  addProductToSupermarket,
  updateSupermarketProduct,
  removeProductFromSupermarket,
  updateProductStock
} = require('../controllers/supermarketController');

// Supermarket CRUD routes
router.get('/', getAllSupermarkets);
router.get('/:id', getSupermarketById);
router.post('/', createSupermarket);
router.put('/:id', updateSupermarket);
router.delete('/:id', deleteSupermarket);

// Supermarket products routes
router.get('/:id/products', getSupermarketProducts);
router.post('/:id/products', addProductToSupermarket);
router.put('/:id/products/:productId', updateSupermarketProduct);
router.delete('/:id/products/:productId', removeProductFromSupermarket);
router.put('/:id/products/:productId/stock', updateProductStock);

// Supermarket shelves routes
router.get('/:id/shelves', getSupermarketShelves);

module.exports = router;