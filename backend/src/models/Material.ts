// back/src/models/Material.ts
import { Schema, model, type Document } from 'mongoose';

export interface IMaterial extends Document {
  id: string;
  course_id: string;
  session_id?: string;
  titulo: string;
  descripcion?: string;
  tipo: 'pdf' | 'video' | 'presentacion' | 'documento' | 'enlace' | 'otro';
  url: string;
  file_size?: number;
  duracion?: string; // Para videos: "01:30:00"
  orden: number;
  publico: boolean;
  obligatorio: boolean;
  descargas: number;
  uploaded_by: string;
  created_at: Date;
  updated_at: Date;
}

const materialSchema = new Schema<IMaterial>(
  {
    id: { type: String, required: true, unique: true, index: true },
    course_id: { type: String, required: true, index: true },
    session_id: { type: String, index: true },
    titulo: { type: String, required: true },
    descripcion: { type: String },
    tipo: {
      type: String,
      enum: ['pdf', 'video', 'presentacion', 'documento', 'enlace', 'otro'],
      required: true,
    },
    url: { type: String, required: true },
    file_size: { type: Number },
    duracion: { type: String },
    orden: { type: Number, default: 0 },
    publico: { type: Boolean, default: true },
    obligatorio: { type: Boolean, default: false },
    descargas: { type: Number, default: 0 },
    uploaded_by: { type: String, required: true },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    collection: 'materials',
  },
);

export const Material = model<IMaterial>('Material', materialSchema);
