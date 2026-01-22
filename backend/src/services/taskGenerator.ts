import geminiService from './geminiService';
import Onboarding from '../models/Onboarding';
import Feedback from '../models/Feedback';
import Task from '../models/Task';
import mongoose from 'mongoose';

class TaskGeneratorService {
    async generateDailyTask(coupleId: mongoose.Types.ObjectId): Promise<any> {
        try {
            // Get onboarding data for both partners
            const onboardingData = await Onboarding.find({ coupleId }).limit(2);

            if (onboardingData.length < 2) {
                throw new Error('Both partners must complete onboarding first');
            }

            // Get recent feedback (last 7 days)
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

            const recentFeedback = await Feedback.find({
                coupleId,
                submittedAt: { $gte: sevenDaysAgo }
            }).sort({ submittedAt: -1 }).limit(10);

            // Get task history (last 14 days)
            const fourteenDaysAgo = new Date();
            fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

            const taskHistory = await Task.find({
                coupleId,
                generatedAt: { $gte: fourteenDaysAgo }
            }).sort({ generatedAt: -1 });

            // Determine engagement level
            const engagementLevel = this.calculateEngagementLevel(recentFeedback);

            // Generate task using Gemini
            const taskData = await geminiService.generateTask({
                onboarding1: onboardingData[0],
                onboarding2: onboardingData[1],
                recentFeedback,
                taskHistory,
                engagementLevel
            });

            // Create and save the task
            const newTask = new Task({
                coupleId,
                taskTitle: taskData.task_title,
                taskDescription: taskData.task_description,
                emotionalGoal: taskData.emotional_goal,
                intensityLevel: taskData.intensity_level,
                taskCategory: taskData.task_category,
                status: 'active'
            });

            await newTask.save();
            return newTask;
        } catch (error) {
            console.error('Task generation error:', error);
            throw error;
        }
    }

    private calculateEngagementLevel(recentFeedback: any[]): 'low' | 'medium' | 'high' {
        if (recentFeedback.length === 0) {
            return 'low';
        }

        const avgSatisfaction = recentFeedback.reduce((sum, f) => sum + f.satisfactionLevel, 0) / recentFeedback.length;
        const negativeFeedback = recentFeedback.filter(f => f.sentiment === 'negative').length;

        if (negativeFeedback > recentFeedback.length / 2) {
            return 'low';
        } else if (avgSatisfaction >= 4) {
            return 'high';
        } else {
            return 'medium';
        }
    }
}

export default new TaskGeneratorService();
