import { Router, Response } from 'express';
import { body } from 'express-validator';
import { nanoid } from 'nanoid';
import mongoose from 'mongoose';
import Couple from '../models/Couple';
import User from '../models/User';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { validate } from '../middleware/validation';
import inMemoryStore from '../services/inMemoryStore';

const router = Router();

const isMongoConnected = () => mongoose.connection.readyState === 1;

// Create invite code
router.post('/create-invite', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        if (isMongoConnected()) {
            const user = await User.findById(req.userId);

            if (!user) {
                res.status(404).json({ error: 'User not found' });
                return;
            }

            if (user.coupleId) {
                const existingCouple = await Couple.findById(user.coupleId);
                res.json({
                    message: 'Couple already exists',
                    inviteCode: existingCouple?.inviteCode,
                    coupleId: existingCouple?._id
                });
                return;
            }

            const couple = new Couple({
                partner1: user._id,
                status: 'pending'
            });

            await couple.save();

            user.coupleId = couple._id;
            await user.save();

            res.status(201).json({
                message: 'Invite code created',
                inviteCode: couple.inviteCode,
                coupleId: couple._id
            });
        } else {
            // In-memory storage
            const user = inMemoryStore.findUserById(req.userId!);

            if (!user) {
                res.status(404).json({ error: 'User not found' });
                return;
            }

            if (user.coupleId) {
                const existingCouple = inMemoryStore.findCoupleById(user.coupleId);
                res.json({
                    message: 'Couple already exists (demo mode)',
                    inviteCode: existingCouple?.inviteCode,
                    coupleId: existingCouple?._id
                });
                return;
            }

            const couple = inMemoryStore.createCouple({
                partner1: user._id,
                partner2: null,
                status: 'pending',
                inviteCode: nanoid(10)
            });

            user.coupleId = couple._id;

            res.status(201).json({
                message: 'Invite code created (demo mode)',
                inviteCode: couple.inviteCode,
                coupleId: couple._id
            });
        }
    } catch (error) {
        console.error('Create invite error:', error);
        res.status(500).json({ error: 'Failed to create invite' });
    }
});

// Accept invite
router.post(
    '/accept-invite',
    [
        authMiddleware,
        body('inviteCode').notEmpty().withMessage('Invite code is required'),
        validate
    ],
    async (req: AuthRequest, res: Response) => {
        try {
            const { inviteCode } = req.body;

            if (isMongoConnected()) {
                const user = await User.findById(req.userId);

                if (!user) {
                    res.status(404).json({ error: 'User not found' });
                    return;
                }

                if (user.coupleId) {
                    res.status(400).json({ error: 'Already in a couple' });
                    return;
                }

                const couple = await Couple.findOne({ inviteCode });

                if (!couple) {
                    res.status(404).json({ error: 'Invalid invite code' });
                    return;
                }

                if (couple.status === 'active') {
                    res.status(400).json({ error: 'Invite code already used' });
                    return;
                }

                couple.partner2 = user._id;
                couple.status = 'active';
                await couple.save();

                user.coupleId = couple._id;
                user.partnerId = couple.partner1;
                await user.save();

                const partner1 = await User.findById(couple.partner1);
                if (partner1) {
                    partner1.partnerId = user._id;
                    await partner1.save();
                }

                res.json({
                    message: 'Successfully connected with partner',
                    coupleId: couple._id
                });
            } else {
                // In-memory storage
                const user = inMemoryStore.findUserById(req.userId!);

                if (!user) {
                    res.status(404).json({ error: 'User not found' });
                    return;
                }

                if (user.coupleId) {
                    res.status(400).json({ error: 'Already in a couple' });
                    return;
                }

                const couple = inMemoryStore.findCoupleByInviteCode(inviteCode);

                if (!couple) {
                    res.status(404).json({ error: 'Invalid invite code' });
                    return;
                }

                if (couple.status === 'active') {
                    res.status(400).json({ error: 'Invite code already used' });
                    return;
                }

                couple.partner2 = user._id;
                couple.status = 'active';

                user.coupleId = couple._id;
                user.partnerId = couple.partner1;

                const partner1 = inMemoryStore.findUserById(couple.partner1);
                if (partner1) {
                    partner1.partnerId = user._id;
                }

                res.json({
                    message: 'Successfully connected with partner (demo mode)',
                    coupleId: couple._id
                });
            }
        } catch (error) {
            console.error('Accept invite error:', error);
            res.status(500).json({ error: 'Failed to accept invite' });
        }
    }
);

// Get couple status
router.get('/status', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        if (isMongoConnected()) {
            const user = await User.findById(req.userId);

            if (!user) {
                res.status(404).json({ error: 'User not found' });
                return;
            }

            if (!user.coupleId) {
                res.json({ hasCouple: false });
                return;
            }

            const couple = await Couple.findById(user.coupleId)
                .populate('partner1', 'name email')
                .populate('partner2', 'name email');

            res.json({
                hasCouple: true,
                couple: {
                    id: couple?._id,
                    status: couple?.status,
                    partner1: couple?.partner1,
                    partner2: couple?.partner2,
                    inviteCode: couple?.inviteCode
                }
            });
        } else {
            // In-memory storage
            const user = inMemoryStore.findUserById(req.userId!);

            if (!user) {
                res.status(404).json({ error: 'User not found' });
                return;
            }

            if (!user.coupleId) {
                res.json({ hasCouple: false });
                return;
            }

            const couple = inMemoryStore.findCoupleById(user.coupleId);
            const partner1 = couple?.partner1 ? inMemoryStore.findUserById(couple.partner1) : null;
            const partner2 = couple?.partner2 ? inMemoryStore.findUserById(couple.partner2) : null;

            res.json({
                hasCouple: true,
                couple: {
                    id: couple?._id,
                    status: couple?.status,
                    partner1: partner1 ? { name: partner1.name, email: partner1.email } : null,
                    partner2: partner2 ? { name: partner2.name, email: partner2.email } : null,
                    inviteCode: couple?.inviteCode
                }
            });
        }
    } catch (error) {
        console.error('Get couple status error:', error);
        res.status(500).json({ error: 'Failed to fetch couple status' });
    }
});

export default router;
