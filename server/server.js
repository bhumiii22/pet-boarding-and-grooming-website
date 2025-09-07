require('dotenv').config(); // Load environment variables
const express = require('express');
const cors = require('cors'); // For cross-origin requests
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
// const bookingRoutes = require('./routes/bookingRoutes'); // Will add later

connectDB(); // Connect to MongoDB

const app = express();

app.use(express.json()); // Body parser for JSON
app.use(cors()); // Enable CORS for all routes (adjust for production)

// API Routes
app.use('/api/auth', authRoutes);
// app.use('/api/bookings', bookingRoutes); // Uncomment when you create this

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));