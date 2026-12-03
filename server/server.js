
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const db = require('./db');

const app = express();

// Import Routes
const authRoutes = require('./routes/authRoutes');
const materialRoutes = require('./routes/materialRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const orderRoutes = require('./routes/orderRoutes');
const adminRoutes = require('./routes/adminRoutes');

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Health Check API
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'BuildMart Backend is Running!'
    });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/materials', materialRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/categories', categoryRoutes);

// Test MySQL Connection
async function testDatabase() {
    try {
        const [rows] = await db.query(
            'SELECT DATABASE() AS database_name'
        );

        console.log('MySQL Connected Successfully!');
        console.log('Database:', rows[0].database_name);

        return true;
    } catch (error) {
        console.error('MySQL Connection Failed:', error.message);
        return false;
    }
}

// Server Configuration
const PORT = process.env.PORT || 5000;

// Start Server
app.listen(PORT, async () => {
    console.log('--------------------------------');
    console.log('BUILD MART BACKEND');
    console.log('--------------------------------');
    console.log(`Server: http://localhost:${PORT}`);

    await testDatabase();

    console.log('--------------------------------');
});
