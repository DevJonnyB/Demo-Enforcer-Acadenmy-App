import type { Request, Response } from 'express';

import { getCollectionModel } from '../models/dynamicModel.js';

export const getStudentByUser = async (req: Request, res: Response) => {
  const { userId } = req.params;
  const students = getCollectionModel('alumnos');
  const student = await students.findOne({ user_id: userId });
  res.json({ data: student ? student.toJSON() : null, error: null });
};
