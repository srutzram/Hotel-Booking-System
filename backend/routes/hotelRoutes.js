const express = require('express');
const router = express.Router();
const { getHotels, addHotel, deleteHotel } = require('../controllers/hotelController');

router.get('/', getHotels);
router.post('/add', addHotel);
router.delete('/:id', deleteHotel);

module.exports = router;
