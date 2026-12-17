// back/src/controllers/offerController.ts
import type { Request, Response } from 'express';
import { getCollectionModel } from '../models/dynamicModel.js';
import { v4 as uuidv4 } from 'uuid';

// GET /api/offers - Listar ofertas
export const getOffers = async (req: Request, res: Response) => {
  const offers = getCollectionModel('offers');
  const { isActive, isDraft, createdById, createdByRole } = req.query;

  const filter: Record<string, unknown> = {};
  if (isActive !== undefined) filter.isActive = isActive === 'true';
  if (isDraft !== undefined) filter.isDraft = isDraft === 'true';
  if (createdById) filter.createdById = Number(createdById);
  if (createdByRole) filter.createdByRole = createdByRole;

  const records = await offers.find(filter).sort({ created_at: -1 });
  res.json(records);
};

// GET /api/offers/active - Ofertas activas vigentes
export const getActiveOffers = async (req: Request, res: Response) => {
  const offers = getCollectionModel('offers');
  const now = new Date();

  const records = await offers.find({
    isActive: true,
    isDraft: false,
    startDate: { $lte: now },
    endDate: { $gte: now },
  });

  res.json(records);
};

// GET /api/offers/:id - Obtener oferta específica
export const getOfferById = async (req: Request, res: Response) => {
  const offers = getCollectionModel('offers');
  const record = await offers.findOne({ id: req.params.id });
  
  if (!record) {
    return res.status(404).json({ error: 'Oferta no encontrada' });
  }
  
  res.json(record);
};

// POST /api/offers - Crear oferta
export const createOffer = async (req: Request, res: Response) => {
  try {
    const offers = getCollectionModel('offers');
    
    const record = await offers.create({
      id: req.body.id || `offer-${Date.now()}`,
      courseId: req.body.courseId,
      discount: req.body.discount,
      startDate: new Date(req.body.startDate),
      endDate: new Date(req.body.endDate),
      isActive: req.body.isActive ?? true,
      isDraft: req.body.isDraft ?? false,
      createdByRole: req.body.createdByRole,
      createdById: req.body.createdById,
      headline: req.body.headline,
      description: req.body.description,
      callToAction: req.body.callToAction || 'Ver Oferta',
      created_at: new Date(),
      updated_at: new Date(),
    });
    
    res.status(201).json(record);
  } catch (error) {
    console.error('[offerController] Error creating offer:', error);
    res.status(500).json({ error: 'Error al crear oferta' });
  }
};

// PUT /api/offers/:id - Actualizar oferta
export const updateOffer = async (req: Request, res: Response) => {
  try {
    const offers = getCollectionModel('offers');
    
    const updateData: any = {
      updated_at: new Date(),
    };
    
    if (req.body.discount !== undefined) updateData.discount = req.body.discount;
    if (req.body.startDate) updateData.startDate = new Date(req.body.startDate);
    if (req.body.endDate) updateData.endDate = new Date(req.body.endDate);
    if (req.body.isActive !== undefined) updateData.isActive = req.body.isActive;
    if (req.body.isDraft !== undefined) updateData.isDraft = req.body.isDraft;
    if (req.body.headline !== undefined) updateData.headline = req.body.headline;
    if (req.body.description !== undefined) updateData.description = req.body.description;
    if (req.body.callToAction !== undefined) updateData.callToAction = req.body.callToAction;
    
    await offers.updateOne(
      { id: req.params.id },
      { $set: updateData },
    );
    
    const updated = await offers.findOne({ id: req.params.id });
    res.json(updated);
  } catch (error) {
    console.error('[offerController] Error updating offer:', error);
    res.status(500).json({ error: 'Error al actualizar oferta' });
  }
};

// DELETE /api/offers/:id - Eliminar oferta
export const deleteOffer = async (req: Request, res: Response) => {
  try {
    const offers = getCollectionModel('offers');
    const result = await offers.deleteOne({ id: req.params.id });
    
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Oferta no encontrada' });
    }
    
    res.status(204).send();
  } catch (error) {
    console.error('[offerController] Error deleting offer:', error);
    res.status(500).json({ error: 'Error al eliminar oferta' });
  }
};
