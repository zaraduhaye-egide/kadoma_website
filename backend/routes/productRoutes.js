const express = require('express');
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getLowStockProducts,
} = require('../controllers/productController');
const { authenticateAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/', getProducts);
router.get('/low-stock', authenticateAdmin, getLowStockProducts);
router.get('/:id', getProductById);
router.post('/', authenticateAdmin, upload.single('image'), createProduct);
router.put('/:id', authenticateAdmin, upload.single('image'), updateProduct);
router.delete('/:id', authenticateAdmin, deleteProduct);

module.exports = router;
