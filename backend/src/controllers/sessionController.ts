// back/src/controllers/sessionController.ts
import type { Request, Response } from 'express';
import { getCollectionModel } from '../models/dynamicModel.js';
import { v4 as uuidv4 } from 'uuid';

// GET /api/sessions - Listar sesiones
export const getSessions = async (req: Request, res: Response) => {
  const sessions = getCollectionModel('sessions');
  const { course_id, instructor_id, estado, fecha_desde, fecha_hasta } = req.query;

  const filter: Record<string, unknown> = {};
  if (course_id) filter.course_id = course_id;
  if (instructor_id) filter.instructor_id = instructor_id;
  if (estado) filter.estado = estado;
  if (fecha_desde || fecha_hasta) {
    filter.fecha = {};
    if (fecha_desde) (filter.fecha as Record<string, unknown>).$gte = new Date(fecha_desde as string);
    if (fecha_hasta) (filter.fecha as Record<string, unknown>).$lte = new Date(fecha_hasta as string);
  }

  const records = await sessions.find(filter).sort({ fecha: 1 });
  res.json(records);
};

// GET /api/sessions/:id - Obtener sesión específica
export const getSessionById = async (req: Request, res: Response) => {
  const sessions = getCollectionModel('sessions');
  const record = await sessions.findOne({ id: req.params.id });
  
  if (!record) {
    return res.status(404).json({ error: 'Sesión no encontrada' });
  }
  
  res.json(record);
};

// POST /api/sessions - Crear sesión
export const createSession = async (req: Request, res: Response) => {
  const sessions = getCollectionModel('sessions');
  
  const record = await sessions.create({
    id: uuidv4(),
    ...req.body,
    estudiantes_inscritos: 0,
    asistencia: [],
    created_at: new Date(),
    updated_at: new Date(),
  });
  
  res.status(201).json(record);
};

// PUT /api/sessions/:id - Actualizar sesión
export const updateSession = async (req: Request, res: Response) => {
  const sessions = getCollectionModel('sessions');
  
  await sessions.updateOne(
    { id: req.params.id },
    { $set: { ...req.body, updated_at: new Date() } },
  );
  
  const updated = await sessions.findOne({ id: req.params.id });
  res.json(updated);
};

// DELETE /api/sessions/:id - Eliminar sesión
export const deleteSession = async (req: Request, res: Response) => {
  const sessions = getCollectionModel('sessions');
  await sessions.deleteOne({ id: req.params.id });
  res.status(204).send();
};

// POST /api/sessions/:id/asistencia - Registrar asistencia
export const registerAttendance = async (req: Request, res: Response) => {
  const sessions = getCollectionModel('sessions');
  const { user_id, asistio, hora_entrada } = req.body;
  
  await sessions.updateOne(
    { id: req.params.id },
    {
      $push: {
        asistencia: { user_id, asistio, hora_entrada: hora_entrada || new Date().toISOString() },
      },
      $set: { updated_at: new Date() },
    },
  );
  
  const updated = await sessions.findOne({ id: req.params.id });
  res.json(updated);
};
