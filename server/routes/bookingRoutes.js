const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const Booking = require('../models/Booking');

// @route   GET /api/bookings/available-slots
// @desc    Get available slots for a service on a given date
// @access  Private (or Public if you want to show availability before login)
router.get('/available-slots', protect, async (req, res) => {
    const { service, date } = req.query; // e.g., ?service=Pet Grooming&date=2023-11-20

    if (!service || !date) {
        return res.status(400).json({ message: 'Service and date are required.' });
    }

    // In a real application, you'd query the database for existing bookings
    // for this service and date, and calculate available slots.
    // For simplicity, we'll return a static set of slots.
    const allPossibleSlots = ['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM'];

    try {
        const bookingsOnDate = await Booking.find({
            service,
            date: new Date(date), // Ensure date object for comparison
            status: { $in: ['Pending', 'Confirmed'] } // Consider these as taken
        });

        const bookedTimes = bookingsOnDate.map(b => b.time);
        const availableSlots = allPossibleSlots.filter(slot => !bookedTimes.includes(slot));

        res.json({ slots: availableSlots });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});


// @route   POST /api/bookings
// @desc    Create a new booking
// @access  Private
router.post('/', protect, async (req, res) => {
    const { serviceName, date, time, notes } = req.body;

    try {
        // Basic validation
        if (!serviceName || !date || !time) {
            return res.status(400).json({ message: 'Please include service, date, and time' });
        }

        // Check for double booking (simplified)
        const existingBooking = await Booking.findOne({
            user: req.user._id,
            date: new Date(date),
            time,
            status: { $in: ['Pending', 'Confirmed'] }
        });

        if (existingBooking) {
            return res.status(400).json({ message: 'You already have a booking for this time slot.' });
        }

        const newBooking = new Booking({
            user: req.user._id,
            service: serviceName,
            date: new Date(date),
            time,
            notes,
            status: 'Pending' // Initial status
        });

        const createdBooking = await newBooking.save();

        // In a real app, you might send a confirmation email here
        res.status(201).json({
            message: 'Booking created successfully!',
            booking: createdBooking
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;