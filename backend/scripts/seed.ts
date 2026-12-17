import { connectDatabase } from '../src/config/database.js';
import { env } from '../src/config/env.js';
import { getCollectionModel } from '../src/models/dynamicModel.js';
import { initialTablesSnapshot } from '../../src/lib/mockDatabase.js';

const seed = async () => {
  await connectDatabase();

  const entries = Object.entries(initialTablesSnapshot);
  for (const [table, rows] of entries) {
    const Model = getCollectionModel(table);
    await Model.deleteMany({});
    if (rows.length) {
      await Model.insertMany(rows);
    }
    console.info(`✅ Seeded ${table} (${rows.length} registros)`);
  }

  console.info('🌱 Seed completo.');
  process.exit(0);
};

seed().catch((error) => {
  console.error('Error seeding database', error);
  process.exit(1);
});
