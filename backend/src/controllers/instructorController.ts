import type { Request, Response } from 'express';

import { getCollectionModel } from '../models/dynamicModel.js';

export const getInstructorByUser = async (req: Request, res: Response) => {
  const { userId } = req.params;
  const instructors = getCollectionModel('instructores');
  const instructor = await instructors.findOne({ user_id: userId });
  res.json({ data: instructor ? instructor.toJSON() : null, error: null });
};
