import { Router } from 'express';

import { getInstructorByUser } from '../controllers/instructorController.js';
import { getStudentByUser } from '../controllers/studentController.js';
import { getUserWithProfile, listUsers, updateUserById } from '../controllers/userController.js';

export const userRouter = Router();

userRouter.get('/', listUsers);
userRouter.get('/:userId', getUserWithProfile);
userRouter.patch('/:userId', updateUserById);
userRouter.get('/instructors/:userId', getInstructorByUser);
userRouter.get('/students/:userId', getStudentByUser);
