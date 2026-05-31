const { getPool } = require('../config/db');

async function getDeliverymen(req, res) {
  try {
    const pool = getPool();
    const [rows] = await pool.execute('SELECT * FROM deliverymen ORDER BY name ASC');
    res.json({ success: true, deliverymen: rows });
  } catch (error) {
    console.error('Get deliverymen error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch deliverymen.' });
  }
}

async function createDeliveryman(req, res) {
  try {
    const { name, phone } = req.body;
    if (!name?.trim() || !phone?.trim()) {
      return res.status(400).json({ success: false, message: 'Name and phone are required.' });
    }

    const pool = getPool();
    const [result] = await pool.execute(
      'INSERT INTO deliverymen (name, phone) VALUES (?, ?)',
      [name.trim(), phone.trim()]
    );

    res.status(201).json({
      success: true,
      message: 'Deliveryman added.',
      deliveryman: { id: result.insertId, name: name.trim(), phone: phone.trim() },
    });
  } catch (error) {
    console.error('Create deliveryman error:', error);
    res.status(500).json({ success: false, message: 'Failed to add deliveryman.' });
  }
}

async function updateDeliveryman(req, res) {
  try {
    const { name, phone } = req.body;
    const { id } = req.params;

    if (!name?.trim() || !phone?.trim()) {
      return res.status(400).json({ success: false, message: 'Name and phone are required.' });
    }

    const pool = getPool();
    const [existing] = await pool.execute('SELECT id FROM deliverymen WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Deliveryman not found.' });
    }

    await pool.execute('UPDATE deliverymen SET name = ?, phone = ? WHERE id = ?', [
      name.trim(),
      phone.trim(),
      id,
    ]);

    res.json({
      success: true,
      message: 'Deliveryman updated.',
      deliveryman: { id: parseInt(id, 10), name: name.trim(), phone: phone.trim() },
    });
  } catch (error) {
    console.error('Update deliveryman error:', error);
    res.status(500).json({ success: false, message: 'Failed to update deliveryman.' });
  }
}

async function deleteDeliveryman(req, res) {
  try {
    const pool = getPool();
    const [existing] = await pool.execute('SELECT id FROM deliverymen WHERE id = ?', [req.params.id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Deliveryman not found.' });
    }

    await pool.execute('UPDATE orders SET deliveryman_id = NULL WHERE deliveryman_id = ?', [req.params.id]);
    await pool.execute('DELETE FROM deliverymen WHERE id = ?', [req.params.id]);

    res.json({ success: true, message: 'Deliveryman removed.' });
  } catch (error) {
    console.error('Delete deliveryman error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete deliveryman.' });
  }
}

module.exports = {
  getDeliverymen,
  createDeliveryman,
  updateDeliveryman,
  deleteDeliveryman,
};
