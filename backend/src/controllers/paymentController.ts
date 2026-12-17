import type { Request, Response } from 'express';
import { randomUUID } from 'crypto';

import { getCollectionModel } from '../models/dynamicModel.js';

export const createPayment = async (req: Request, res: Response) => {
  const payments = getCollectionModel('payments');
  const folio = `PAY-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const record = await payments.create({
    id: randomUUID(),
    folio,
    status: 'pending',
    provider: 'mock',
    fecha: new Date().toISOString(),
    ...req.body,
  });
  res.status(201).json({ data: record.toJSON(), error: null });
};

export const getPaymentByFolio = async (req: Request, res: Response) => {
  const { folio } = req.params;
  const payments = getCollectionModel('payments');
  const payment = await payments.findOne({ folio });
  res.json({ data: payment ? payment.toJSON() : null, error: null });
};

export const getPaymentsByUser = async (req: Request, res: Response) => {
  const { userId } = req.params;
  const payments = getCollectionModel('payments');
  const records = await payments.find({ user_id: userId }).sort({ fecha: -1 });
  res.json({ data: records.map((payment: any) => payment.toJSON()), error: null });
};

export const updatePaymentStatus = async (req: Request, res: Response) => {
  const { folio } = req.params;
  const { status, provider_intent_id } = req.body;
  const payments = getCollectionModel('payments');
  await payments.updateOne(
    { folio },
    {
      $set: {
        status,
        provider_intent_id,
        updated_at: new Date().toISOString(),
      },
    },
  );
  const payment = await payments.findOne({ folio });
  res.json({ data: payment ? payment.toJSON() : null, error: null });
};
