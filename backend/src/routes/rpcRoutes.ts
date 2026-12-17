import { Router } from 'express';
import type { Request, Response } from 'express';

import { runRpc } from '../services/rpcService.js';

export const rpcRouter = Router();

rpcRouter.post('/:fn', async (req: Request, res: Response) => {
  const { fn } = req.params;
  const result = await runRpc(fn, req.body ?? {});
  res.json({ data: result, error: null });
});
