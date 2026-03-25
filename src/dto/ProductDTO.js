/*
 * =============================================
 * STEP 4: DTO - ProductDTO.js
 * =============================================
 * DTO = Data Transfer Object.
 * It controls WHAT data the API sends back to the client.
 *
 * KEY CONCEPTS:
 *   - The database row has ALL columns (including internal ones like updated_at)
 *   - The client doesn't need to see everything — DTOs let us pick what to expose
 *   - toDto()   → converts a DB row into a clean API response
 *   - toEntity() → converts a client request body into DB-ready data
 *
 * WHY bother with DTOs in JavaScript?
 *   - Same reason as Java: separation of concerns
 *   - If the DB schema changes, only the DTO mapping needs updating — not every controller
 *   - You can add computed fields (like "priceFormatted") without changing the DB
 */

// --- DB Row → API Response ---
// Takes a raw database row and returns only the fields the client should see
function toDto(product) {
    if (!product) return null;  // Safety check — findById can return undefined

    return {
        id: product.id,
        name: product.name,
        description: product.description,
        price: parseFloat(product.price),       // WHY parseFloat? MySQL DECIMAL comes as a string in mysql2
        quantity: product.quantity,
        createdAt: product.created_at,           // WHY rename? JS convention is camelCase, DB convention is snake_case
        updatedAt: product.updated_at
    };
}

// --- API Request Body → DB Data ---
// Takes the JSON body from a POST/PUT request and extracts only the fields we need
// WHY? Prevents clients from injecting extra fields (like id or created_at)
function toEntity(requestBody) {
    return {
        name: requestBody.name,
        description: requestBody.description || null,  // WHY || null? If not provided, store NULL in DB
        price: requestBody.price,
        quantity: requestBody.quantity || 0              // WHY || 0? Default to zero stock if not specified
    };
}

// --- Convert an array of DB rows to DTOs ---
function toDtoList(products) {
    return products.map(toDto);  // WHY .map()? Applies toDto to every element in the array
}

module.exports = { toDto, toEntity, toDtoList };
