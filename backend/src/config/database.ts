import mongoose from 'mongoose';

const connectDB = async (): Promise<void> => {
    try {
        const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/couples-engagement';

        await mongoose.connect(mongoUri);

        console.log('✅ MongoDB connected successfully');
    } catch (error) {
        console.warn('⚠️  MongoDB connection failed - running in demo mode without database');
        console.warn('   To enable full functionality, set up MongoDB Atlas:');
        console.warn('   https://www.mongodb.com/cloud/atlas/register');
        // Don't exit - let the server run without database for demo purposes
    }
};

export default connectDB;
