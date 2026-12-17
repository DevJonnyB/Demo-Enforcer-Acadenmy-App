// src/services/mock/instructors.service.ts
import { mapInstructors, getInstructorById, getAvailableInstructors } from '../adapters/mapInstructors';

export const instructorsService = {
  getAll: () => Promise.resolve(mapInstructors()),
  getById: (id: number) => Promise.resolve(getInstructorById(id)),
  getAvailable: () => Promise.resolve(getAvailableInstructors()),
};
