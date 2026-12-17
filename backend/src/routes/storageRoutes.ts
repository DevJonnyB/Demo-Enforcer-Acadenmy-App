import { Router } from 'express';
import type { Request, Response } from 'express';
import multer from 'multer';

import {
  createSignedDownloadUrl,
  deleteObjects,
  getPublicUrl,
  listObjects,
  uploadObject,
} from '../services/storageService.js';

const upload = multer({ storage: multer.memoryStorage() });

export const storageRouter = Router();

storageRouter.post('/:bucket/upload', upload.single('file'), async (req: Request, res: Response) => {
  if (!req.file) {
    res.status(400).json({ error: { message: 'File is required' }, data: null });
    return;
  }

  const { bucket } = req.params;
  const { path } = req.body;
  const objectKey = `${bucket}/${path ?? req.file.originalname}`;
  const result = await uploadObject(objectKey, req.file.buffer, req.file.mimetype);
  res.json({ data: result, error: null });
});

storageRouter.post('/:bucket/remove', async (req: Request, res: Response) => {
  const { bucket } = req.params;
  const { paths } = req.body;
  if (!Array.isArray(paths)) {
    res.status(400).json({ error: { message: 'paths must be an array' }, data: null });
    return;
  }

  const keys = paths.map((path: string) => `${bucket}/${path}`);
  await deleteObjects(keys);
  res.json({ data: null, error: null });
});

storageRouter.get('/:bucket/public-url', async (req: Request, res: Response) => {
  const { bucket } = req.params;
  const { path } = req.query;
  if (typeof path !== 'string') {
    res.status(400).json({ error: { message: 'path query param required' }, data: null });
    return;
  }

  res.json({ data: { publicUrl: getPublicUrl(`${bucket}/${path}`) }, error: null });
});

storageRouter.post('/:bucket/signed-url', async (req: Request, res: Response) => {
  const { bucket } = req.params;
  const { path, expiresIn } = req.body;
  const url = await createSignedDownloadUrl(`${bucket}/${path}`, expiresIn ?? 3600);
  res.json({ data: { signedUrl: url }, error: null });
});

storageRouter.get('/:bucket/list', async (req: Request, res: Response) => {
  const { bucket } = req.params;
  const { prefix } = req.query;
  const items = await listObjects(
    typeof prefix === 'string' ? `${bucket}/${prefix}` : `${bucket}/`,
  );
  res.json({ data: items, error: null });
});
