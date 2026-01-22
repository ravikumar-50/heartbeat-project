import { Router, Response } from 'express';
import mongoose from 'mongoose';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import inMemoryStore from '../services/inMemoryStore';

const router = Router();

const isMongoConnected = () => mongoose.connection.readyState === 1;

// Simple sentiment analysis
const analyzeSentiment = (text: string, satisfactionLevel: number): 'positive' | 'neutral' | 'negative' => {
    if (satisfactionLevel >= 4) return 'positive';
    if (satisfactionLevel <= 2) return 'negative';

    const positiveWords = ['love', 'happy', 'great', 'wonderful', 'amazing', 'good', 'enjoy'];
    const negativeWords = ['hate', 'sad', 'bad', 'terrible', 'awful', 'difficult', 'hard'];

    const lowerText = text.toLowerCase();
    const hasPositive = positiveWords.some(word => lowerText.includes(word));
    const hasNegative = negativeWords.some(word => lowerText.includes(word));

    if (hasPositive && !hasNegative) return 'positive';
    if (hasNegative && !hasPositive) return 'negative';
    return 'neutral';
};

// Submit feedback
router.post('/submit', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const { taskId, emotionFelt, satisfactionLevel, textResponse } = req.body;

        if (!taskId || !emotionFelt || satisfactionLevel === undefined) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        if (isMongoConnected()) {
            // MongoDB version - not implemented
            res.status(500).json({ error: 'MongoDB feedback not yet implemented' });
        } else {
            // In-memory mode
            const user = inMemoryStore.findUserById(userId);
            if (!user || !user.coupleId) {
                return res.status(400).json({ error: 'User not connected to a couple' });
            }

            // Analyze sentiment
            const sentiment = analyzeSentiment(textResponse || '', satisfactionLevel);

            const feedbackData = {
                userId,
                taskId,
                coupleId: user.coupleId,
                emotionFelt,
                satisfactionLevel,
                textResponse: textResponse || '',
                sentiment
            };

            const feedback = inMemoryStore.createFeedback(feedbackData);

            res.json({
                message: 'Feedback submitted successfully',
                feedback
            });
        }
    } catch (error) {
        console.error('Feedback submission error:', error);
        res.status(500).json({ error: 'Failed to submit feedback' });
    }
});

// Get feedback history
router.get('/history', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        if (isMongoConnected()) {
            // MongoDB version - not implemented
            res.status(500).json({ error: 'MongoDB feedback history not yet implemented' });
        } else {
            // In-memory mode
            const user = inMemoryStore.findUserById(userId);
            if (!user || !user.coupleId) {
                return res.json({ feedback: [] });
            }

            const feedback = inMemoryStore.findFeedbackByCoupleId(user.coupleId);

            res.json({
                feedback,
                message: 'Feedback history retrieved (in-memory mode)'
            });
        }
    } catch (error) {
        console.error('Feedback history error:', error);
        res.status(500).json({ error: 'Failed to fetch history' });
    }
});

export default router;

