/*
 * =============================================
 * STEP 8: Error Handler - errorHandler.js
 * =============================================
 * This is a global error-handling middleware for Express.
 * Every error thrown or passed via next(error) ends up here.
 *
 * KEY CONCEPTS:
 *   - Express error middleware has 4 parameters: (err, req, res, next)
 *     WHY 4? Express uses the parameter count to identify it as an error handler
 *     (a regular middleware has 3: req, res, next)
 *   - We check err.statusCode to decide the HTTP status (400, 404, 500, etc.)
 *   - In development, we include the stack trace; in production, we hide it
 *   - This is like Spring Boot's @ControllerAdvice / GlobalExceptionHandler
 */

function errorHandler(err, req, res, next) {
    // --- Determine the HTTP status code ---
    // WHY err.statusCode || 500?
    //   - Our service layer sets statusCode (400 for bad input, 404 for not found)
    //   - Unexpected errors (like DB connection failure) have no statusCode → default to 500
    const statusCode = err.statusCode || 500;

    // --- Log the error ---
    // WHY always log? Even handled errors should be visible in the server console
    // In production, you'd send this to a logging service (like CloudWatch or Datadog)
    console.error(`[ERROR] ${statusCode} - ${err.message}`);
    if (statusCode === 500) {
        // WHY only log stack for 500? 400/404 are expected (user errors) — 500 means something broke
        console.error(err.stack);
    }

    // --- Send the error response ---
    res.status(statusCode).json({
        error: {
            status: statusCode,
            message: err.message,
            // WHY conditional stack? Helpful in development, but a security risk in production
            // (stack traces reveal file paths, library versions, etc.)
            ...(process.env.NODE_ENV !== 'production' && { stack: err.stack })
        }
    });
}

module.exports = errorHandler;
