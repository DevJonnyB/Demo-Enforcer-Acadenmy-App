import type { Request, Response } from 'express';

import { getCollectionModel } from '../models/dynamicModel.js';

export const getProfileByUser = async (req: Request, res: Response) => {
  const { userId } = req.params;
  const perfiles = getCollectionModel('perfiles');
  const perfil = await perfiles.findOne({ user_id: userId });
  res.json({ data: perfil ? perfil.toJSON() : null, error: null });
};

export const updateProfileByUser = async (req: Request, res: Response) => {
  const { userId } = req.params;
  const perfiles = getCollectionModel('perfiles');
  await perfiles.updateOne({ user_id: userId }, { $set: req.body });
  const perfil = await perfiles.findOne({ user_id: userId });
  res.json({ data: perfil ? perfil.toJSON() : null, error: null });
};
