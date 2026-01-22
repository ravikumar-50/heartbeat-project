import mongoose, { Document, Schema } from 'mongoose';

export interface IFeedback extends Document {
    userId: mongoose.Types.ObjectId;
    coupleId: mongoose.Types.ObjectId;
    taskId: mongoose.Types.ObjectId;
    emotionFelt: string;
    satisfactionLevel: number;
    textResponse?: string;
    sentiment: 'positive' | 'neutral' | 'negative';
    submittedAt: Date;
}

const FeedbackSchema = new Schema<IFeedback>({
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    coupleId: {
        type: Schema.Types.ObjectId,
        ref: 'Couple',
        required: true
    },
    taskId: {
        type: Schema.Types.ObjectId,
        ref: 'Task',
        required: true
    },
    emotionFelt: {
        type: String,
        required: true
    },
    satisfactionLevel: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },
    textResponse: {
        type: String,
        default: ''
    },
    sentiment: {
        type: String,
        enum: ['positive', 'neutral', 'negative'],
        default: 'neutral'
    },
    submittedAt: {
        type: Date,
        default: Date.now
    }
});

export default mongoose.model<IFeedback>('Feedback', FeedbackSchema);
