import mongoose, { Schema, model, type Model, type Document } from 'mongoose';

const schemaCache = new Map<string, Model<any>>();

export type DynamicDocument = Document & Record<string, any>;

export const getCollectionModel = (table: string): Model<DynamicDocument> => {
  if (schemaCache.has(table)) {
    return schemaCache.get(table)! as Model<DynamicDocument>;
  }

  if (mongoose.models[table]) {
    schemaCache.set(table, mongoose.models[table]);
    return mongoose.models[table] as Model<DynamicDocument>;
  }

  const schema = new Schema(
    {
      id: { type: String, index: true },
    },
    {
      strict: false,
      minimize: false,
      timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    },
  );

  schema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform: (_doc: Record<string, unknown>, ret: Record<string, unknown>) => {
      if (ret._id) {
        ret._id = String(ret._id);
      }
      return ret;
    },
  });

  const collectionModel = model<DynamicDocument>(table, schema, table);
  schemaCache.set(table, collectionModel);
  return collectionModel;
};
