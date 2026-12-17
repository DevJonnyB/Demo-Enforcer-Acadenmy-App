import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Award, Download, Clock, CheckCircle } from 'lucide-react';
import { Chip } from '../../../shared/components/Chip';
import { certificatesService } from '../../../services/mock/certificates.service';

interface Certificate {
  id: string;
  folioDC3: string;
  courseName: string;
  fechaEmision: string;
  estado: string;
  pdfUrl?: string;
}

export const CertificatesGrid: React.FC = () => {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // En un escenario real, obtendríamos el studentId del usuario autenticado
    const studentId = 1;
    
    certificatesService.getByStudent(studentId).then((certs) => {
      setCertificates(certs);
      setLoading(false);
    });
  }, []);

  const getStatusVariant = (status: string) => {
    switch (status.toLowerCase()) {
      case 'emitido':
        return 'success';
      case 'validado':
        return 'info' as 'success';
      case 'pendiente':
        return 'warning';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'emitido':
        return <CheckCircle className="w-5 h-5" />;
      case 'validado':
        return <CheckCircle className="w-5 h-5" />;
      case 'pendiente':
        return <Clock className="w-5 h-5" />;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-8">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#FFD700]"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {certificates.map((cert, index) => (
        <motion.div
          key={cert.id}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: index * 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 hover:shadow-md transition-shadow"
        >
          {/* Certificate Header */}
          <div className="flex items-start space-x-4">
            {/* Icon */}
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-gradient-to-br from-[#FFD700] to-[#FFB200] rounded-lg flex items-center justify-center">
                <Award className="w-6 h-6 text-white" />
              </div>
            </div>

            {/* Certificate Info */}
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-1 truncate">
                {cert.courseName}
              </h4>
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                Folio: {cert.folioDC3}
              </p>
              
              <div className="flex items-center justify-between">
                <Chip variant={getStatusVariant(cert.estado)}>
                  <div className="flex items-center space-x-1">
                    {getStatusIcon(cert.estado)}
                    <span className="text-xs">{cert.estado.toUpperCase()}</span>
                  </div>
                </Chip>

                {cert.estado === 'emitido' && cert.pdfUrl && (
                  <button
                    className="text-[#E05A2A] hover:text-[#C04A1A] transition-colors"
                    title="Descargar certificado"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Emission Date */}
          <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700 text-xs text-gray-500 dark:text-gray-400">
            Emitido: {new Date(cert.fechaEmision).toLocaleDateString('es-MX', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            })}
          </div>
        </motion.div>
      ))}

      {certificates.length === 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-8 text-center">
          <Award className="w-12 h-12 mx-auto mb-3 text-gray-400 opacity-50" />
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            No tienes certificados disponibles aún
          </p>
        </div>
      )}
    </div>
  );
};
