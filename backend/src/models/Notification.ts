// back/src/models/Notification.ts
import { Schema, model, type Document } from 'mongoose';

export interface INotification extends Document {
  id: string;
  user_id?: string; // null = para todos
  tipo: 'info' | 'warning' | 'error' | 'success';
  titulo: string;
  mensaje: string;
  leida: boolean;
  accion_url?: string;
  accion_texto?: string;
  prioridad: 'baja' | 'media' | 'alta';
  expira_en?: Date;
  created_at: Date;
  updated_at: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    id: { type: String, required: true, unique: true, index: true },
    user_id: { type: String, index: true },
    tipo: {
      type: String,
      enum: ['info', 'warning', 'error', 'success'],
      default: 'info',
    },
    titulo: { type: String, required: true },
    mensaje: { type: String, required: true },
    leida: { type: Boolean, default: false, index: true },
    accion_url: { type: String },
    accion_texto: { type: String },
    prioridad: {
      type: String,
      enum: ['baja', 'media', 'alta'],
      default: 'media',
    },
    expira_en: { type: Date },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    collection: 'notifications',
  },
);

export const Notification = model<INotification>('Notification', notificationSchema);
