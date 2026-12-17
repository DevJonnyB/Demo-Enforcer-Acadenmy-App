import { Router } from 'express';

import { createContactEntry } from '../controllers/contactController.js';

export const contactRouter = Router();

contactRouter.post('/', createContactEntry);
