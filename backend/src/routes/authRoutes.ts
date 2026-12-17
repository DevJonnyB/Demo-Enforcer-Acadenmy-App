import { Router } from 'express';
import type { Request, Response } from 'express';

import { env } from '../config/env.js';
import { clearSession, signIn, signUp, TOKEN_COOKIE, verifyToken } from '../services/authService.js';

export const authRouter = Router();

authRouter.post('/sign-up', async (req: Request, res: Response) => {
  const { email, password, metadata } = req.body;
  const result = await signUp(email, password, metadata ?? {});

  res
    .cookie(TOKEN_COOKIE, result.session.access_token, {
      httpOnly: true,
      secure: env.nodeEnv === 'production',
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 12,
    })
    .json({ data: result, error: null });
});

authRouter.post('/sign-in', async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const result = await signIn(email, password);

  res
    .cookie(TOKEN_COOKIE, result.session.access_token, {
      httpOnly: true,
      secure: env.nodeEnv === 'production',
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 12,
    })
    .json({ data: result, error: null });
});

authRouter.post('/sign-out', (_req: Request, res: Response) => {
  const cleared = clearSession();
  res
    .cookie(TOKEN_COOKIE, cleared.token, {
      httpOnly: true,
      secure: env.nodeEnv === 'production',
      sameSite: 'lax',
      maxAge: 0,
    })
    .json({ data: { success: true }, error: null });
});

authRouter.get('/session', async (req: Request, res: Response) => {
  const token = req.cookies?.[TOKEN_COOKIE] ?? req.headers.authorization?.replace('Bearer ', '');
  const session = await verifyToken(token);
  res.json({ data: { session }, error: null });
});
