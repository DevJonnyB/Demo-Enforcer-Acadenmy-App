import React from 'react';
import { FileText } from 'lucide-react';

export const InstructorMaterialesMejoradoTab: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 dark:from-purple-500/20 dark:to-purple-600/10 rounded-2xl p-8 max-w-md w-full border border-purple-200 dark:border-purple-800">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center mx-auto">
            <FileText className="w-8 h-8 text-purple-500" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
            Gestión de Materiales
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Aquí podrás subir, organizar y gestionar todos los materiales de tus cursos.
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-500">
            Funcionalidad en desarrollo - Próximamente conectada con datos reales del backend.
          </p>
        </div>
      </div>
    </div>
  );
};
