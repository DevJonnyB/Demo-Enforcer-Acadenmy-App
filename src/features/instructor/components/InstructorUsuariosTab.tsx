import React from 'react';
import { UserCheck } from 'lucide-react';

export const InstructorUsuariosTab: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="bg-gradient-to-br from-indigo-500/10 to-indigo-600/5 dark:from-indigo-500/20 dark:to-indigo-600/10 rounded-2xl p-8 max-w-md w-full border border-indigo-200 dark:border-indigo-800">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center mx-auto">
            <UserCheck className="w-8 h-8 text-indigo-500" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
            Gestión de Alumnos
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Aquí podrás administrar los estudiantes inscritos en tus cursos. Gestiona su información, seguimiento y progreso académico.
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-500">
            Funcionalidad en desarrollo - Próximamente conectada con datos reales del backend.
          </p>
          <div className="pt-4 border-t border-indigo-200 dark:border-indigo-700">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              <strong>Nota:</strong> Como instructor, solo podrás gestionar alumnos, no otros instructores.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InstructorUsuariosTab;
