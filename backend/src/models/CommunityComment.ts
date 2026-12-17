// back/src/models/CommunityComment.ts
import { Schema, model, type Document } from 'mongoose';

export interface ICommunityComment extends Document {
  id: string;
  post_id: string;
  author_id: string;
  author_name: string;
  author_avatar?: string;
  content: string;
  parent_comment_id?: string; // Para respuestas a comentarios
  likes_count: number;
  created_at: Date;
  updated_at: Date;
}

const communityCommentSchema = new Schema<ICommunityComment>(
  {
    id: { type: String, required: true, unique: true, index: true },
    post_id: { type: String, required: true, index: true },
    author_id: { type: String, required: true, index: true },
    author_name: { type: String, required: true },
    author_avatar: { type: String },
    content: { type: String, required: true },
    parent_comment_id: { type: String, index: true },
    likes_count: { type: Number, default: 0 },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  },
);

// Índices para consultas eficientes
communityCommentSchema.index({ post_id: 1, created_at: -1 });
communityCommentSchema.index({ author_id: 1, created_at: -1 });

export const CommunityComment = model<ICommunityComment>('CommunityComment', communityCommentSchema);
