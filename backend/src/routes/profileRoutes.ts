import { Router } from 'express';

import { getProfileByUser, updateProfileByUser } from '../controllers/profileController.js';

export const profileRouter = Router();

profileRouter.get('/:userId', getProfileByUser);
profileRouter.patch('/:userId', updateProfileByUser);
