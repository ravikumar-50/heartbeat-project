import mongoose, { Document, Schema } from 'mongoose';

export interface ITask extends Document {
    coupleId: mongoose.Types.ObjectId;
    taskTitle: string;
    taskDescription: string;
    emotionalGoal: string;
    intensityLevel: 'low' | 'medium' | 'high';
    taskCategory: string;
    generatedAt: Date;
    completedAt?: Date;
    status: 'active' | 'completed' | 'skipped';
}

const TaskSchema = new Schema<ITask>({
    coupleId: {
        type: Schema.Types.ObjectId,
        ref: 'Couple',
        required: true
    },
    taskTitle: {
        type: String,
        required: true
    },
    taskDescription: {
        type: String,
        required: true
    },
    emotionalGoal: {
        type: String,
        required: true
    },
    intensityLevel: {
        type: String,
        enum: ['low', 'medium', 'high'],
        required: true
    },
    taskCategory: {
        type: String,
        required: true
    },
    generatedAt: {
        type: Date,
        default: Date.now
    },
    completedAt: {
        type: Date,
        default: null
    },
    status: {
        type: String,
        enum: ['active', 'completed', 'skipped'],
        default: 'active'
    }
});

export default mongoose.model<ITask>('Task', TaskSchema);
