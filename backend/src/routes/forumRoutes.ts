import { Router } from 'express';

import { createForumPost, getCourseForumPosts } from '../controllers/forumController.js';

export const forumRouter = Router();

forumRouter.get('/courses/:courseId', getCourseForumPosts);
forumRouter.post('/courses/:courseId', createForumPost);
