const bcrypt = require('bcryptjs');
const { getPool } = require('./db');

const defaultCategories = [
  'Cooking Essentials',
  'Beverages',
  'Grains & Staples',
  'Snacks',
  'Bakery',
  'Personal Care',
  'Household',
  'Other',
];

const sampleProducts = [
  { name: 'Cooking Oil 1L', description: 'Pure vegetable cooking oil', price: 3500, stock: 50, category: 'Cooking Essentials' },
  { name: 'Sugar 1kg', description: 'White granulated sugar', price: 1200, stock: 50, category: 'Cooking Essentials' },
  { name: 'Orange Juice 1L', description: 'Fresh orange juice', price: 2500, stock: 30, category: 'Beverages' },
  { name: 'Iodized Salt 500g', description: 'Fine iodized table salt', price: 500, stock: 80, category: 'Cooking Essentials' },
  { name: 'Rice 5kg', description: 'Premium long grain rice', price: 8500, stock: 40, category: 'Grains & Staples' },
  { name: 'Coca-Cola 500ml', description: 'Refreshing soft drink', price: 800, stock: 100, category: 'Beverages' },
  { name: 'Mineral Water 1.5L', description: 'Purified drinking water', price: 600, stock: 120, category: 'Beverages' },
  { name: 'Digestive Biscuits', description: 'Crunchy digestive biscuits pack', price: 1500, stock: 45, category: 'Snacks' },
  { name: 'White Bread', description: 'Fresh baked white bread', price: 1000, stock: 25, category: 'Bakery' },
  { name: 'Bar Soap', description: 'Antibacterial bar soap', price: 900, stock: 60, category: 'Personal Care' },
  { name: 'Potato Chips', description: 'Salted potato chips 150g', price: 1800, stock: 8, category: 'Snacks' },
  { name: 'Shopping Bag', description: 'Reusable eco shopping bag', price: 500, stock: 200, category: 'Household' },
];

/**
 * Seed default admin, categories, and sample products if empty
 */
async function seedDatabase() {
  const pool = getPool();

  const adminUsername = process.env.ADMIN_USERNAME || 'kadomaadmin@gmail.com';
  const adminEmail = process.env.ADMIN_EMAIL || 'kadomaadmin@gmail.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'kadoma@20066';
  const hashedPassword = await bcrypt.hash(adminPassword, 10);

  const [admins] = await pool.execute('SELECT COUNT(*) AS count FROM admins');
  if (admins[0].count === 0) {
    await pool.execute(
      'INSERT INTO admins (username, email, password) VALUES (?, ?, ?)',
      [adminUsername, adminEmail, hashedPassword]
    );
    console.log(`Default admin account created (${adminEmail})`);
  } else {
    // Migrate legacy default admin to configured credentials
    const [legacy] = await pool.execute(
      "SELECT id FROM admins WHERE username = 'admin' AND email = 'admin@kadoma.rw' LIMIT 1"
    );
    if (legacy.length > 0) {
      await pool.execute(
        'UPDATE admins SET username = ?, email = ?, password = ? WHERE id = ?',
        [adminUsername, adminEmail, hashedPassword, legacy[0].id]
      );
      console.log(`Admin credentials updated (${adminEmail})`);
    }
  }

  const [catCount] = await pool.execute('SELECT COUNT(*) AS count FROM categories');
  const categoryMap = {};

  if (catCount[0].count === 0) {
    for (const catName of defaultCategories) {
      const [result] = await pool.execute('INSERT INTO categories (name) VALUES (?)', [catName]);
      categoryMap[catName] = result.insertId;
    }
    console.log('Default categories seeded');
  } else {
    const [cats] = await pool.execute('SELECT id, name FROM categories');
    cats.forEach((c) => { categoryMap[c.name] = c.id; });
  }

  const [prodCount] = await pool.execute('SELECT COUNT(*) AS count FROM products');
  if (prodCount[0].count === 0) {
    for (const product of sampleProducts) {
      const categoryId = categoryMap[product.category] || null;
      await pool.execute(
        `INSERT INTO products (name, description, price_rwf, stock_quantity, category_id)
         VALUES (?, ?, ?, ?, ?)`,
        [product.name, product.description, product.price, product.stock, categoryId]
      );
    }
    console.log('Sample products seeded');
  }
}

module.exports = { seedDatabase };
