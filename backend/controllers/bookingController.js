const Booking = require('../models/bookingModel');

const createBooking = async (req, res) => {
    try {
        console.log("📥 Booking Request Body:", req.body); // 👈 Add this

        const { userId, hotelId, checkIn, checkOut } = req.body;

        if (!userId || !hotelId || !checkIn || !checkOut) {
            console.warn("⚠️ Missing required fields:", { userId, hotelId, checkIn, checkOut });
            return res.status(400).json({ message: 'All fields are required' });
        }

        const booking = await Booking.create({ userId, hotelId, checkIn, checkOut });
        console.log("✅ Booking created successfully:", booking);

        res.status(201).json({ message: 'Booking successful', booking });
    } catch (err) {
        console.error('❌ Error creating booking:', err);
        res.status(500).json({ message: 'Error creating booking', error: err.message });
    }
};

const getUserBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ userId: req.params.userId }).populate('hotelId');
        res.json(bookings);
    } catch (err) {
        console.error('❌ Error fetching bookings:', err);
        res.status(500).json({ message: 'Error fetching bookings' });
    }
};

module.exports = { createBooking, getUserBookings };
