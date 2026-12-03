const router = require('express').Router();
const db = require('../config/db');
const { auth, adminOnly } = require('../middleware/auth');

router.get('/stats', auth, adminOnly, async (req, res) => {
  const [[{ users }]] = await db.query('SELECT COUNT(*) AS users FROM users');
  const [[{ materials }]] = await db.query('SELECT COUNT(*) AS materials FROM materials');
  const [[{ orders }]] = await db.query('SELECT COUNT(*) AS orders FROM orders');
  const [[{ revenue }]] = await db.query('SELECT IFNULL(SUM(total_amount),0) AS revenue FROM orders');
  res.json({ users, materials, orders, revenue });
});

router.get('/orders', auth, adminOnly, async (req, res) => {
  const [orders] = await db.query(`SELECT o.*, u.name AS customer FROM orders o JOIN users u ON u.id=o.user_id ORDER BY o.id DESC LIMIT 10`);
  res.json({ data: orders });
});

router.put('/orders/:id/status', auth, adminOnly, async (req, res) => {
  await db.query('UPDATE orders SET status=? WHERE id=?', [req.body.status, req.params.id]);
  res.json({ message: 'Updated' });
});
module.exports = router;