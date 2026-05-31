const { getPool } = require('../config/db');
const { LOW_STOCK_THRESHOLD } = require('./productController');

const VALID_STATUSES = ['Pending', 'Preparing', 'Delivered', 'Cancelled'];
const VALID_PAYMENTS = ['MTN MoMo', 'Airtel Money', 'Cash on Delivery'];

const ORDER_WITH_DELIVERYMAN = `
  SELECT o.*, d.name AS deliveryman_name, d.phone AS deliveryman_phone
  FROM orders o
  LEFT JOIN deliverymen d ON o.deliveryman_id = d.id
`;

function formatOrder(order, items = []) {
  return {
    id: order.id,
    customer_name: order.customer_name,
    phone: order.phone,
    district: order.district,
    sector: order.sector,
    village: order.village,
    payment_method: order.payment_method,
    total_amount: parseFloat(order.total_amount),
    order_status: order.order_status,
    created_at: order.created_at,
    deliveryman_id: order.deliveryman_id,
    deliveryman: order.deliveryman_id
      ? {
          id: order.deliveryman_id,
          name: order.deliveryman_name,
          phone: order.deliveryman_phone,
        }
      : null,
    items,
  };
}

async function attachItemsToOrder(pool, order) {
  const [items] = await pool.execute(
    `SELECT oi.*, p.name AS product_name, p.image AS product_image
     FROM order_items oi
     JOIN products p ON oi.product_id = p.id
     WHERE oi.order_id = ?`,
    [order.id]
  );
  return formatOrder(order, items);
}

async function attachItemsToOrders(pool, orders) {
  return Promise.all(orders.map((order) => attachItemsToOrder(pool, order)));
}

/**
 * Create order with automatic stock reduction (transaction)
 */
async function createOrder(req, res) {
  const connection = await getPool().getConnection();
  let committed = false;

  try {
    const {
      customer_name,
      phone,
      district,
      sector,
      village,
      payment_method,
      items,
    } = req.body;

    if (!customer_name || !phone || !district || !sector || !village || !payment_method) {
      return res.status(400).json({ success: false, message: 'All customer fields are required.' });
    }

    if (!VALID_PAYMENTS.includes(payment_method)) {
      return res.status(400).json({ success: false, message: 'Invalid payment method.' });
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Order must contain at least one item.' });
    }

    await connection.beginTransaction();

    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const productId = parseInt(item.product_id, 10);
      const quantity = parseInt(item.quantity, 10);

      if (!productId || quantity < 1) {
        await connection.rollback();
        return res.status(400).json({ success: false, message: 'Invalid order item.' });
      }

      const [products] = await connection.execute(
        'SELECT id, name, price_rwf, stock_quantity FROM products WHERE id = ? FOR UPDATE',
        [productId]
      );

      if (products.length === 0) {
        await connection.rollback();
        return res.status(404).json({ success: false, message: `Product ID ${productId} not found.` });
      }

      const product = products[0];

      if (product.stock_quantity < quantity) {
        await connection.rollback();
        const msg =
          product.stock_quantity <= 0
            ? `${product.name} is out of stock.`
            : `Only ${product.stock_quantity} of ${product.name} available.`;
        return res.status(400).json({ success: false, message: msg });
      }

      const itemTotal = parseFloat(product.price_rwf) * quantity;
      totalAmount += itemTotal;

      orderItems.push({
        product_id: productId,
        quantity,
        price: parseFloat(product.price_rwf),
        name: product.name,
      });

      // Automatically reduce stock
      await connection.execute(
        'UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?',
        [quantity, productId]
      );
    }

    const [orderResult] = await connection.execute(
      `INSERT INTO orders (customer_name, phone, district, sector, village, payment_method, total_amount, order_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending')`,
      [customer_name.trim(), phone.trim(), district.trim(), sector.trim(), village.trim(), payment_method, totalAmount]
    );

    const orderId = orderResult.insertId;

    for (const item of orderItems) {
      await connection.execute(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, item.product_id, item.quantity, item.price]
      );
    }

    await connection.commit();
    committed = true;

    const [orders] = await getPool().execute(`${ORDER_WITH_DELIVERYMAN} WHERE o.id = ?`, [orderId]);

    res.status(201).json({
      success: true,
      message: 'Order placed successfully. Stock updated.',
      order: await attachItemsToOrder(getPool(), orders[0]),
    });
  } catch (error) {
    if (!committed) {
      await connection.rollback();
    }
    console.error('Create order error:', error);
    res.status(500).json({ success: false, message: 'Failed to create order.' });
  } finally {
    connection.release();
  }
}

async function getOrders(req, res) {
  try {
    const pool = getPool();
    const [orders] = await pool.execute(`${ORDER_WITH_DELIVERYMAN} ORDER BY o.created_at DESC`);
    const ordersWithItems = await attachItemsToOrders(pool, orders);
    res.json({ success: true, orders: ordersWithItems });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch orders.' });
  }
}

/**
 * Guest order tracking — by saved order IDs and/or phone number
 */
async function getGuestOrders(req, res) {
  try {
    const { ids, phone } = req.query;
    const pool = getPool();
    const orderMap = new Map();

    if (ids) {
      const idList = ids
        .split(',')
        .map((id) => parseInt(id.trim(), 10))
        .filter((id) => id > 0);

      if (idList.length > 0) {
        const placeholders = idList.map(() => '?').join(',');
        const [rows] = await pool.execute(
          `${ORDER_WITH_DELIVERYMAN} WHERE o.id IN (${placeholders})`,
          idList
        );
        rows.forEach((row) => orderMap.set(row.id, row));
      }
    }

    if (phone && phone.trim()) {
      const [rows] = await pool.execute(`${ORDER_WITH_DELIVERYMAN} WHERE o.phone = ?`, [phone.trim()]);
      rows.forEach((row) => orderMap.set(row.id, row));
    }

    const orders = Array.from(orderMap.values()).sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at)
    );

    const formatted = await attachItemsToOrders(pool, orders);
    res.json({ success: true, orders: formatted });
  } catch (error) {
    console.error('Get guest orders error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch your orders.' });
  }
}

