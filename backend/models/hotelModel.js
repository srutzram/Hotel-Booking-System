const mongoose = require('mongoose');

const hotelSchema = new mongoose.Schema({
    name: { type: String, required: true },
    location: { type: String, required: true },
    price: { type: Number, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    amenities: [{ type: String }],
    imageUrl: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Hotel', hotelSchema);
