/*
 * =============================================
 * STEP 7: Routes - productRoutes.js
 * =============================================
 * This file wires HTTP methods + URL paths to controller functions.
 * It uses Express Router — a mini isolated "app" that handles a group of related routes.
 *
 * KEY CONCEPTS:
 *   - express.Router() creates a modular route handler
 *   - WHY a separate routes file?
 *     1. Keeps app.js clean — it just mounts routers, doesn't define every route
 *     2. Each resource (products, users, orders) gets its own router file
 *     3. Easy to see all endpoints for a resource in one place
 *   - The router is mounted in app.js with: app.use('/api/products', productRoutes)
 *     So router.get('/') actually becomes GET /api/products
 */

const express = require('express');
const router = express.Router();  // WHY Router()? It's a mini-app that we plug into the main app

const ProductController = require('../controllers/ProductController');

// --- Route Definitions ---
// Each route maps: HTTP METHOD + PATH → Controller Function
//
// NOTE: The paths here are RELATIVE to where this router is mounted.
//       If mounted at '/api/products', then '/' = '/api/products'
//       and '/:id' = '/api/products/:id'

router.get('/', ProductController.getAll);          // GET    /api/products       → list all
router.get('/:id', ProductController.getById);      // GET    /api/products/:id   → get one
router.post('/', ProductController.create);         // POST   /api/products       → create
router.put('/:id', ProductController.update);       // PUT    /api/products/:id   → update
router.delete('/:id', ProductController.remove);    // DELETE /api/products/:id   → delete

module.exports = router;