async function getOrderById(req, res) {
  try {
    const pool = getPool();
    const [orders] = await pool.execute(`${ORDER_WITH_DELIVERYMAN} WHERE o.id = ?`, [req.params.id]);

    if (orders.length === 0) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    res.json({
      success: true,
      order: await attachItemsToOrder(pool, orders[0]),
    });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch order.' });
  }
}

async function updateOrderStatus(req, res) {
  try {
    const { status } = req.body;
    const { id } = req.params;

    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${VALID_STATUSES.join(', ')}`,
      });
    }

    const pool = getPool();
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const [orders] = await connection.execute('SELECT * FROM orders WHERE id = ? FOR UPDATE', [id]);

      if (orders.length === 0) {
        await connection.rollback();
        return res.status(404).json({ success: false, message: 'Order not found.' });
      }

      const previousStatus = orders[0].order_status;

      // Restore stock when cancelling (if not already cancelled)
      if (status === 'Cancelled' && previousStatus !== 'Cancelled') {
        const [items] = await connection.execute(
          'SELECT product_id, quantity FROM order_items WHERE order_id = ?',
          [id]
        );
        for (const item of items) {
          await connection.execute(
            'UPDATE products SET stock_quantity = stock_quantity + ? WHERE id = ?',
            [item.quantity, item.product_id]
          );
        }
      }

      // Deduct stock again if reactivating from cancelled
      if (previousStatus === 'Cancelled' && status !== 'Cancelled') {
        const [items] = await connection.execute(
          `SELECT oi.product_id, oi.quantity, p.stock_quantity, p.name
           FROM order_items oi JOIN products p ON oi.product_id = p.id WHERE oi.order_id = ?`,
          [id]
        );
        for (const item of items) {
          if (item.stock_quantity < item.quantity) {
            await connection.rollback();
            return res.status(400).json({
              success: false,
              message: `Insufficient stock for ${item.name} to reactivate order.`,
            });
          }
          await connection.execute(
            'UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?',
            [item.quantity, item.product_id]
          );
        }
      }

      await connection.execute('UPDATE orders SET order_status = ? WHERE id = ?', [status, id]);
      await connection.commit();

      const [updated] = await pool.execute(`${ORDER_WITH_DELIVERYMAN} WHERE o.id = ?`, [id]);

      res.json({
        success: true,
        message: 'Order status updated.',
        order: await attachItemsToOrder(pool, updated[0]),
      });
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ success: false, message: 'Failed to update order status.' });
  }
}

async function assignDeliveryman(req, res) {
  try {
    const { id } = req.params;
    const { deliveryman_id } = req.body;
    const pool = getPool();

    const [orders] = await pool.execute('SELECT id FROM orders WHERE id = ?', [id]);
    if (orders.length === 0) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    if (deliveryman_id) {
      const [dm] = await pool.execute('SELECT id FROM deliverymen WHERE id = ?', [deliveryman_id]);
      if (dm.length === 0) {
        return res.status(404).json({ success: false, message: 'Deliveryman not found.' });
      }
      await pool.execute('UPDATE orders SET deliveryman_id = ? WHERE id = ?', [deliveryman_id, id]);
    } else {
      await pool.execute('UPDATE orders SET deliveryman_id = NULL WHERE id = ?', [id]);
    }

    const [updated] = await pool.execute(`${ORDER_WITH_DELIVERYMAN} WHERE o.id = ?`, [id]);

    res.json({
      success: true,
      message: deliveryman_id ? 'Deliveryman assigned to order.' : 'Deliveryman unassigned.',
      order: await attachItemsToOrder(pool, updated[0]),
    });
  } catch (error) {
    console.error('Assign deliveryman error:', error);
    res.status(500).json({ success: false, message: 'Failed to assign deliveryman.' });
  }
}

async function getDashboardStats(req, res) {
  try {
    const pool = getPool();

    const [[productCount]] = await pool.execute('SELECT COUNT(*) AS total FROM products');
    const [[orderCount]] = await pool.execute('SELECT COUNT(*) AS total FROM orders');
    const [[salesResult]] = await pool.execute(
      "SELECT COALESCE(SUM(total_amount), 0) AS total FROM orders WHERE order_status != 'Cancelled'"
    );
    const [lowStock] = await pool.execute(
      'SELECT COUNT(*) AS total FROM products WHERE stock_quantity > 0 AND stock_quantity <= ?',
      [LOW_STOCK_THRESHOLD]
    );
    const [outOfStock] = await pool.execute(
      'SELECT COUNT(*) AS total FROM products WHERE stock_quantity = 0'
    );
    const [recentOrders] = await pool.execute(
      `${ORDER_WITH_DELIVERYMAN} ORDER BY o.created_at DESC LIMIT 5`
    );

    res.json({
      success: true,
      stats: {
        total_products: productCount.total,
        total_orders: orderCount.total,
        total_sales: parseFloat(salesResult.total),
        low_stock_count: lowStock[0].total,
        out_of_stock_count: outOfStock[0].total,
        recent_orders: recentOrders.map((o) => formatOrder(o)),
      },
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch dashboard stats.' });
  }
}

module.exports = {
  createOrder,
  getOrders,
  getGuestOrders,
  getOrderById,
  updateOrderStatus,
  assignDeliveryman,
  getDashboardStats,
};
