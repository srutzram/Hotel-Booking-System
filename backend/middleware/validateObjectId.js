// middleware/validateObjectId.js
const mongoose = require('mongoose');

// Middleware to check if the provided ID is a valid Mongoose ObjectId
const validateObjectId = (req, res, next) => {
    // Check both hotelId (for details) and bookingId (for management)
    const id = req.params.id || req.params.hotelId || req.params.bookingId;

    // If the ID exists and is NOT a valid MongoDB ObjectId
    if (id && !mongoose.Types.ObjectId.isValid(id)) {
        // This is the error message the frontend is likely receiving, leading to the screenshot error.
        return res.status(400).json({ msg: 'Error: Invalid ID format.' });
    }
    next();
};

module.exports = validateObjectId;