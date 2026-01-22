import mongoose, { Document, Schema } from 'mongoose';

export interface IOnboarding extends Document {
    userId: mongoose.Types.ObjectId;
    coupleId: mongoose.Types.ObjectId;
    communicationStyle: string;
    emotionalNeeds: string[];
    comfortLevel: 'low' | 'medium' | 'high';
    preferences: {
        favoriteActivities?: string[];
        avoidTopics?: string[];
        [key: string]: any;
    };
    completedAt: Date;
}

const OnboardingSchema = new Schema<IOnboarding>({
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
    communicationStyle: {
        type: String,
        required: true
    },
    emotionalNeeds: {
        type: [String],
        required: true
    },
    comfortLevel: {
        type: String,
        enum: ['low', 'medium', 'high'],
        required: true
    },
    preferences: {
        type: Schema.Types.Mixed,
        default: {}
    },
    completedAt: {
        type: Date,
        default: Date.now
    }
});

export default mongoose.model<IOnboarding>('Onboarding', OnboardingSchema);
