import type { Request, Response } from 'express';
import { randomUUID } from 'crypto';

import { getCollectionModel } from '../models/dynamicModel.js';

export const getCourseForumPosts = async (req: Request, res: Response) => {
  const { courseId } = req.params;
  const forums = getCollectionModel('forum_posts');
  const posts = await forums.find({ course_id: courseId }).sort({ created_at: -1 });
  res.json({ data: posts.map((post: any) => post.toJSON()), error: null });
};

export const createForumPost = async (req: Request, res: Response) => {
  const { courseId } = req.params;
  const { user_id, content } = req.body;
  const users = getCollectionModel('users');
  const forums = getCollectionModel('forum_posts');
  const user = await users.findOne({ id: user_id });
  const record = await forums.create({
    id: randomUUID(),
    course_id: courseId,
    content,
    author_id: user_id,
    author_name: user?.full_name ?? 'Participante',
    created_at: new Date().toISOString(),
    replies: 0,
  });
  res.status(201).json({ data: record.toJSON(), error: null });
};
