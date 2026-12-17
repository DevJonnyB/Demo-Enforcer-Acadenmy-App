import { createClient } from '@mongo/mongo-js'
import { Database } from '../types/mongo'

if (!import.meta.env.VITE_MONGO_URL) {
  throw new Error('Missing environment variable: VITE_MONGO_URL')
}

if (!import.meta.env.VITE_MONGO_ANON_KEY) {
  throw new Error('Missing environment variable: VITE_MONGO_ANON_KEY')
}

export const mongo = createClient<Database>(
  import.meta.env.VITE_MONGO_URL,
  import.meta.env.VITE_MONGO_ANON_KEY
)

export type { Database }