import { randomUUID } from 'crypto';

import { getCollectionModel } from '../models/dynamicModel.js';

const folioCounters = new Map<string, number>();

export const runRpc = async (fnName: string, payload: Record<string, any>) => {
  switch (fnName) {
    case 'generate_payment_folio':
      return generatePaymentFolio();
    case 'process_payment_success':
      return processPaymentSuccess(payload.payment_folio);
    case 'increment_material_downloads':
      return incrementMaterialDownloads(payload.material_id);
    case 'next_folio':
      return nextFolio(payload.prefix);
    case 'log_audit':
      return logAudit(payload);
    default:
      throw Object.assign(new Error(`RPC ${fnName} not implemented`), { status: 400 });
  }
};

const generatePaymentFolio = () => {
  return `FOL-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
};

const nextFolio = (prefix = 'FOLIO') => {
  const current = folioCounters.get(prefix) ?? 0;
  folioCounters.set(prefix, current + 1);
  return `${prefix}-${(current + 1).toString().padStart(4, '0')}`;
};

const processPaymentSuccess = async (folio: string) => {
  const payments = getCollectionModel('payments');
  await payments.updateOne({ folio }, { $set: { status: 'succeeded', updated_at: new Date().toISOString() } });
  return true;
};

const incrementMaterialDownloads = async (materialId: string) => {
  const materials = getCollectionModel('course_materials');
  await materials.updateOne(
    { id: materialId },
    {
      $inc: { descargas: 1 },
      $set: { updated_at: new Date().toISOString() },
    },
  );
  return true;
};

const logAudit = async (payload: Record<string, any>) => {
  const auditLogs = getCollectionModel('audit_logs');
  await auditLogs.create({
    id: randomUUID(),
    created_at: new Date().toISOString(),
    ...payload,
  });
  return true;
};
