// back/src/models/Session.ts
import { Schema, model, type Document } from 'mongoose';

export interface ISession extends Document {
  id: string;
  course_id: string;
  instructor_id: string;
  titulo: string;
  fecha: Date;
  hora_inicio: string;
  hora_fin: string;
  modalidad: 'presencial' | 'virtual' | 'hibrida';
  ubicacion?: string;
  url_reunion?: string;
  capacidad_maxima?: number;
  estudiantes_inscritos: number;
  estado: 'programada' | 'en_curso' | 'completada' | 'cancelada';
  asistencia: Array<{
    user_id: string;
    asistio: boolean;
    hora_entrada?: string;
  }>;
  created_at: Date;
  updated_at: Date;
}

const sessionSchema = new Schema<ISession>(
  {
    id: { type: String, required: true, unique: true, index: true },
    course_id: { type: String, required: true, index: true },
    instructor_id: { type: String, required: true, index: true },
    titulo: { type: String, required: true },
    fecha: { type: Date, required: true, index: true },
    hora_inicio: { type: String, required: true },
    hora_fin: { type: String, required: true },
    modalidad: {
      type: String,
      enum: ['presencial', 'virtual', 'hibrida'],
      default: 'virtual',
    },
    ubicacion: { type: String },
    url_reunion: { type: String },
    capacidad_maxima: { type: Number },
    estudiantes_inscritos: { type: Number, default: 0 },
    estado: {
      type: String,
      enum: ['programada', 'en_curso', 'completada', 'cancelada'],
      default: 'programada',
    },
    asistencia: [
      {
        user_id: { type: String, required: true },
        asistio: { type: Boolean, default: false },
        hora_entrada: { type: String },
      },
    ],
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    collection: 'sessions',
  },
);

export const Session = model<ISession>('Session', sessionSchema);
