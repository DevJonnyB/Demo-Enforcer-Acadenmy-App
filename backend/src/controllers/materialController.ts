// back/src/controllers/materialController.ts
import type { Request, Response } from 'express';
import { getCollectionModel } from '../models/dynamicModel.js';
import { v4 as uuidv4 } from 'uuid';

// GET /api/materials - Listar materiales
export const getMaterials = async (req: Request, res: Response) => {
  const materials = getCollectionModel('materials');
  const { course_id, session_id, tipo, publico } = req.query;

  const filter: Record<string, unknown> = {};
  if (course_id) filter.course_id = course_id;
  if (session_id) filter.session_id = session_id;
  if (tipo) filter.tipo = tipo;
  if (publico !== undefined) filter.publico = publico === 'true';

  const records = await materials.find(filter).sort({ orden: 1, created_at: 1 });
  res.json(records);
};

// GET /api/materials/:id - Obtener material específico
export const getMaterialById = async (req: Request, res: Response) => {
  const materials = getCollectionModel('materials');
  const record = await materials.findOne({ id: req.params.id });
  
  if (!record) {
    return res.status(404).json({ error: 'Material no encontrado' });
  }
  
  res.json(record);
};

// POST /api/materials - Crear material
export const createMaterial = async (req: Request, res: Response) => {
  const materials = getCollectionModel('materials');
  
  const record = await materials.create({
    id: uuidv4(),
    ...req.body,
    descargas: 0,
    created_at: new Date(),
    updated_at: new Date(),
  });
  
  res.status(201).json(record);
};

// PUT /api/materials/:id - Actualizar material
export const updateMaterial = async (req: Request, res: Response) => {
  const materials = getCollectionModel('materials');
  
  await materials.updateOne(
    { id: req.params.id },
    { $set: { ...req.body, updated_at: new Date() } },
  );
  
  const updated = await materials.findOne({ id: req.params.id });
  res.json(updated);
};

// DELETE /api/materials/:id - Eliminar material
export const deleteMaterial = async (req: Request, res: Response) => {
  const materials = getCollectionModel('materials');
  await materials.deleteOne({ id: req.params.id });
  res.status(204).send();
};

// POST /api/materials/:id/download - Incrementar contador de descargas
export const trackDownload = async (req: Request, res: Response) => {
  const materials = getCollectionModel('materials');
  
  await materials.updateOne(
    { id: req.params.id },
    { $inc: { descargas: 1 }, $set: { updated_at: new Date() } },
  );
  
  const updated = await materials.findOne({ id: req.params.id });
  res.json(updated);
};
