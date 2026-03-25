/*
 * =============================================
 * STEP 1: Entry Point - app.js
 * =============================================
 * This is the starting point of our application.
 * It creates an Express server, loads environment variables,
 * and starts listening for HTTP requests.
 *
 * KEY CONCEPTS:
 *   - Express is a minimal web framework for Node.js (like Spring Boot for Java)
 *   - dotenv reads .env file and puts values into process.env
 *   - We use app.listen() to start the server on a port
 *   - app.use(express.json()) tells Express to parse JSON request bodies
 */

// Load .env FIRST — before anything else uses process.env
// WHY first? Because other modules (like database.js) will read process.env at import time
require('dotenv').config();

const express = require('express');  // The web framework — handles HTTP requests/responses
const { initializeDatabase } = require('./config/database');  // STEP 2: DB setup function
const productRoutes = require('./routes/productRoutes');      // STEP 7: Product API routes
const errorHandler = require('./middleware/errorHandler');    // STEP 8: Global error handler

const app = express();  // Create an Express application instance

// --- Middleware ---
// express.json() parses incoming JSON bodies (like POST/PUT requests)
// WHY? Without this, req.body would be undefined when clients send JSON
app.use(express.json());

// --- Health Check Route ---
// A simple GET / route so we can verify the server is running
// WHY? It's the first thing you test — "is the server alive?"
app.get('/', (req, res) => {
    res.json({
        message: 'Node.js + Express Product API is running!',
        version: '1.0.0'
    });
});

// --- Start Server ---
const PORT = process.env.PORT || 3000;  // Read from .env, fallback to 3000

// --- STEP 7: Mount Product Routes ---
// WHY '/api/products'? RESTful convention: /api prefix + resource name (plural)
// All routes in productRoutes.js are now accessible under /api/products
app.use('/api/products', productRoutes);

// --- STEP 8: Global Error Handler ---
// WHY after all routes? Express processes middleware in order — errors from routes bubble down here
// WHY not before routes? If placed before, it would never catch route errors (they haven't happened yet)
app.use(errorHandler);

// STEP 2: Initialize the database BEFORE starting the server
// WHY async startup? We need the DB tables to exist before accepting requests
initializeDatabase()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server is running on http://localhost:${PORT}`);
            console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
        });
    })
    .catch((err) => {
        // If the DB connection fails, crash immediately — don't start a broken server
        console.error('Failed to initialize database:', err.message);
        process.exit(1);
    });
