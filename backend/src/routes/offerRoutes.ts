// back/src/routes/offerRoutes.ts
import { Router } from 'express';
import {
  getOffers,
  getActiveOffers,
  getOfferById,
  createOffer,
  updateOffer,
  deleteOffer,
} from '../controllers/offerController.js';

export const offerRouter = Router();

offerRouter.get('/', getOffers);
offerRouter.get('/active', getActiveOffers);
offerRouter.get('/:id', getOfferById);
offerRouter.post('/', createOffer);
offerRouter.put('/:id', updateOffer);
offerRouter.delete('/:id', deleteOffer);
