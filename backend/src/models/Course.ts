// back/src/models/Course.ts
import { Schema, model, type Document } from 'mongoose';

export interface ICourse extends Document {
  id: string;
  titulo: string;
  descripcion: string;
  categoria: string;
  nivel: 'Principiante' | 'Intermedio' | 'Avanzado';
  modalidad?: 'Online' | 'Presencial' | 'Híbrido';
  duracion?: string; // ej: "40 horas"
  precio?: number;
  imagen_url?: string;
  video_url?: string;
  instructor_id: string;
  etiquetas?: string[]; // tags
  objetivos?: string[]; // objectives
  requisitos?: string[]; // requirements/prerequisites
  beneficios?: string[]; // benefits
  publicado: boolean;
  calificacion_promedio?: number;
  num_estudiantes?: number;
  // Contenido estructurado
  contenido_modulos?: Array<{
    id: string;
    titulo: string;
    orden: number;
    lecciones?: Array<{
      id: string;
      titulo: string;
      tipo: 'video' | 'pdf' | 'quiz' | 'assignment';
      duracion_minutos?: number;
      orden: number;
    }>;
  }>;
  created_at: Date;
  updated_at: Date;
}

const courseSchema = new Schema<ICourse>(
  {
    id: { type: String, required: true, unique: true, index: true },
    titulo: { type: String, required: true },
    descripcion: { type: String, required: true },
    categoria: { type: String, required: true, index: true },
    nivel: {
      type: String,
      enum: ['Principiante', 'Intermedio', 'Avanzado'],
      default: 'Principiante',
    },
    modalidad: {
      type: String,
      enum: ['Online', 'Presencial', 'Híbrido'],
      default: 'Online',
    },
    duracion: { type: String },
    precio: { type: Number, default: 0 },
    imagen_url: { type: String },
    video_url: { type: String },
    instructor_id: { type: String, required: true, index: true },
    etiquetas: [{ type: String }],
    objetivos: [{ type: String }],
    requisitos: [{ type: String }],
    beneficios: [{ type: String }],
    publicado: { type: Boolean, default: false, index: true },
    calificacion_promedio: { type: Number, min: 0, max: 5, default: 0 },
    num_estudiantes: { type: Number, default: 0 },
    contenido_modulos: [
      {
        id: { type: String, required: true },
        titulo: { type: String, required: true },
        orden: { type: Number, required: true },
        lecciones: [
          {
            id: { type: String, required: true },
            titulo: { type: String, required: true },
            tipo: {
              type: String,
              enum: ['video', 'pdf', 'quiz', 'assignment'],
              default: 'video',
            },
            duracion_minutos: { type: Number },
            orden: { type: Number, required: true },
          },
        ],
      },
    ],
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    collection: 'courses',
  },
);

// Índices compuestos
courseSchema.index({ instructor_id: 1, publicado: 1 });
courseSchema.index({ categoria: 1, publicado: 1 });
courseSchema.index({ created_at: -1 });

export const Course = model<ICourse>('Course', courseSchema);
