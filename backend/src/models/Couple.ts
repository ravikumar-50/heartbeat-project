import mongoose, { Document, Schema } from 'mongoose';
import { nanoid } from 'nanoid';

export interface ICouple extends Document {
    partner1: mongoose.Types.ObjectId;
    partner2?: mongoose.Types.ObjectId;
    inviteCode: string;
    status: 'pending' | 'active';
    createdAt: Date;
}

const CoupleSchema = new Schema<ICouple>({
    partner1: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    partner2: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    inviteCode: {
        type: String,
        unique: true,
        default: () => nanoid(10)
    },
    status: {
        type: String,
        enum: ['pending', 'active'],
        default: 'pending'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

export default mongoose.model<ICouple>('Couple', CoupleSchema);
