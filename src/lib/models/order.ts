import mongoose, { Schema, Document } from 'mongoose';

export interface IOrder extends Document {
    userId: mongoose.Schema.Types.ObjectId;
    fileUrl: string;
    originalName: string;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    convertedKey?: string;
    convertedUrl?: string;
    createdAt: Date;
    updatedAt: Date;
}

const OrderSchema = new Schema<IOrder>(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        fileUrl: { type: String, required: true },
        originalName: { type: String, required: true },
        status: {
            type: String,
            enum: ['pending', 'processing', 'completed', 'failed'],
            default: 'pending',
        },
        convertedKey: { type: String },
        convertedUrl: { type: String },
    },
    { timestamps: true }
);

export default mongoose.models.Order || mongoose.model<IOrder>('Order', OrderSchema);
