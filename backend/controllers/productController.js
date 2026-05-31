const fs = require('fs');
const path = require('path');
const { getPool } = require('../config/db');

const LOW_STOCK_THRESHOLD = 10;

function formatProduct(row) {
  return {
    ...row,
    price_rwf: parseFloat(row.price_rwf),
    stock_quantity: parseInt(row.stock_quantity, 10),
    stock_status: getStockStatus(parseInt(row.stock_quantity, 10)),
    low_stock: parseInt(row.stock_quantity, 10) <= LOW_STOCK_THRESHOLD && parseInt(row.stock_quantity, 10) > 0,
  };
}

function getStockStatus(stock) {
  if (stock <= 0) return 'Out of Stock';
  if (stock <= LOW_STOCK_THRESHOLD) return `Only ${stock} items left`;
  return 'In Stock';
}

async function getProducts(req, res) {
  try {
    const pool = getPool();
    const { search, category, featured } = req.query;

    let query = `
      SELECT p.*, c.name AS category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      query += ' AND (p.name LIKE ? OR p.description LIKE ?)';
      const term = `%${search}%`;
      params.push(term, term);
    }

    if (category) {
      query += ' AND p.category_id = ?';
      params.push(category);
    }

    query += ' ORDER BY p.created_at DESC';

    const [rows] = await pool.execute(query, params);
    let products = rows.map(formatProduct);

    if (featured === 'true') {
      products = products.filter((p) => p.stock_quantity > 0).slice(0, 8);
    }

    res.json({ success: true, products });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch products.' });
  }
}

async function getProductById(req, res) {
  try {
    const pool = getPool();
    const [rows] = await pool.execute(
      `SELECT p.*, c.name AS category_name
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.id = ?`,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    res.json({ success: true, product: formatProduct(rows[0]) });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch product.' });
  }
}

async function createProduct(req, res) {
  try {
    const { name, description, price_rwf, stock_quantity, category_id } = req.body;

    if (!name || !price_rwf) {
      return res.status(400).json({ success: false, message: 'Name and price are required.' });
    }

    const imagePath = req.file ? `/uploads/${req.file.filename}` : null;
    const pool = getPool();

    const [result] = await pool.execute(
      `INSERT INTO products (name, description, price_rwf, stock_quantity, image, category_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        name.trim(),
        description || '',
        parseFloat(price_rwf),
        parseInt(stock_quantity, 10) || 0,
        imagePath,
        category_id || null,
      ]
    );

    const [rows] = await pool.execute(
      `SELECT p.*, c.name AS category_name FROM products p
       LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?`,
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: 'Product created successfully.',
      product: formatProduct(rows[0]),
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ success: false, message: 'Failed to create product.' });
  }
}

async function updateProduct(req, res) {
  try {
    const { id } = req.params;
    const { name, description, price_rwf, stock_quantity, category_id, remove_image } = req.body;
    const pool = getPool();

    const [existing] = await pool.execute('SELECT * FROM products WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    let imagePath = existing[0].image;

    if (req.file) {
      if (existing[0].image) {
        const oldPath = path.join(__dirname, '..', existing[0].image.replace(/^\//, ''));
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      imagePath = `/uploads/${req.file.filename}`;
    } else if (remove_image === 'true') {
      if (existing[0].image) {
        const oldPath = path.join(__dirname, '..', existing[0].image.replace(/^\//, ''));
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      imagePath = null;
    }

    await pool.execute(
      `UPDATE products SET name = ?, description = ?, price_rwf = ?, stock_quantity = ?,
       image = ?, category_id = ? WHERE id = ?`,
      [
        name?.trim() || existing[0].name,
        description !== undefined ? description : existing[0].description,
        price_rwf !== undefined ? parseFloat(price_rwf) : existing[0].price_rwf,
        stock_quantity !== undefined ? parseInt(stock_quantity, 10) : existing[0].stock_quantity,
        imagePath,
        category_id !== undefined ? (category_id || null) : existing[0].category_id,
        id,
      ]
    );

    const [rows] = await pool.execute(
      `SELECT p.*, c.name AS category_name FROM products p
       LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?`,
      [id]
    );

    res.json({
      success: true,
      message: 'Product updated successfully.',
      product: formatProduct(rows[0]),
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ success: false, message: 'Failed to update product.' });
  }
}

async function deleteProduct(req, res) {
  try {
    const { id } = req.params;
    const pool = getPool();

    const [existing] = await pool.execute('SELECT * FROM products WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    if (existing[0].image) {
      const filePath = path.join(__dirname, '..', existing[0].image.replace(/^\//, ''));
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    await pool.execute('DELETE FROM products WHERE id = ?', [id]);

    res.json({ success: true, message: 'Product deleted successfully.' });
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete product referenced in orders.',
      });
    }
    console.error('Delete product error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete product.' });
  }
}

async function getLowStockProducts(req, res) {
  try {
    const pool = getPool();
    const [rows] = await pool.execute(
      `SELECT p.*, c.name AS category_name FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.stock_quantity > 0 AND p.stock_quantity <= ?
       ORDER BY p.stock_quantity ASC`,
      [LOW_STOCK_THRESHOLD]
    );

    res.json({ success: true, products: rows.map(formatProduct) });
  } catch (error) {
    console.error('Low stock error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch low stock products.' });
  }
}

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getLowStockProducts,
  LOW_STOCK_THRESHOLD,
};
