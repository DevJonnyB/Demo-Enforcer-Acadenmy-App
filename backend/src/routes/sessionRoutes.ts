// back/src/routes/sessionRoutes.ts
import { Router } from 'express';
import {
  getSessions,
  getSessionById,
  createSession,
  updateSession,
  deleteSession,
  registerAttendance,
} from '../controllers/sessionController.js';

export const sessionRouter = Router();

sessionRouter.get('/', getSessions);
sessionRouter.get('/:id', getSessionById);
sessionRouter.post('/', createSession);
sessionRouter.put('/:id', updateSession);
sessionRouter.delete('/:id', deleteSession);
sessionRouter.post('/:id/asistencia', registerAttendance);
