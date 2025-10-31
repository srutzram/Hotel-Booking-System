const jwt = require('jsonwebtoken');
const User = require('../models/userModel'); // Ensure this path is correct for your User model

/**
 * Middleware to protect routes: verifies JWT token and attaches user data (req.user).
 */
const protect = async (req, res, next) => {
    let token;

    // 1. Check if token exists in the Authorization header
    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        try {
            // Get token from header (removes 'Bearer ')
            token = req.headers.authorization.split(' ')[1];

            // Verify token using the secret key
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Fetch user data based on the ID in the token payload
            // .select('-password') excludes the password field
            req.user = await User.findById(decoded.id).select('-password');

            // Debug check for database retrieval success
            if (!req.user) {
                console.error('DEBUG: User not found in DB from token ID!');
            } else {
                console.log('DEBUG: SUCCESS! User found:', req.user.email, req.user.role);
            }

            // Proceed to the next middleware or route handler (admin or controller function)
            next();

        } catch (error) {
            console.error('Token verification error:', error.message);
            // 401 Unauthorized - Token is invalid or expired
            res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }

    if (!token) {
        // 401 Unauthorized - No token provided
        res.status(401).json({ message: 'Not authorized, no token' });
    }
};

/**
 * Middleware to restrict access to Admin users only.
 * This should be used AFTER the 'protect' middleware.
 */
const admin = (req, res, next) => {
    // The previous 'protect' middleware must have successfully attached req.user
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        // 403 Forbidden - User is logged in but does not have the admin role
        res.status(403).json({ message: 'Not authorized as an admin' });
    }
};

// FIX: Correctly export both functions using module.exports
module.exports = { protect, admin };