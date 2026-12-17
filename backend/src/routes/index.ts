import { Router } from 'express';
import type { Request, Response } from 'express';

import { authRouter } from './authRoutes.js';
import { certificateRouter } from './certificateRoutes.js';
import { communityRouter } from './communityRoutes.js';
import { contactRouter } from './contactRoutes.js';
import { courseRouter } from './courseRoutes.js';
import { enrollmentRouter } from './enrollmentRoutes.js';
import { forumRouter } from './forumRoutes.js';
import { materialRouter } from './materialRoutes.js';
import { offerRouter } from './offerRoutes.js';
import { paymentRouter } from './paymentRoutes.js';
import { profileRouter } from './profileRoutes.js';
import { queryRouter } from './queryRoutes.js';
import { rpcRouter } from './rpcRoutes.js';
import { sessionRouter } from './sessionRoutes.js';
import { storageRouter } from './storageRoutes.js';
import { userRouter } from './userRoutes.js';

export const router = Router();

router.get('/ping', (_req: Request, res: Response) => {
  res.json({ message: 'pong' });
});

router.use('/auth', authRouter);
router.use('/profiles', profileRouter);
router.use('/users', userRouter);
router.use('/courses', courseRouter);
router.use('/payments', paymentRouter);
router.use('/contact', contactRouter);
router.use('/enrollments', enrollmentRouter);
router.use('/forums', forumRouter);
router.use('/sessions', sessionRouter);
router.use('/certificates', certificateRouter);
router.use('/offers', offerRouter);
router.use('/materials', materialRouter);
router.use('/community', communityRouter);
router.use('/db', queryRouter);
router.use('/rpc', rpcRouter);
router.use('/storage', storageRouter);
