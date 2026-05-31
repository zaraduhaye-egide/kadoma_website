const mysql = require('mysql2/promise');
require('dotenv').config();

const poolConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'kadoma_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

let pool = null;

/**
 * Get connection pool (after database initialization)
 */
function getPool() {
  if (!pool) {
    throw new Error('Database pool not initialized. Run initializeDatabase first.');
  }
  return pool;
}

/**
 * Create pool without database for initial server connection
 */
async function createServerConnection() {
  return mysql.createConnection({
    host: poolConfig.host,
    user: poolConfig.user,
    password: poolConfig.password,
  });
}

/**
 * Initialize kadoma_db and all required tables
 */
async function initializeDatabase() {
  const connection = await createServerConnection();
  console.log('Connected to MySQL');

  await connection.query(
    `CREATE DATABASE IF NOT EXISTS \`${poolConfig.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  console.log(`Database ${poolConfig.database} created or already exists`);

  await connection.query(`USE \`${poolConfig.database}\``);

  // Categories table
  await connection.query(`
    CREATE TABLE IF NOT EXISTS categories (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL UNIQUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
  console.log('Categories table ready');

  // Products table
  await connection.query(`
    CREATE TABLE IF NOT EXISTS products (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(200) NOT NULL,
      description TEXT,
      price_rwf DECIMAL(12, 2) NOT NULL DEFAULT 0,
      stock_quantity INT NOT NULL DEFAULT 0,
      image VARCHAR(500) DEFAULT NULL,
      category_id INT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
  console.log('Products table ready');

  // Orders table
  await connection.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id INT AUTO_INCREMENT PRIMARY KEY,
      customer_name VARCHAR(150) NOT NULL,
      phone VARCHAR(30) NOT NULL,
      district VARCHAR(100) NOT NULL,
      sector VARCHAR(100) NOT NULL,
      village VARCHAR(100) NOT NULL,
      payment_method ENUM('MTN MoMo', 'Airtel Money', 'Cash on Delivery') NOT NULL,
      total_amount DECIMAL(12, 2) NOT NULL DEFAULT 0,
      order_status ENUM('Pending', 'Preparing', 'Delivered', 'Cancelled') DEFAULT 'Pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
  console.log('Orders table ready');

  // Order items table
  await connection.query(`
    CREATE TABLE IF NOT EXISTS order_items (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_id INT NOT NULL,
      product_id INT NOT NULL,
      quantity INT NOT NULL,
      price DECIMAL(12, 2) NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
  console.log('Order items table ready');

  // Admins table
  await connection.query(`
    CREATE TABLE IF NOT EXISTS admins (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(80) NOT NULL UNIQUE,
      email VARCHAR(150) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
  console.log('Admins table ready');

  // Deliverymen table
  await connection.query(`
    CREATE TABLE IF NOT EXISTS deliverymen (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(150) NOT NULL,
      phone VARCHAR(30) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);
  console.log('Deliverymen table ready');

  // Add deliveryman_id to orders if missing (migration for existing DBs)
  const [deliveryCol] = await connection.query(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'orders' AND COLUMN_NAME = 'deliveryman_id'`,
    [poolConfig.database]
  );
  if (deliveryCol.length === 0) {
    await connection.query(`
      ALTER TABLE orders
      ADD COLUMN deliveryman_id INT NULL,
      ADD FOREIGN KEY (deliveryman_id) REFERENCES deliverymen(id) ON DELETE SET NULL
    `);
    console.log('Orders deliveryman_id column added');
  }

  await connection.end();

  pool = mysql.createPool(poolConfig);
  console.log('Database initialization complete');

  return pool;
}

module.exports = {
  getPool,
  initializeDatabase,
  poolConfig,
};
