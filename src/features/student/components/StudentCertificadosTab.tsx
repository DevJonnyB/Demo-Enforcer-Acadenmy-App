import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award, CheckCircle, AlertCircle, Download, Share2, Clock, Calendar
} from 'lucide-react';
import { mongo } from '../../../lib/mongo';
import { useAuth } from '../../../contexts/AuthContext';
import { useStudentLearning } from '../context/StudentLearningContext';

interface Certificate {
  id: number;
  course: string;
  issueDate: string;
  expiryDate: string;
  certificationId: string;
  credentialUrl: string;
  status: 'valido' | 'proximo_vencer' | 'vencido';
  level: 'basico' | 'intermedio' | 'avanzado';
  dc3Key?: string; // storage key when DC-3 has been issued
}

export const StudentCertificadosTab: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const { user } = useAuth();
  const { hasCourses, loading } = useStudentLearning();

  const CERTIFICATES: Certificate[] = useMemo(() => {
    if (!hasCourses) return [];
    return [
    {
      id: 1,
      course: 'RIGPASS Nivel I',
      issueDate: '2024-06-15',
      expiryDate: '2026-06-15',
      certificationId: 'CERT-2024-001-EA',
      credentialUrl: 'https://credentials.enforcer.mx/cert-001',
      status: 'valido',
      level: 'basico',
      dc3Key: `${user?.id ?? 'anon'}/CERT-2024-001-EA.pdf`
    },
    {
      id: 2,
      course: 'H2S Safety Awareness',
      issueDate: '2024-08-20',
      expiryDate: '2025-08-20',
      certificationId: 'CERT-2024-002-EA',
      credentialUrl: 'https://credentials.enforcer.mx/cert-002',
      status: 'proximo_vencer',
      level: 'intermedio'
    },
    {
      id: 3,
      course: 'Geología Petrolera Avanzada',
      issueDate: '2024-03-10',
      expiryDate: '2024-03-10',
      certificationId: 'CERT-2024-003-EA',
      credentialUrl: 'https://credentials.enforcer.mx/cert-003',
      status: 'vencido',
      level: 'avanzado'
    },
    {
      id: 4,
      course: 'Perforación Direccional',
      issueDate: '2024-07-01',
      expiryDate: '2026-07-01',
      certificationId: 'CERT-2024-004-EA',
      credentialUrl: 'https://credentials.enforcer.mx/cert-004',
      status: 'valido',
      level: 'avanzado',
      dc3Key: `${user?.id ?? 'anon'}/CERT-2024-004-EA.pdf`
    },
  ];
  }, [hasCourses, user?.id]);

  const filteredCertificates = useMemo(() => {
    return CERTIFICATES.filter(cert =>
      cert.course.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cert.certificationId.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, CERTIFICATES]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'valido': return 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 border-green-300 dark:border-green-700';
      case 'proximo_vencer': return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 border-yellow-300 dark:border-yellow-700';
      case 'vencido': return 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 border-red-300 dark:border-red-700';
      default: return 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-300';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'valido': return 'Válido';
      case 'proximo_vencer': return 'Próximo a vencer';
      case 'vencido': return 'Vencido';
      default: return status;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'valido': return <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />;
      case 'proximo_vencer': return <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />;
      case 'vencido': return <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />;
      default: return null;
    }
  };

  const statsCards = [
    {
      label: 'Certificados Válidos',
      value: CERTIFICATES.filter(c => c.status === 'valido').length,
      color: 'bg-green-500/10 dark:bg-green-500/20'
    },
    {
      label: 'Próximos a Vencer',
      value: CERTIFICATES.filter(c => c.status === 'proximo_vencer').length,
      color: 'bg-yellow-500/10 dark:bg-yellow-500/20'
    },
    {
      label: 'Vencidos',
      value: CERTIFICATES.filter(c => c.status === 'vencido').length,
      color: 'bg-red-500/10 dark:bg-red-500/20'
    },
  ];

  const downloadDC3 = async (cert: Certificate) => {
    if (!cert.dc3Key) {
      window.alert('La constancia DC-3 aún no está disponible.');
      return;
    }
    try {
      // Try signed URL first (valid for 60 seconds)
      const { data, error } = await mongo
        .storage
        .from('dc3-certificates')
        .createSignedUrl(cert.dc3Key, 60);
      if (error) throw error;
      const url = data?.signedUrl;
      if (!url) throw new Error('No se pudo generar el enlace.');
      window.open(url, '_blank');
    } catch (_e) {
      window.alert('No fue posible descargar la DC-3. Intenta más tarde.');
    }
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center text-gray-500">
        Cargando tus certificados...
      </div>
    );
  }

  if (!hasCourses) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-600 p-10 text-center">
        <Award className="w-12 h-12 text-orange-400 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Aún no tienes certificados</h3>
        <p className="text-gray-500 dark:text-gray-400">
          Completa tus primeros cursos y aquí podrás descargar tus certificados y constancias DC-3.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {statsCards.map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className={`${stat.color} rounded-lg p-6 border border-gray-200 dark:border-gray-700`}
          >
            <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">{stat.label}</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Search */}
      <div className="flex gap-4 items-center">
        <input
          type="text"
          placeholder="Buscar por curso o ID de certificado..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
        />
      </div>

      {/* Certificates List */}
      <div className="space-y-3">
        {filteredCertificates.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700"
          >
            <Award className="w-12 h-12 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">No hay certificados que coincidan</p>
          </motion.div>
        ) : (
          filteredCertificates.map((cert, idx) => (
            <motion.div
              key={cert.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg dark:hover:shadow-gray-900/50 transition-shadow"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <Award className="w-5 h-5 text-orange-500" />
                    <h3 className="font-semibold text-gray-900 dark:text-white text-lg">{cert.course}</h3>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm">
                    <div>
                      <p className="text-gray-600 dark:text-gray-400 text-xs">ID de Certificado</p>
                      <p className="font-mono text-gray-900 dark:text-white">{cert.certificationId}</p>
                    </div>
                    <div>
                      <p className="text-gray-600 dark:text-gray-400 text-xs flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> Emitido
                      </p>
                      <p className="text-gray-900 dark:text-white">{new Date(cert.issueDate).toLocaleDateString('es-MX')}</p>
                    </div>
                    <div>
                      <p className="text-gray-600 dark:text-gray-400 text-xs flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Expira
                      </p>
                      <p className="text-gray-900 dark:text-white">{new Date(cert.expiryDate).toLocaleDateString('es-MX')}</p>
                    </div>
                    <div>
                      <p className="text-gray-600 dark:text-gray-400 text-xs">Nivel</p>
                      <p className="text-gray-900 dark:text-white capitalize font-medium">{cert.level}</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-3">
                  <div className={`flex items-center gap-2 px-3 py-1 rounded-full border ${getStatusColor(cert.status)}`}>
                    {getStatusIcon(cert.status)}
                    <span className="text-xs font-medium">{getStatusLabel(cert.status)}</span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      disabled={!cert.dc3Key}
                      onClick={() => downloadDC3(cert)}
                      className={`p-2 rounded-lg transition-colors ${
                        cert.dc3Key
                          ? 'hover:bg-gray-100 dark:hover:bg-gray-700'
                          : 'opacity-50 cursor-not-allowed'
                      }`}
                      title={cert.dc3Key ? 'Descargar DC-3' : 'DC-3 pendiente'}
                    >
                      <Download className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                    </button>
                    <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors" title="Compartir">
                      <Share2 className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};
