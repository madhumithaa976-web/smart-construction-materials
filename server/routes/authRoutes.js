
const express = require('express');
const router = express.Router();
const db = require('../db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// ==========================================
// CUSTOMER REGISTRATION
// POST /api/auth/register
// ==========================================

router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Name, email and password are required.'
            });
        }

        const cleanName = name.trim();
        const cleanEmail = email.trim().toLowerCase();

        if (cleanName.length < 2) {
            return res.status(400).json({
                success: false,
                message: 'Name must contain at least 2 characters.'
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            return res.status(400).json({
                success: false,
                message: 'Enter a valid email address.'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must contain at least 8 characters.'
            });
        }

        const [existingUsers] = await db.query(
            'SELECT id FROM users WHERE LOWER(email) = ? LIMIT 1',
            [cleanEmail]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'This email is already registered.'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const [result] = await db.query(
            `INSERT INTO users (name, email, password, role)
             VALUES (?, ?, ?, ?)`,
            [cleanName, cleanEmail, hashedPassword, 'customer']
        );

        return res.status(201).json({
            success: true,
            message: 'Customer account created successfully.',
            user: {
                id: result.insertId,
                name: cleanName,
                email: cleanEmail,
                role: 'customer'
            }
        });

    } catch (error) {
        console.error('Registration Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Registration failed. Please try again.'
        });
    }
});


// ==========================================
// SHARED LOGIN - ADMIN AND CUSTOMER
// POST /api/auth/login
// ==========================================

router.post('/login', async (req, res) => {
    try {
        console.log('\n========== LOGIN REQUEST ==========');

        const { email, password } = req.body || {};

        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password
        ) {
            console.log('Login failed: Missing email or password');

            return res.status(400).json({
                success: false,
                message: 'Email and password are required.'
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        console.log('Login email:', cleanEmail);

        // Find user in MySQL
        const [users] = await db.query(
            `SELECT id, name, email, password, role
             FROM users
             WHERE LOWER(email) = ?
             LIMIT 1`,
            [cleanEmail]
        );

        console.log('User found:', users.length > 0);

        if (users.length === 0) {
            console.log('Login failed: Account not found');

            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }

        const user = users[0];

        console.log('User ID:', user.id);
        console.log('User role:', user.role);
        console.log('Password hash exists:', Boolean(user.password));
        console.log('Password hash length:', user.password?.length);

        // Compare entered password with stored bcrypt hash
        const passwordMatch = await bcrypt.compare(
            password,
            user.password || ''
        );

        console.log('Password match:', passwordMatch);

        if (!passwordMatch) {
            console.log('Login failed: Password does not match');

            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }

        const role = String(user.role || '').trim().toLowerCase();

        if (!['admin', 'customer'].includes(role)) {
            console.log('Login failed: Invalid role');

            return res.status(403).json({
                success: false,
                message: 'This account does not have a valid role.'
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is missing in server/.env');
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                id: user.id,
                email: user.email,
                role: role
            },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        console.log('Login successful:', cleanEmail);
        console.log('===================================\n');

        return res.status(200).json({
            success: true,
            message: 'Login successful.',
            token: token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: role
            }
        });

    } catch (error) {
        console.error('Login Server Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Login failed due to a server error.'
        });
    }
});

module.exports = router;
