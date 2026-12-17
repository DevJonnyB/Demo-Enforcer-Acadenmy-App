import React from 'react';
import { Users } from 'lucide-react';

export const InstructorEstudiantesMejoradoTab: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 dark:from-blue-500/20 dark:to-blue-600/10 rounded-2xl p-8 max-w-md w-full border border-blue-200 dark:border-blue-800">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto">
            <Users className="w-8 h-8 text-blue-500" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
            Gestión de Estudiantes
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Aquí podrás administrar y dar seguimiento a tus estudiantes inscritos en tus cursos.
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-500">
            Funcionalidad en desarrollo - Próximamente conectada con datos reales del backend.
          </p>
        </div>
      </div>
    </div>
  );
};
