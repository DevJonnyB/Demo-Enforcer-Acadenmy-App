// back/src/models/CommunityMessage.ts
import { Schema, model, type Document } from 'mongoose';

export interface ICommunityMessage extends Document {
  id: string;
  author_id: string;
  author_name: string;
  author_avatar?: string;
  content: string;
  message_type: 'text' | 'image' | 'file';
  attachment_url?: string;
  created_at: Date;
}

const communityMessageSchema = new Schema<ICommunityMessage>(
  {
    id: { type: String, required: true, unique: true, index: true },
    author_id: { type: String, required: true, index: true },
    author_name: { type: String, required: true },
    author_avatar: { type: String },
    content: { type: String, required: true },
    message_type: { type: String, enum: ['text', 'image', 'file'], default: 'text' },
    attachment_url: { type: String },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: false },
  },
);

// Índice para consultas recientes
communityMessageSchema.index({ created_at: -1 });

export const CommunityMessage = model<ICommunityMessage>('CommunityMessage', communityMessageSchema);
