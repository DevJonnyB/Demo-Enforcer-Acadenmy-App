// back/src/routes/materialRoutes.ts
import { Router } from 'express';
import {
  getMaterials,
  getMaterialById,
  createMaterial,
  updateMaterial,
  deleteMaterial,
  trackDownload,
} from '../controllers/materialController.js';

export const materialRouter = Router();

materialRouter.get('/', getMaterials);
materialRouter.get('/:id', getMaterialById);
materialRouter.post('/', createMaterial);
materialRouter.put('/:id', updateMaterial);
materialRouter.delete('/:id', deleteMaterial);
materialRouter.post('/:id/download', trackDownload);
