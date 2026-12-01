
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const db = require('./config/db');

const app = express();

app.use(cors({
    origin: 'http://localhost:5173'
}));

app.use(express.json());

app.get('/', (req, res) => {
    res.json({
        message: 'Expense Tracker API is running'
    });
});

// Test database connection
app.get('/api/health', async (req, res) => {
    try {
        await db.query('SELECT 1');

        res.json({
            status: 'success',
            database: 'connected'
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            status: 'error',
            database: 'disconnected'
        });
    }
});

// Temporary development endpoint
app.get('/api/categories', async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT * FROM Category'
        );

        res.json(rows);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Failed to retrieve categories'
        });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
