import { Router, Response } from 'express';
import mongoose from 'mongoose';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import inMemoryStore from '../services/inMemoryStore';
import geminiService from '../services/geminiService';

const router = Router();

const isMongoConnected = () => mongoose.connection.readyState === 1;

// Get daily task
router.get('/daily', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        if (isMongoConnected()) {
            // TODO: Implement MongoDB version
            res.status(500).json({ error: 'MongoDB task fetching not yet implemented' });
        } else {
            // In-memory mode
            const user = inMemoryStore.findUserById(userId);
            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }
            if (!user.coupleId) {
                return res.json({
                    task: null,
                    needsSetup: true,
                    message: 'User not connected to a couple. Please connect with your partner first.'
                });
            }

            // Check if today's task already exists
            let task = inMemoryStore.findTodayTaskByCoupleId(user.coupleId);

            // If no task for today, create one using AI or fallback
            if (!task) {
                // Get onboarding data for context
                const onboarding = inMemoryStore.findOnboardingByUserId(userId);
                const recentFeedback = inMemoryStore.findFeedbackByCoupleId(user.coupleId, 5);
                const taskHistory = inMemoryStore.findTasksByCoupleId(user.coupleId);

                // Calculate engagement level based on recent feedback
                let engagementLevel: 'low' | 'medium' | 'high' = 'low';
                if (recentFeedback.length > 0) {
                    const avgSatisfaction = recentFeedback.reduce((sum: number, f: any) => sum + f.satisfactionLevel, 0) / recentFeedback.length;
                    engagementLevel = avgSatisfaction >= 4 ? 'high' : avgSatisfaction >= 2.5 ? 'medium' : 'low';
                }

                // Try to generate with AI, fallback to predefined fun tasks
                let taskData;
                try {
                    taskData = await geminiService.generateTask({
                        onboarding1: onboarding,
                        onboarding2: null,
                        recentFeedback,
                        taskHistory,
                        engagementLevel
                    });
                } catch (err) {
                    console.error('AI task generation failed, using fallback');
                    taskData = {
                        task_title: '🎬 Cozy Movie Night',
                        task_description: 'Pick a movie neither of you has seen, make popcorn, and enjoy together! Share your thoughts afterward.',
                        emotional_goal: 'Create quality time and shared experience',
                        intensity_level: engagementLevel,
                        task_category: 'date_night'
                    };
                }

                const newTaskData = {
                    coupleId: user.coupleId,
                    taskTitle: taskData.task_title,
                    taskDescription: taskData.task_description,
                    emotionalGoal: taskData.emotional_goal,
                    intensityLevel: taskData.intensity_level,
                    taskCategory: taskData.task_category,
                    status: 'active'
                };

                task = inMemoryStore.createTask(newTaskData);
            }

            res.json({
                task,
                message: 'Daily task retrieved'
            });
        }
    } catch (error) {
        console.error('Get daily task error:', error);
        res.status(500).json({ error: 'Failed to fetch task' });
    }
});

// Mark task complete
router.post('/:id/complete', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.userId;
        const taskId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        if (isMongoConnected()) {
            // TODO: Implement MongoDB version
            res.status(500).json({ error: 'MongoDB task completion not yet implemented' });
        } else {
            // In-memory mode
            const task = inMemoryStore.findTaskById(taskId);

            if (!task) {
                return res.status(404).json({ error: 'Task not found' });
            }

            // Update task status
            const updatedTask = inMemoryStore.updateTask(taskId, {
                status: 'completed',
                completedAt: new Date()
            });

            res.json({
                message: 'Task marked as complete',
                task: updatedTask
            });
        }
    } catch (error) {
        console.error('Complete task error:', error);
        res.status(500).json({ error: 'Failed to complete task' });
    }
});

// Get task history
router.get('/history', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        if (isMongoConnected()) {
            // TODO: Implement MongoDB version
            res.status(500).json({ error: 'MongoDB task history not yet implemented' });
        } else {
            // In-memory mode
            const user = inMemoryStore.findUserById(userId);
            if (!user || !user.coupleId) {
                return res.json({ tasks: [] });
            }

            const tasks = inMemoryStore.findTasksByCoupleId(user.coupleId);

            res.json({
                tasks,
                message: 'Task history retrieved (in-memory mode)'
            });
        }
    } catch (error) {
        console.error('Get task history error:', error);
        res.status(500).json({ error: 'Failed to fetch history' });
    }
});

export default router;

