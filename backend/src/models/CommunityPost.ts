// back/src/models/CommunityPost.ts
import { Schema, model, type Document } from 'mongoose';

export interface ICommunityPost extends Document {
  id: string;
  author_id: string;
  author_name: string;
  author_avatar?: string;
  course_id?: string;
  course_name?: string;
  title: string;
  content: string;
  attachments: Array<{
    type: 'image' | 'video' | 'document';
    url: string;
    name: string;
  }>;
  views: number;
  likes_count: number;
  comments_count: number;
  is_hot: boolean;
  is_pinned: boolean;
  tags: string[];
  created_at: Date;
  updated_at: Date;
}

const communityPostSchema = new Schema<ICommunityPost>(
  {
    id: { type: String, required: true, unique: true, index: true },
    author_id: { type: String, required: true, index: true },
    author_name: { type: String, required: true },
    author_avatar: { type: String },
    course_id: { type: String, index: true },
    course_name: { type: String },
    title: { type: String, required: true },
    content: { type: String, required: true },
    attachments: [
      {
        type: { type: String, enum: ['image', 'video', 'document'] },
        url: { type: String },
        name: { type: String },
      },
    ],
    views: { type: Number, default: 0 },
    likes_count: { type: Number, default: 0 },
    comments_count: { type: Number, default: 0 },
    is_hot: { type: Boolean, default: false },
    is_pinned: { type: Boolean, default: false },
    tags: [{ type: String }],
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  },
);

// Índices para búsqueda y filtrado
communityPostSchema.index({ course_id: 1, created_at: -1 });
communityPostSchema.index({ author_id: 1, created_at: -1 });
communityPostSchema.index({ is_hot: 1, created_at: -1 });
communityPostSchema.index({ title: 'text', content: 'text' });

export const CommunityPost = model<ICommunityPost>('CommunityPost', communityPostSchema);
