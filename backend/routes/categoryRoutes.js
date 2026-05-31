const express = require('express');
const { getCategories, createCategory } = require('../controllers/categoryController');
const { authenticateAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', getCategories);
router.post('/', authenticateAdmin, createCategory);

module.exports = router;
