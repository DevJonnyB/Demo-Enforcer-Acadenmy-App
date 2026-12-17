import React from 'react';
import { Target } from 'lucide-react';

export const InstructorProgresoMejoradoTab: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="bg-gradient-to-br from-orange-500/10 to-orange-600/5 dark:from-orange-500/20 dark:to-orange-600/10 rounded-2xl p-8 max-w-md w-full border border-orange-200 dark:border-orange-800">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mx-auto">
            <Target className="w-8 h-8 text-orange-500" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
            Progreso Académico
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Esta sección mostrará el progreso y desempeño de tus estudiantes en tiempo real.
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-500">
            Funcionalidad en desarrollo - Próximamente conectada con datos reales del backend.
          </p>
        </div>
      </div>
    </div>
  );
};
