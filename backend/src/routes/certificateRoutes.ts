// back/src/routes/certificateRoutes.ts
import { Router } from 'express';
import {
  getCertificates,
  getCertificateById,
  getCertificateByFolio,
  createCertificate,
  updateCertificate,
  revokeCertificate,
} from '../controllers/certificateController.js';

export const certificateRouter = Router();

certificateRouter.get('/', getCertificates);
certificateRouter.get('/folio/:folio', getCertificateByFolio);
certificateRouter.get('/:id', getCertificateById);
certificateRouter.post('/', createCertificate);
certificateRouter.put('/:id', updateCertificate);
certificateRouter.post('/:id/revoke', revokeCertificate);
