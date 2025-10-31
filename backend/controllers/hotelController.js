// backend/controllers/hotelController.js
const Hotel = require('../models/hotelModel');

// Get all hotels
const getHotels = async (req, res) => {
    try {
        const hotels = await Hotel.find();
        res.json(hotels);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching hotels', error });
    }
};

// Add new hotel
// Add new hotel
const addHotel = async (req, res) => {
    try {
        console.log("📩 Received hotel data:", req.body); // Debug log

        const { name, location, price, rating, amenities, imageUrl } = req.body;

        // Optional role check
        if (req.body.role && req.body.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied: Admin only' });
        }

        const newHotel = new Hotel({
            name,
            location,
            price,
            rating,
            amenities,
            imageUrl
        });

        await newHotel.save();
        console.log("✅ Hotel saved successfully:", newHotel);

        res.status(201).json({ message: 'Hotel added successfully', hotel: newHotel });
    } catch (error) {
        console.error('❌ Error adding hotel:', error);
        res.status(500).json({ message: 'Error adding hotel', error: error.message });
    }
};
// Delete a hotel by ID
const deleteHotel = async (req, res) => {
    try {
        const hotel = await Hotel.findById(req.params.id);
        if (!hotel) {
            return res.status(404).json({ message: 'Hotel not found' });
        }

        await Hotel.deleteOne({ _id: req.params.id });
        res.json({ message: 'Hotel deleted successfully' });
    } catch (error) {
        console.error('Error deleting hotel:', error);
        res.status(500).json({ message: 'Error deleting hotel', error });
    }
};

module.exports = { getHotels, addHotel, deleteHotel };

