
const express = require("express");
const router = express.Router();
const db = require("../db");

// GET My Orders - temporary local testing only
router.get("/my-orders", async (req, res) => {
    try {
        const [orders] = await db.query(
            "SELECT * FROM orders ORDER BY id DESC"
        );

        if (orders.length === 0) {
            return res.json({
                success: true,
                orders: []
            });
        }

        const orderIds = orders.map(order => order.id);
        const placeholders = orderIds.map(() => "?").join(",");

        const [items] = await db.query(
            `SELECT id, order_id, material_id, quantity, price
             FROM order_items
             WHERE order_id IN (${placeholders})`,
            orderIds
        );

        const result = orders.map(order => ({
            ...order,
            items: items.filter(
                item => item.order_id === order.id
            )
        }));

        res.json({
            success: true,
            orders: result
        });

    } catch (error) {
        console.error("My Orders Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch orders",
            error: error.message
        });
    }
});

module.exports = router;
