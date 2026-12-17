import type { Request, Response } from 'express';
import { randomUUID } from 'crypto';

import { getCollectionModel } from '../models/dynamicModel.js';

export const getEnrollmentsByUser = async (req: Request, res: Response) => {
  const { userId } = req.params;
  const enrollments = getCollectionModel('enrollments');
  const records = await enrollments.find({ user_id: userId });
  res.json({ data: records.map((item: any) => item.toJSON()), error: null });
};

export const createEnrollment = async (req: Request, res: Response) => {
  const { user_id, course_id } = req.body;
  const enrollments = getCollectionModel('enrollments');
  const exists = await enrollments.findOne({ user_id, course_id });
  if (exists) {
    res.status(200).json({ data: exists.toJSON(), error: null });
    return;
  }
  const record = await enrollments.create({
    id: randomUUID(),
    user_id,
    course_id,
    progreso: 0,
    status: 'enrolled',
    enrolled_at: new Date().toISOString(),
  });
  res.status(201).json({ data: record.toJSON(), error: null });
};

export const updateEnrollmentProgress = async (req: Request, res: Response) => {
  const { userId, courseId } = req.params;
  const { progreso } = req.body;
  const enrollments = getCollectionModel('enrollments');
  await enrollments.updateOne({ user_id: userId, course_id: courseId }, { $set: { progreso } });
  const record = await enrollments.findOne({ user_id: userId, course_id: courseId });
  res.json({ data: record ? record.toJSON() : null, error: null });
};
