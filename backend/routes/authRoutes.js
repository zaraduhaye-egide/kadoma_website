const express = require('express');
const { login, getProfile } = require('../controllers/authController');
const { authenticateAdmin } = require('../middleware/auth');

const router = express.Router();

router.post('/login', login);
router.get('/profile', authenticateAdmin, getProfile);

module.exports = router;
