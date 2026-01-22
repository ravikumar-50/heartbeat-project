import { Router, Response } from 'express';
import { body } from 'express-validator';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { validate } from '../middleware/validation';
import geminiService from '../services/geminiService';
import inMemoryStore from '../services/inMemoryStore';

const router = Router();

// In-memory chat history (per user)
const chatHistory: Map<string, Array<{ role: 'user' | 'assistant'; content: string; timestamp: Date }>> = new Map();

// Send a message and get AI response
router.post(
    '/message',
    [
        authMiddleware,
        body('message').trim().notEmpty().withMessage('Message is required'),
        validate
    ],
    async (req: AuthRequest, res: Response) => {
        try {
            const userId = req.userId;
            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized' });
            }

            const { message } = req.body;

            // Get user context for personalized responses
            const user = inMemoryStore.findUserById(userId);
            const onboarding = user ? inMemoryStore.findOnboardingByUserId(userId) : null;

            // Initialize chat history for user if not exists
            if (!chatHistory.has(userId)) {
                chatHistory.set(userId, []);
            }

            const userHistory = chatHistory.get(userId)!;

            // Add user message to history
            userHistory.push({
                role: 'user',
                content: message,
                timestamp: new Date()
            });

            // Generate AI response
            const aiResponse = await generateChatResponse(message, onboarding, userHistory);

            // Add AI response to history
            userHistory.push({
                role: 'assistant',
                content: aiResponse,
                timestamp: new Date()
            });

            // Keep only last 20 messages to prevent memory issues
            if (userHistory.length > 20) {
                userHistory.splice(0, userHistory.length - 20);
            }

            res.json({
                message: aiResponse,
                timestamp: new Date()
            });
        } catch (error) {
            console.error('Chat error:', error);
            res.status(500).json({ error: 'Failed to get response' });
        }
    }
);

// Get chat history
router.get('/history', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const history = chatHistory.get(userId) || [];
        res.json({ history });
    } catch (error) {
        console.error('Get chat history error:', error);
        res.status(500).json({ error: 'Failed to get chat history' });
    }
});

// Clear chat history
router.delete('/history', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.userId;
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        chatHistory.delete(userId);
        res.json({ message: 'Chat history cleared' });
    } catch (error) {
        console.error('Clear chat history error:', error);
        res.status(500).json({ error: 'Failed to clear chat history' });
    }
});

// Helper function to generate chat response
async function generateChatResponse(
    userMessage: string,
    onboarding: any,
    history: Array<{ role: string; content: string }>
): Promise<string> {
    // Build context from onboarding data
    const context = onboarding ? `
User's communication style: ${onboarding.communicationStyle || 'not specified'}
User's emotional needs: ${onboarding.emotionalNeeds?.join(', ') || 'not specified'}
User's comfort level with emotional depth: ${onboarding.comfortLevel || 'medium'}
    `.trim() : '';

    // Build conversation history
    const conversationHistory = history
        .slice(-6) // Last 6 messages for context
        .map(msg => `${msg.role === 'user' ? 'User' : 'Coach'}: ${msg.content}`)
        .join('\n');

    const prompt = `You are a warm, empathetic AI relationship coach named "Heartbeat Coach". Your role is to help couples strengthen their emotional connection and improve their relationship.

Guidelines:
- Be warm, supportive, and non-judgmental
- Provide practical, actionable advice
- Ask thoughtful follow-up questions when appropriate
- Keep responses concise (2-4 sentences usually)
- Use appropriate emojis sparingly (1-2 per response)
- Focus on emotional connection, communication, and understanding
- Never give medical or legal advice
- If the user seems distressed, gently suggest professional support

${context ? `User context:\n${context}\n` : ''}
${conversationHistory ? `Recent conversation:\n${conversationHistory}\n` : ''}
User's current message: ${userMessage}

Respond as the supportive relationship coach:`;

    try {
        // Try to use Gemini service
        const result = await geminiService.generateChatResponse(prompt);
        return result || getFallbackResponse(userMessage);
    } catch (error) {
        console.error('AI generation error:', error);
        return getFallbackResponse(userMessage);
    }
}

// Fallback responses when AI is unavailable
function getFallbackResponse(message: string): string {
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
        return "Hello! 💕 I'm your relationship coach. How can I help you and your partner connect better today?";
    }

    if (lowerMessage.includes('help')) {
        return "I'm here to help! 🌟 You can ask me about communication tips, emotional connection, conflict resolution, or ways to show appreciation to your partner.";
    }

    if (lowerMessage.includes('angry') || lowerMessage.includes('upset') || lowerMessage.includes('frustrated')) {
        return "I hear that you're feeling frustrated. 💙 It's completely normal to have these feelings. Would you like to talk about what's bothering you, or would some calming techniques be helpful right now?";
    }

    if (lowerMessage.includes('love') || lowerMessage.includes('appreciate')) {
        return "Expressing love and appreciation is so important! 💖 Small daily gestures can make a huge difference. What's one thing you admire about your partner that you could share with them today?";
    }

    if (lowerMessage.includes('communicate') || lowerMessage.includes('talk')) {
        return "Great communication is the foundation of a strong relationship! 🗣️ Try using 'I feel' statements instead of 'You always/never'. What specific situation would you like help communicating about?";
    }

    return "Thank you for sharing that with me. 💕 Healthy relationships require ongoing care and attention. What aspect of your relationship would you like to focus on improving today?";
}

export default router;
