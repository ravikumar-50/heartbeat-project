import { GoogleGenerativeAI } from '@google/generative-ai';

class GeminiService {
    private genAI: GoogleGenerativeAI | null = null;
    private model: any = null;

    constructor() {
        const apiKey = process.env.GEMINI_API_KEY;

        if (apiKey && apiKey !== 'your-gemini-api-key-here') {
            this.genAI = new GoogleGenerativeAI(apiKey);
            this.model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
            console.log('✅ Gemini AI connected successfully');
        } else {
            console.warn('⚠️  Gemini API key not configured. Using fallback task generation.');
        }
    }

    async generateTask(context: {
        onboarding1: any;
        onboarding2: any;
        recentFeedback: any[];
        taskHistory: any[];
        engagementLevel: 'low' | 'medium' | 'high';
    }): Promise<{
        task_title: string;
        task_description: string;
        emotional_goal: string;
        intensity_level: 'low' | 'medium' | 'high';
        task_category: string;
    }> {
        try {
            if (!this.model) {
                return this.getFallbackTask(context.engagementLevel);
            }

            const prompt = this.buildTaskGenerationPrompt(context);
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();

            // Extract JSON from response
            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const taskData = JSON.parse(jsonMatch[0]);
                return taskData;
            }

            return this.getFallbackTask(context.engagementLevel);
        } catch (error) {
            console.error('Gemini API error:', error);
            return this.getFallbackTask(context.engagementLevel);
        }
    }

    async analyzeSentiment(feedbackText: string): Promise<{
        sentiment: 'positive' | 'neutral' | 'negative';
        emotions: string[];
        intensity: number;
    }> {
        try {
            if (!this.model || !feedbackText) {
                return { sentiment: 'neutral', emotions: [], intensity: 5 };
            }

            const prompt = `Analyze the emotional sentiment of this feedback from a couple's relationship activity:
"${feedbackText}"

Return ONLY valid JSON with this exact structure:
{
  "sentiment": "positive|neutral|negative",
  "emotions": ["emotion1", "emotion2"],
  "intensity": 1-10
}`;

            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();

            const jsonMatch = text.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }

            return { sentiment: 'neutral', emotions: [], intensity: 5 };
        } catch (error) {
            console.error('Sentiment analysis error:', error);
            return { sentiment: 'neutral', emotions: [], intensity: 5 };
        }
    }

    async generateChatResponse(prompt: string): Promise<string | null> {
        try {
            if (!this.model) {
                return null; // Will use fallback in chat route
            }

            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            return response.text();
        } catch (error) {
            console.error('Chat generation error:', error);
            return null;
        }
    }

    private buildTaskGenerationPrompt(context: any): string {
        const { onboarding1, onboarding2, recentFeedback, taskHistory, engagementLevel } = context;

        const feedbackSummary = recentFeedback.length > 0
            ? recentFeedback.map((f: any) => `${f.emotionFelt} (${f.satisfactionLevel}/5)`).join(', ')
            : 'No recent feedback';

        const taskHistorySummary = taskHistory.length > 0
            ? taskHistory.map((t: any) => t.taskCategory).join(', ')
            : 'No task history';

        return `You are a fun, creative relationship coach. Generate ONE exciting daily activity for a couple to enjoy together and strengthen their bond.

Context:
- Partner 1: Communication style: ${onboarding1?.communicationStyle || 'unknown'}, Needs: ${onboarding1?.emotionalNeeds?.join(', ') || 'unknown'}
- Partner 2: Communication style: ${onboarding2?.communicationStyle || 'unknown'}, Needs: ${onboarding2?.emotionalNeeds?.join(', ') || 'unknown'}
- Recent feedback: ${feedbackSummary}
- Recent task categories: ${taskHistorySummary}
- Engagement level: ${engagementLevel}

Create FUN, ENJOYABLE activities like:
- Date night ideas (movie night, dinner out, stargazing)
- Adventure activities (hiking, exploring new places, picnic)
- Creative activities (cooking together, painting, photography)
- Quality time (game night, sunset watching, breakfast in bed)
- Social activities (double dates, family dinner, visiting friends)
- Romantic gestures (surprise notes, playlist creation, spa day at home)

Requirements:
- Make it FUN and something couples will ENJOY doing
- Be specific and actionable
- Keep description under 80 words
- Avoid repeating recent categories

Return ONLY valid JSON:
{
  "task_title": "Fun, catchy title",
  "task_description": "Specific, actionable description of the activity",
  "emotional_goal": "What emotional benefit they'll get",
  "intensity_level": "${engagementLevel}",
  "task_category": "date_night|adventure|creative|quality_time|social|romantic"
}`;
    }

    private getFallbackTask(engagementLevel: string): any {
        // Collection of fun, engaging activities for couples
        const allTasks = [
            // Date Night
            {
                task_title: "🎬 Cozy Movie Night",
                task_description: "Pick a movie neither of you has seen, make popcorn, dim the lights, and enjoy! Cuddle up and share your thoughts afterward.",
                emotional_goal: "Create relaxed quality time and shared experience",
                intensity_level: "low",
                task_category: "date_night"
            },
            {
                task_title: "🍕 Homemade Pizza Night",
                task_description: "Make pizza together from scratch! Each person picks their favorite toppings for half. Put on some music and enjoy cooking as a team.",
                emotional_goal: "Build teamwork and create fun memories",
                intensity_level: "medium",
                task_category: "creative"
            },
            {
                task_title: "🌅 Sunset Watching Date",
                task_description: "Find a nice spot to watch the sunset together. Bring snacks and a blanket. Talk about your favorite memories from this year.",
                emotional_goal: "Connect through shared beauty and reflection",
                intensity_level: "low",
                task_category: "romantic"
            },
            // Adventure
            {
                task_title: "🚶 Explore Something New",
                task_description: "Visit a part of your city you've never been to! Could be a new cafe, park, or neighborhood. Take photos and document your mini-adventure.",
                emotional_goal: "Create excitement and new shared experiences",
                intensity_level: "medium",
                task_category: "adventure"
            },
            {
                task_title: "🎮 Game Night Challenge",
                task_description: "Challenge each other to a fun game night! Board games, video games, or card games - winner picks tomorrow's dinner!",
                emotional_goal: "Have fun and enjoy playful competition",
                intensity_level: "low",
                task_category: "quality_time"
            },
            // Romantic
            {
                task_title: "💌 Secret Love Notes",
                task_description: "Write 3 little love notes and hide them where your partner will find them throughout the day - wallet, lunchbox, mirror!",
                emotional_goal: "Express love and create surprise joy moments",
                intensity_level: "low",
                task_category: "romantic"
            },
            {
                task_title: "🎵 Create Our Playlist",
                task_description: "Together, create a shared playlist of songs that remind you of each other and your relationship. Listen to it during dinner!",
                emotional_goal: "Reflect on your journey and create something meaningful",
                intensity_level: "medium",
                task_category: "creative"
            },
            // Quality Time
            {
                task_title: "☕ Morning Coffee Connection",
                task_description: "Wake up 15 minutes early and have coffee/tea together. No phones! Share one thing you're grateful for about each other.",
                emotional_goal: "Start the day connected and appreciated",
                intensity_level: "low",
                task_category: "quality_time"
            },
            {
                task_title: "🍳 Breakfast in Bed Surprise",
                task_description: "One of you surprises the other with breakfast in bed this weekend! It doesn't have to be fancy - toast and love works too!",
                emotional_goal: "Show care through thoughtful gestures",
                intensity_level: "medium",
                task_category: "romantic"
            },
            // Social & Family
            {
                task_title: "👨‍👩‍👧 Family Phone Call Together",
                task_description: "Video call a family member (parents, siblings) together. Share recent happy news and let them see you both!",
                emotional_goal: "Strengthen family bonds and feel connected to loved ones",
                intensity_level: "low",
                task_category: "social"
            },
            // Deep Connection
            {
                task_title: "🌟 Dream Planning Night",
                task_description: "Grab paper and write down where you both want to be in 5 years - career, travel, home, family. Compare and find shared dreams!",
                emotional_goal: "Align on future goals and feel united",
                intensity_level: "high",
                task_category: "quality_time"
            },
            {
                task_title: "📸 Memory Photo Walk",
                task_description: "Take a walk together and photograph things that make you happy. At home, share your photos and why each one matters.",
                emotional_goal: "See the world through each other's eyes",
                intensity_level: "medium",
                task_category: "adventure"
            }
        ];

        // Filter by intensity if needed, otherwise pick random
        const levelTasks = allTasks.filter(t => t.intensity_level === engagementLevel);
        const tasksToChooseFrom = levelTasks.length > 0 ? levelTasks : allTasks;

        // Pick a random task
        const randomIndex = Math.floor(Math.random() * tasksToChooseFrom.length);
        return tasksToChooseFrom[randomIndex];
    }
}

export default new GeminiService();
