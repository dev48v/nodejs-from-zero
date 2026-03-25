/*
 * =============================================
 * STEP 5: Service - ProductService.js
 * =============================================
 * The service layer sits between the controller and the model.
 * It contains business logic and converts between DTOs and DB entities.
 *
 * KEY CONCEPTS:
 *   - Controller handles HTTP (req/res) → Service handles logic → Model handles SQL
 *   - WHY a service layer? Same reason as Java:
 *     1. Controllers stay thin (only HTTP concerns)
 *     2. Business rules live in one place (easy to test and change)
 *     3. Multiple controllers could reuse the same service
 *   - The service calls the Model for DB access and the DTO for data shaping
 */

const Product = require('../models/Product');
const { toDto, toEntity, toDtoList } = require('../dto/ProductDTO');

// --- Get All Products ---
// Fetches every product and converts them to DTOs
async function getAllProducts() {
    const products = await Product.findAll();
    return toDtoList(products);  // WHY toDtoList? We never expose raw DB rows to the client
}

// --- Get Product by ID ---
// Fetches a single product; throws if not found
// WHY throw here instead of returning null?
//   - The controller doesn't need to check for null — it just catches the error
//   - Consistent error handling: "not found" always becomes a 404
async function getProductById(id) {
    const product = await Product.findById(id);
    if (!product) {
        const error = new Error(`Product with id ${id} not found`);
        error.statusCode = 404;  // WHY set statusCode? Our error handler (Step 8) will read this
        throw error;
    }
    return toDto(product);
}

// --- Create Product ---
// Validates input, saves to DB, returns the created product as a DTO
async function createProduct(requestBody) {
    // WHY validate here and not in the controller?
    //   - Validation is business logic — "a product MUST have a name and price"
    //   - If we add another controller (e.g., GraphQL), the same rules apply
    if (!requestBody.name || requestBody.price === undefined) {
        const error = new Error('Name and price are required');
        error.statusCode = 400;  // 400 = Bad Request
        throw error;
    }

    const entity = toEntity(requestBody);       // Convert request body → DB-ready object
    const created = await Product.create(entity); // Insert into DB
    return toDto(created);                        // Convert DB row → API response
}

// --- Update Product ---
// Checks that the product exists, then updates it
async function updateProduct(id, requestBody) {
    // WHY check existence first?
    //   - UPDATE ... WHERE id = 999 silently succeeds with 0 affected rows
    //   - We want to explicitly return 404, not pretend the update worked
    const existing = await Product.findById(id);
    if (!existing) {
        const error = new Error(`Product with id ${id} not found`);
        error.statusCode = 404;
        throw error;
    }

    if (!requestBody.name || requestBody.price === undefined) {
        const error = new Error('Name and price are required');
        error.statusCode = 400;
        throw error;
    }

    const entity = toEntity(requestBody);
    const updated = await Product.update(id, entity);
    return toDto(updated);
}

// --- Delete Product ---
// Checks that the product exists, then deletes it
async function deleteProduct(id) {
    const existing = await Product.findById(id);
    if (!existing) {
        const error = new Error(`Product with id ${id} not found`);
        error.statusCode = 404;
        throw error;
    }

    await Product.remove(id);
    // WHY no return value? DELETE responses typically have no body (HTTP 204)
}

module.exports = { getAllProducts, getProductById, createProduct, updateProduct, deleteProduct };
