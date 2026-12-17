// back/src/models/Survey.ts
import { Schema, model, type Document } from 'mongoose';

export interface ISurvey extends Document {
  id: string;
  course_id: string;
  session_id?: string;
  titulo: string;
  descripcion?: string;
  tipo: 'satisfaccion' | 'evaluacion' | 'diagnostico' | 'otro';
  preguntas: Array<{
    id: string;
    texto: string;
    tipo: 'abierta' | 'escala' | 'opcion_multiple' | 'si_no';
    opciones?: string[];
    escala_min?: number;
    escala_max?: number;
    obligatoria: boolean;
  }>;
  activa: boolean;
  fecha_inicio?: Date;
  fecha_fin?: Date;
  respuestas_totales: number;
  created_at: Date;
  updated_at: Date;
}

export interface ISurveyResponse extends Document {
  id: string;
  survey_id: string;
  user_id: string;
  course_id: string;
  respuestas: Array<{
    pregunta_id: string;
    respuesta: string | number | boolean;
  }>;
  completada: boolean;
  created_at: Date;
  updated_at: Date;
}

const surveySchema = new Schema<ISurvey>(
  {
    id: { type: String, required: true, unique: true, index: true },
    course_id: { type: String, required: true, index: true },
    session_id: { type: String, index: true },
    titulo: { type: String, required: true },
    descripcion: { type: String },
    tipo: {
      type: String,
      enum: ['satisfaccion', 'evaluacion', 'diagnostico', 'otro'],
      default: 'satisfaccion',
    },
    preguntas: [
      {
        id: { type: String, required: true },
        texto: { type: String, required: true },
        tipo: {
          type: String,
          enum: ['abierta', 'escala', 'opcion_multiple', 'si_no'],
          required: true,
        },
        opciones: [{ type: String }],
        escala_min: { type: Number },
        escala_max: { type: Number },
        obligatoria: { type: Boolean, default: false },
      },
    ],
    activa: { type: Boolean, default: true },
    fecha_inicio: { type: Date },
    fecha_fin: { type: Date },
    respuestas_totales: { type: Number, default: 0 },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    collection: 'surveys',
  },
);

const surveyResponseSchema = new Schema<ISurveyResponse>(
  {
    id: { type: String, required: true, unique: true, index: true },
    survey_id: { type: String, required: true, index: true },
    user_id: { type: String, required: true, index: true },
    course_id: { type: String, required: true, index: true },
    respuestas: [
      {
        pregunta_id: { type: String, required: true },
        respuesta: { type: Schema.Types.Mixed, required: true },
      },
    ],
    completada: { type: Boolean, default: false },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    collection: 'survey_responses',
  },
);

export const Survey = model<ISurvey>('Survey', surveySchema);
export const SurveyResponse = model<ISurveyResponse>('SurveyResponse', surveyResponseSchema);
