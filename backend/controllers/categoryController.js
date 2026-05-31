const { getPool } = require('../config/db');

async function getCategories(req, res) {
  try {
    const pool = getPool();
    const [categories] = await pool.execute('SELECT * FROM categories ORDER BY name ASC');
    res.json({ success: true, categories });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch categories.' });
  }
}

async function createCategory(req, res) {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Category name is required.' });
    }

    const pool = getPool();
    const [result] = await pool.execute('INSERT INTO categories (name) VALUES (?)', [name.trim()]);

    res.status(201).json({
      success: true,
      message: 'Category created.',
      category: { id: result.insertId, name: name.trim() },
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ success: false, message: 'Category already exists.' });
    }
    console.error('Create category error:', error);
    res.status(500).json({ success: false, message: 'Failed to create category.' });
  }
}

module.exports = { getCategories, createCategory };
