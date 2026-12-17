// back/src/models/Certificate.ts
import { Schema, model, type Document } from 'mongoose';

export interface ICertificate extends Document {
  id: string;
  user_id: string;
  course_id: string;
  enrollment_id?: string;
  folio: string; // DC3-2025-000001
  tipo: 'dc3' | 'dc4' | 'conocer' | 'participacion';
  estado: 'emitido' | 'pendiente' | 'revocado';
  fecha_emision: Date;
  fecha_expiracion?: Date;
  calificacion?: number;
  horas: number;
  instructor_id: string;
  instructor_nombre: string;
  pdf_url?: string;
  qr_code?: string;
  metadata: {
    nombre_completo: string;
    curso_titulo: string;
    categoria: string;
    competencias?: string[];
    observaciones?: string;
  };
  created_at: Date;
  updated_at: Date;
}

const certificateSchema = new Schema<ICertificate>(
  {
    id: { type: String, required: true, unique: true, index: true },
    user_id: { type: String, required: true, index: true },
    course_id: { type: String, required: true, index: true },
    enrollment_id: { type: String, index: true },
    folio: { type: String, required: true, unique: true, index: true },
    tipo: {
      type: String,
      enum: ['dc3', 'dc4', 'conocer', 'participacion'],
      default: 'participacion',
    },
    estado: {
      type: String,
      enum: ['emitido', 'pendiente', 'revocado'],
      default: 'pendiente',
    },
    fecha_emision: { type: Date, required: true },
    fecha_expiracion: { type: Date },
    calificacion: { type: Number, min: 0, max: 100 },
    horas: { type: Number, required: true },
    instructor_id: { type: String, required: true },
    instructor_nombre: { type: String, required: true },
    pdf_url: { type: String },
    qr_code: { type: String },
    metadata: {
      nombre_completo: { type: String, required: true },
      curso_titulo: { type: String, required: true },
      categoria: { type: String },
      competencias: [{ type: String }],
      observaciones: { type: String },
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    collection: 'certificates',
  },
);

export const Certificate = model<ICertificate>('Certificate', certificateSchema);
