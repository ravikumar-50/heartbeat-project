import { Router, Response } from 'express';
import mongoose from 'mongoose';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import inMemoryStore from '../services/inMemoryStore';

const router = Router();

const isMongoConnected = () => mongoose.connection.readyState === 1;

// Submit onboarding
router.post('/submit', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        if (isMongoConnected()) {
            // MongoDB version - not implemented
            res.status(500).json({ error: 'MongoDB onboarding not yet implemented' });
        } else {
            // In-memory mode
            const user = inMemoryStore.findUserById(userId);
            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }

            // Store onboarding data
            const onboardingData = {
                userId,
                coupleId: user.coupleId,
                communicationStyle: req.body.communicationStyle,
                emotionalNeeds: req.body.emotionalNeeds,
                comfortLevel: req.body.comfortLevel,
                preferences: req.body.preferences || {}
            };

            inMemoryStore.createOnboarding(onboardingData);

            // Mark user as onboarded
            inMemoryStore.updateUser(userId, { onboardingCompleted: true });

            res.json({
                message: 'Onboarding completed successfully',
                onboarding: onboardingData
            });
        }
    } catch (error) {
        console.error('Onboarding submission error:', error);
        res.status(500).json({ error: 'Failed to submit onboarding' });
    }
});

// Check onboarding status
router.get('/status', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const user = inMemoryStore.findUserById(userId);
        const onboarding = inMemoryStore.findOnboardingByUserId(userId);

        res.json({
            completed: user?.onboardingCompleted || false,
            data: onboarding,
            message: 'Onboarding status retrieved (in-memory mode)'
        });
    } catch (error) {
        console.error('Onboarding status error:', error);
        res.status(500).json({ error: 'Failed to fetch status' });
    }
});

export default router;

