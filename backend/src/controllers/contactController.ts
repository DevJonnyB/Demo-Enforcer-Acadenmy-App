import type { Request, Response } from 'express';
import { randomUUID } from 'crypto';

import { getCollectionModel } from '../models/dynamicModel.js';

export const createContactEntry = async (req: Request, res: Response) => {
  const contacts = getCollectionModel('contact_forms');
  const record = await contacts.create({
    id: randomUUID(),
    created_at: new Date().toISOString(),
    status: 'pending',
    ...req.body,
  });
  res.status(201).json({ data: record.toJSON(), error: null });
};
