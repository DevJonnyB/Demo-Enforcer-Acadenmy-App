import React from 'react';
import { StudentComunidadTab } from '../../student/components/StudentComunidadTab';

// For now reuse the student community UI; instructors can participate equally.
export const InstructorComunidadTab: React.FC = () => {
  return <StudentComunidadTab />;
};

export default InstructorComunidadTab;
