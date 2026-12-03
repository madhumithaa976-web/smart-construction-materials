
const express = require('express');
const router = express.Router();
const db = require('../db');

// GET all categories
router.get('/', async (req, res) => {
    try {
        const [categories] = await db.query(
            'SELECT id, name, image_url FROM bm_categories ORDER BY id ASC'
        );

        res.status(200).json({
            success: true,
            categories
        });

    } catch (error) {
        console.error('Fetch categories error:', error);

        res.status(500).json({
            success: false,
            message: 'Failed to fetch categories'
        });
    }
});

module.exports = router;
