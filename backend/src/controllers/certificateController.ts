// back/src/controllers/certificateController.ts
import type { Request, Response } from 'express';
import { getCollectionModel } from '../models/dynamicModel.js';
import { v4 as uuidv4 } from 'uuid';

// GET /api/certificates - Listar certificados
export const getCertificates = async (req: Request, res: Response) => {
  const certificates = getCollectionModel('certificates');
  const { user_id, course_id, estado, tipo } = req.query;

  const filter: Record<string, unknown> = {};
  if (user_id) filter.user_id = user_id;
  if (course_id) filter.course_id = course_id;
  if (estado) filter.estado = estado;
  if (tipo) filter.tipo = tipo;

  const records = await certificates.find(filter).sort({ fecha_emision: -1 });
  res.json(records);
};

// GET /api/certificates/:id - Obtener certificado específico
export const getCertificateById = async (req: Request, res: Response) => {
  const certificates = getCollectionModel('certificates');
  const record = await certificates.findOne({ id: req.params.id });
  
  if (!record) {
    return res.status(404).json({ error: 'Certificado no encontrado' });
  }
  
  res.json(record);
};

// GET /api/certificates/folio/:folio - Buscar por folio
export const getCertificateByFolio = async (req: Request, res: Response) => {
  const certificates = getCollectionModel('certificates');
  const record = await certificates.findOne({ folio: req.params.folio });
  
  if (!record) {
    return res.status(404).json({ error: 'Certificado no encontrado' });
  }
  
  res.json(record);
};

// POST /api/certificates - Emitir certificado
export const createCertificate = async (req: Request, res: Response) => {
  const certificates = getCollectionModel('certificates');
  
  // Generar folio automático si no se proporciona
  let folio = req.body.folio;
  if (!folio) {
    const year = new Date().getFullYear();
    const count = await certificates.countDocuments({ folio: new RegExp(`^DC3-${year}`) });
    folio = `DC3-${year}-${String(count + 1).padStart(6, '0')}`;
  }

  const record = await certificates.create({
    id: uuidv4(),
    ...req.body,
    folio,
    fecha_emision: req.body.fecha_emision || new Date(),
    estado: req.body.estado || 'emitido',
    created_at: new Date(),
    updated_at: new Date(),
  });
  
  res.status(201).json(record);
};

// PUT /api/certificates/:id - Actualizar certificado
export const updateCertificate = async (req: Request, res: Response) => {
  const certificates = getCollectionModel('certificates');
  
  await certificates.updateOne(
    { id: req.params.id },
    { $set: { ...req.body, updated_at: new Date() } },
  );
  
  const updated = await certificates.findOne({ id: req.params.id });
  res.json(updated);
};

// DELETE /api/certificates/:id - Revocar certificado
export const revokeCertificate = async (req: Request, res: Response) => {
  const certificates = getCollectionModel('certificates');
  
  await certificates.updateOne(
    { id: req.params.id },
    { $set: { estado: 'revocado', updated_at: new Date() } },
  );
  
  const updated = await certificates.findOne({ id: req.params.id });
  res.json(updated);
};
