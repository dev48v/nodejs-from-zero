/*
 * =============================================
 * STEP 3: Model - Product.js
 * =============================================
 * This module talks directly to the database.
 * It contains raw SQL queries for CRUD operations on the products table.
 *
 * KEY CONCEPTS:
 *   - In Node.js there's no JPA/Hibernate — we write SQL ourselves
 *     (or use an ORM like Sequelize/Prisma, but raw SQL teaches more)
 *   - Each function takes the pool, runs a query, and returns the result
 *   - pool.execute() uses prepared statements (? placeholders) to prevent SQL injection
 *   - The [rows] destructuring extracts just the data rows from mysql2's response
 */

const { pool } = require('../config/database');

// --- Find All Products ---
// Returns every row from the products table, newest first
// WHY ORDER BY created_at DESC? So the most recently added products appear first
async function findAll() {
    const [rows] = await pool.execute(
        'SELECT * FROM products ORDER BY created_at DESC'
    );
    return rows;  // Array of product objects, e.g. [{ id: 1, name: 'Laptop', ... }, ...]
}

// --- Find Product by ID ---
// Returns a single product or undefined if not found
// WHY LIMIT 1? There's only one row per ID (primary key), but LIMIT 1 tells MySQL to stop scanning early
async function findById(id) {
    const [rows] = await pool.execute(
        'SELECT * FROM products WHERE id = ? LIMIT 1',
        [id]  // WHY array? The ? placeholder is replaced safely — prevents SQL injection
    );
    return rows[0];  // rows is an array; [0] gives us the single object (or undefined if no match)
}

// --- Create a New Product ---
// Inserts a row and returns the full product (including auto-generated id and timestamps)
// WHY a second SELECT? INSERT doesn't return the full row in MySQL — we need to fetch it
async function create(productData) {
    const { name, description, price, quantity } = productData;
    const [result] = await pool.execute(
        'INSERT INTO products (name, description, price, quantity) VALUES (?, ?, ?, ?)',
        [name, description, price, quantity]
    );
    // result.insertId is the auto-generated primary key
    return findById(result.insertId);
}

// --- Update an Existing Product ---
// Updates all fields for a given ID, then returns the updated product
// WHY update all fields? Simpler than PATCH (partial update) — and matches PUT semantics
async function update(id, productData) {
    const { name, description, price, quantity } = productData;
    await pool.execute(
        'UPDATE products SET name = ?, description = ?, price = ?, quantity = ? WHERE id = ?',
        [name, description, price, quantity, id]
    );
    // Return the updated product (updated_at will be refreshed by MySQL's ON UPDATE)
    return findById(id);
}

// --- Delete a Product ---
// Removes a product by ID
// WHY return affectedRows? So the caller knows if anything was actually deleted
async function remove(id) {
    const [result] = await pool.execute(
        'DELETE FROM products WHERE id = ?',
        [id]
    );
    return result.affectedRows;  // 1 if deleted, 0 if ID didn't exist
}

module.exports = { findAll, findById, create, update, remove };
