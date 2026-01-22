import { Router, Response } from 'express';
import { body } from 'express-validator';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import User from '../models/User';
import { validate } from '../middleware/validation';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import inMemoryStore from '../services/inMemoryStore';

const router = Router();

// Check if MongoDB is connected
const isMongoConnected = () => mongoose.connection.readyState === 1;

// Register
router.post(
    '/register',
    [
        body('name').trim().notEmpty().withMessage('Name is required'),
        body('email').isEmail().withMessage('Valid email is required'),
        body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
        validate
    ],
    async (req, res: Response) => {
        try {
            const { name, email, password } = req.body;

            if (isMongoConnected()) {
                // Use MongoDB
                const existingUser = await User.findOne({ email });
                if (existingUser) {
                    res.status(400).json({ error: 'Email already registered' });
                    return;
                }

                const user = new User({ name, email, password });
                await user.save();

                const token = jwt.sign(
                    { userId: user._id },
                    process.env.JWT_SECRET || 'default-secret',
                    { expiresIn: '30d' }
                );

                res.status(201).json({
                    message: 'User registered successfully',
                    token,
                    user: {
                        id: user._id,
                        name: user.name,
                        email: user.email,
                        onboardingCompleted: user.onboardingCompleted
                    }
                });
            } else {
                // Use in-memory storage
                const existing = inMemoryStore.findUserByEmail(email);
                if (existing) {
                    res.status(400).json({ error: 'Email already registered' });
                    return;
                }

                const hashedPassword = await bcrypt.hash(password, 10);
                const user = inMemoryStore.createUser({
                    name,
                    email,
                    password: hashedPassword,
                    onboardingCompleted: false
                });

                const token = jwt.sign(
                    { userId: user._id },
                    process.env.JWT_SECRET || 'default-secret',
                    { expiresIn: '30d' }
                );

                res.status(201).json({
                    message: 'User registered successfully (demo mode)',
                    token,
                    user: {
                        id: user._id,
                        name: user.name,
                        email: user.email,
                        onboardingCompleted: user.onboardingCompleted
                    }
                });
            }
        } catch (error: any) {
            console.error('Registration error:', error);
            res.status(500).json({ error: 'Registration failed' });
        }
    }
);

// Login
router.post(
    '/login',
    [
        body('email').isEmail().withMessage('Valid email is required'),
        body('password').notEmpty().withMessage('Password is required'),
        validate
    ],
    async (req, res: Response) => {
        try {
            const { email, password } = req.body;

            if (isMongoConnected()) {
                // Use MongoDB
                const user = await User.findOne({ email });
                if (!user) {
                    res.status(401).json({ error: 'Invalid credentials' });
                    return;
                }

                const isMatch = await user.comparePassword(password);
                if (!isMatch) {
                    res.status(401).json({ error: 'Invalid credentials' });
                    return;
                }

                const token = jwt.sign(
                    { userId: user._id },
                    process.env.JWT_SECRET || 'default-secret',
                    { expiresIn: '30d' }
                );

                res.json({
                    message: 'Login successful',
                    token,
                    user: {
                        id: user._id,
                        name: user.name,
                        email: user.email,
                        onboardingCompleted: user.onboardingCompleted,
                        coupleId: user.coupleId,
                        partnerId: user.partnerId
                    }
                });
            } else {
                // Use in-memory storage
                const user = inMemoryStore.findUserByEmail(email);
                if (!user) {
                    res.status(401).json({ error: 'Invalid credentials' });
                    return;
                }

                const isMatch = await bcrypt.compare(password, user.password);
                if (!isMatch) {
                    res.status(401).json({ error: 'Invalid credentials' });
                    return;
                }

                const token = jwt.sign(
                    { userId: user._id },
                    process.env.JWT_SECRET || 'default-secret',
                    { expiresIn: '30d' }
                );

                res.json({
                    message: 'Login successful (demo mode)',
                    token,
                    user: {
                        id: user._id,
                        name: user.name,
                        email: user.email,
                        onboardingCompleted: user.onboardingCompleted,
                        coupleId: user.coupleId,
                        partnerId: user.partnerId
                    }
                });
            }
        } catch (error) {
            console.error('Login error:', error);
            res.status(500).json({ error: 'Login failed' });
        }
    }
);

// Get current user
router.get('/me', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        if (isMongoConnected()) {
            const user = await User.findById(req.userId).select('-password');

            if (!user) {
                res.status(404).json({ error: 'User not found' });
                return;
            }

            res.json({ user });
        } else {
            const user = inMemoryStore.findUserById(req.userId!);

            if (!user) {
                res.status(404).json({ error: 'User not found' });
                return;
            }

            const { password, ...userWithoutPassword } = user;
            res.json({ user: userWithoutPassword });
        }
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ error: 'Failed to fetch user' });
    }
});

export default router;
