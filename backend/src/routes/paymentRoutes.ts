import { Router } from 'express';

import {
  createPayment,
  getPaymentByFolio,
  getPaymentsByUser,
  updatePaymentStatus,
} from '../controllers/paymentController.js';

export const paymentRouter = Router();

paymentRouter.post('/', createPayment);
paymentRouter.get('/:folio', getPaymentByFolio);
paymentRouter.get('/user/:userId', getPaymentsByUser);
paymentRouter.patch('/:folio/status', updatePaymentStatus);
