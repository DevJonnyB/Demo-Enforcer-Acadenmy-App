import { Router } from 'express';

import {
  createEnrollment,
  getEnrollmentsByUser,
  updateEnrollmentProgress,
} from '../controllers/enrollmentController.js';

export const enrollmentRouter = Router();

enrollmentRouter.get('/user/:userId', getEnrollmentsByUser);
enrollmentRouter.post('/', createEnrollment);
enrollmentRouter.patch('/user/:userId/course/:courseId', updateEnrollmentProgress);
