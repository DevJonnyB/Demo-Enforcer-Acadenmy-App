import { Router } from 'express';
import type { Request, Response } from 'express';

import { executeQuery } from '../services/queryService.js';

export const queryRouter = Router();

queryRouter.post('/:table', async (req: Request, res: Response) => {
  const { table } = req.params;
  const payload = req.body;

  const result = await executeQuery(table, payload);
  res.json(result);
});
