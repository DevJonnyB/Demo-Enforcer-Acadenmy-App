// back/src/models/CommunityReaction.ts
import { Schema, model, type Document } from 'mongoose';

export interface ICommunityReaction extends Document {
  id: string;
  user_id: string;
  target_type: 'post' | 'comment';
  target_id: string; // post_id o comment_id
  reaction_type: 'like' | 'love' | 'celebrate' | 'insightful';
  created_at: Date;
}

const communityReactionSchema = new Schema<ICommunityReaction>(
  {
    id: { type: String, required: true, unique: true, index: true },
    user_id: { type: String, required: true, index: true },
    target_type: { type: String, enum: ['post', 'comment'], required: true },
    target_id: { type: String, required: true, index: true },
    reaction_type: {
      type: String,
      enum: ['like', 'love', 'celebrate', 'insightful'],
      default: 'like',
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: false },
  },
);

// Índice único: un usuario solo puede reaccionar una vez a cada target
communityReactionSchema.index({ user_id: 1, target_id: 1 }, { unique: true });
communityReactionSchema.index({ target_type: 1, target_id: 1 });

export const CommunityReaction = model<ICommunityReaction>('CommunityReaction', communityReactionSchema);
