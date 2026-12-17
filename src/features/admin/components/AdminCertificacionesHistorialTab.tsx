// ================================================
// ENFORCER ACADEMY - AdminCertificacionesHistorialTab.tsx
// Historial de certificados emitidos por alumno
// Permite ver todos los certificados DC-3, DC-4 y constancias
// ================================================
import React from 'react';
import { Award } from 'lucide-react';

// ====================================================================
// COMPONENTE PRINCIPAL
// ====================================================================

const AdminCertificacionesHistorialTab: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="bg-gradient-to-br from-amber-500/10 to-amber-600/5 dark:from-amber-500/20 dark:to-amber-600/10 rounded-2xl p-8 max-w-md w-full border border-amber-200 dark:border-amber-800">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mx-auto">
            <Award className="w-8 h-8 text-amber-500" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
            Historial de Certificaciones
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Aquí podrás consultar todos los certificados DC-3, DC-4 y constancias emitidos por alumno, incluyendo su vigencia y estatus.
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-500">
            Funcionalidad en desarrollo - Próximamente conectada con datos reales del backend.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminCertificacionesHistorialTab;
