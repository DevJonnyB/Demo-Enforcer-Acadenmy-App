// back/src/models/Offer.ts
import { Schema, model, type Document } from 'mongoose';

export interface IOffer extends Document {
  id: string;
  courseId: number; // ID del curso (matching frontend)
  discount: number; // Porcentaje de descuento (0-100)
  startDate: Date; // Fecha de inicio
  endDate: Date; // Fecha de fin
  isActive: boolean; // Estado activo/inactivo
  isDraft: boolean; // Borrador o publicada
  createdByRole: 'admin' | 'instructor'; // Rol del creador
  createdById?: number; // ID del creador
  headline?: string; // Título de la oferta
  description?: string; // Descripción
  callToAction?: string; // Texto del botón
  created_at: Date;
  updated_at: Date;
}

const offerSchema = new Schema<IOffer>(
  {
    id: { type: String, required: true, unique: true, index: true },
    courseId: { type: Number, required: true, index: true },
    discount: { type: Number, required: true, min: 0, max: 100 },
    startDate: { type: Date, required: true, index: true },
    endDate: { type: Date, required: true, index: true },
    isActive: { type: Boolean, default: true, index: true },
    isDraft: { type: Boolean, default: false, index: true },
    createdByRole: { type: String, enum: ['admin', 'instructor'], required: true },
    createdById: { type: Number },
    headline: { type: String },
    description: { type: String },
    callToAction: { type: String, default: 'Ver Oferta' },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    collection: 'offers',
  },
);

export const Offer = model<IOffer>('Offer', offerSchema);
