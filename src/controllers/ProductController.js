/*
 * =============================================
 * STEP 6: Controller - ProductController.js
 * =============================================
 * Controllers handle the HTTP layer: they read the request (req),
 * call the service, and send the response (res).
 *
 * KEY CONCEPTS:
 *   - Each function receives (req, res, next) — the Express handler signature
 *   - req.params.id → URL parameters (e.g., /api/products/5 → id = "5")
 *   - req.body → parsed JSON from the request body (thanks to express.json())
 *   - res.status(201).json({...}) → sets HTTP status and sends JSON
 *   - next(error) → passes errors to the global error handler (Step 8)
 *   - WHY try/catch + next(error)? Express doesn't catch async errors automatically
 */

const ProductService = require('../services/ProductService');

// --- GET /api/products ---
// Returns all products (HTTP 200)
async function getAll(req, res, next) {
    try {
        const products = await ProductService.getAllProducts();
        res.json(products);  // WHY no .status()? Default is 200 — the most common response
    } catch (error) {
        next(error);  // WHY next? Delegates to the global error handler instead of crashing
    }
}

// --- GET /api/products/:id ---
// Returns one product by ID (HTTP 200) or 404 if not found
async function getById(req, res, next) {
    try {
        // WHY parseInt? req.params.id is always a string — the DB expects a number
        const product = await ProductService.getProductById(parseInt(req.params.id));
        res.json(product);
    } catch (error) {
        next(error);
    }
}

// --- POST /api/products ---
// Creates a new product (HTTP 201)
// WHY 201 instead of 200? HTTP spec: 201 = "Created" — a new resource was successfully made
async function create(req, res, next) {
    try {
        const product = await ProductService.createProduct(req.body);
        res.status(201).json(product);
    } catch (error) {
        next(error);
    }
}

// --- PUT /api/products/:id ---
// Updates an existing product (HTTP 200) or 404 if not found
async function update(req, res, next) {
    try {
        const product = await ProductService.updateProduct(parseInt(req.params.id), req.body);
        res.json(product);
    } catch (error) {
        next(error);
    }
}

// --- DELETE /api/products/:id ---
// Deletes a product (HTTP 204 No Content) or 404 if not found
// WHY 204? The resource is gone — there's nothing to send back
async function remove(req, res, next) {
    try {
        await ProductService.deleteProduct(parseInt(req.params.id));
        res.status(204).send();  // WHY .send()? .json() with no body would send "null"
    } catch (error) {
        next(error);
    }
}

module.exports = { getAll, getById, create, update, remove };
