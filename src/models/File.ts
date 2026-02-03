import mongoose from 'mongoose';

const FileSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    originalFileName: {
        type: String,
        required: true,
    },
    pdfPath: {
        type: String,
        required: true,
    },
    docxPath: {
        type: String,
    },
    status: {
        type: String,
        enum: ['pending', 'processing', 'completed', 'failed'],
        default: 'pending',
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

export default mongoose.models.File || mongoose.model('File', FileSchema);
