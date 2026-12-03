
const express = require('express');
const router = express.Router();

const db = require('../db');

// GET all materials
router.get('/', async (req, res) => {
    try {
        const [products] = await db.query(`
            SELECT
                p.id,
                p.brand,
                p.product_name,
                p.price,
                p.unit,
                p.image_url,
                p.stock_quantity,
                c.name AS category_name
            FROM bm_products p
            JOIN bm_categories c
                ON p.category_id = c.id
            ORDER BY p.id DESC
        `);

        res.status(200).json({
            success: true,
            count: products.length,
            products: products
        });

    } catch (error) {
        console.error('Materials API Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to fetch materials',
            error: error.message
        });
    }
});

// GET material by ID
router.get('/:id', async (req, res) => {
    try {
        const [products] = await db.query(
            `SELECT p.*, c.name AS category_name
             FROM bm_products p
             JOIN bm_categories c ON p.category_id = c.id
             WHERE p.id = ?`,
            [req.params.id]
        );

        if (products.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Material not found'
            });
        }

        res.json({
            success: true,
            product: products[0]
        });

    } catch (error) {
        console.error('Material Details Error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Unable to fetch material'
        });
    }
});

module.exports = router;
