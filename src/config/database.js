/*
 * =============================================
 * STEP 2: Database Configuration - database.js
 * =============================================
 * This file creates a MySQL connection pool and exports it.
 * Every other module that needs the database will import this pool.
 *
 * KEY CONCEPTS:
 *   - A "pool" keeps multiple DB connections open and reuses them
 *     (instead of opening/closing a connection for every single query)
 *   - mysql2/promise gives us async/await support (no callback hell)
 *   - We also create the database and products table if they don't exist
 */

const mysql = require('mysql2/promise');  // WHY /promise? So we can use async/await instead of callbacks

// --- Create Connection Pool ---
// WHY a pool instead of a single connection?
//   - A single connection can only run one query at a time
//   - A pool can handle multiple simultaneous queries (one per connection)
//   - Express handles many requests at once — each needs its own DB connection
const pool = mysql.createPool({
    host: process.env.DB_HOST,          // From .env → localhost
    port: process.env.DB_PORT,          // From .env → 3306
    user: process.env.DB_USER,          // From .env → root
    password: process.env.DB_PASSWORD,  // From .env → (empty for XAMPP)
    database: process.env.DB_NAME,      // From .env → nodejs_from_zero_db
    waitForConnections: true,           // WHY? If all connections are busy, new requests wait instead of failing
    connectionLimit: 10,                // WHY 10? Good default for development — enough for concurrent requests
    queueLimit: 0                       // WHY 0? Unlimited queue — no request gets rejected while waiting
});

/*
 * initializeDatabase() — runs once at startup
 * Creates the database and products table if they don't exist yet.
 *
 * WHY do this in code instead of manually?
 *   - Anyone who clones the repo can just run "npm start" — no manual SQL setup
 *   - The table schema is version-controlled alongside the code
 */
async function initializeDatabase() {
    // First, connect WITHOUT specifying a database — so we can CREATE the database
    const tempConnection = await mysql.createConnection({
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD
    });

    // Create the database if it doesn't exist
    // WHY IF NOT EXISTS? So this is safe to run every time the server starts
    await tempConnection.execute(
        `CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\``
    );
    await tempConnection.end();  // Close the temporary connection — we don't need it anymore

    // Now create the products table using the pool (which IS connected to our database)
    // WHY DECIMAL(10,2)? For money/prices — FLOAT/DOUBLE have rounding errors ($19.99 might become $19.9900001)
    // WHY DEFAULT CURRENT_TIMESTAMP? Auto-fills created_at when a row is inserted
    // WHY ON UPDATE CURRENT_TIMESTAMP? Auto-updates updated_at when a row is modified
    await pool.execute(`
        CREATE TABLE IF NOT EXISTS products (
            id          INT AUTO_INCREMENT PRIMARY KEY,
            name        VARCHAR(255) NOT NULL,
            description TEXT,
            price       DECIMAL(10, 2) NOT NULL,
            quantity    INT NOT NULL DEFAULT 0,
            created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
    `);

    console.log('Database initialized successfully');
}

// Export both the pool (for queries) and the init function (for startup)
module.exports = { pool, initializeDatabase };
