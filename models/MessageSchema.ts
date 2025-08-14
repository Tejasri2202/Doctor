// models/Message.ts
import mongoose from 'mongoose';

const MessageSchema = new mongoose.Schema({
  senderId: { type: String, required: true },
  receiverId: { type: String, required: true },
  content: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['sent', 'delivered', 'read'], 
    default: 'sent' 
  },
  readAt: { type: Date },
}, { timestamps: true });

export default mongoose.models.Message || mongoose.model('Message', MessageSchema);