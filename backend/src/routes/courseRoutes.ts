import { Router } from 'express';

import {
  getCoursesWithInstructors,
  createCourse,
  updateCourse,
  deleteCourse,
  togglePublishCourse,
  getCourseById,
} from '../controllers/courseController.js';

export const courseRouter = Router();

courseRouter.get('/', getCoursesWithInstructors);
courseRouter.get('/:id', getCourseById);
courseRouter.post('/', createCourse);
courseRouter.put('/:id', updateCourse);
courseRouter.delete('/:id', deleteCourse);
courseRouter.patch('/:id/publish', togglePublishCourse);
