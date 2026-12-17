import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileText,
  Calendar,
  Clock,
  Award,
} from 'lucide-react';

interface ValidationItem {
  id: string;
  requirement: string;
  status: 'CUMPLE' | 'NO_CUMPLE' | 'PENDIENTE';
  required: boolean;
  notes?: string;
}

interface CourseComplianceFormProps {
  courseId?: string;
  courseName?: string;
  onSubmit?: (validationData: ValidationItem[]) => void;
  readonly?: boolean;
  existingData?: ValidationItem[];
}

const defaultValidations: ValidationItem[] = [
  {
    id: '1',
    requirement: 'Plan de capacitación aprobado',
    status: 'PENDIENTE',
    required: true,
  },
  {
    id: '2',
    requirement: 'Instructor con certificación vigente',
    status: 'PENDIENTE',
    required: true,
  },
  {
    id: '3',
    requirement: 'Material didáctico completo',
    status: 'PENDIENTE',
    required: true,
  },
  {
    id: '4',
    requirement: 'Instalaciones adecuadas (NOM-037)',
    status: 'PENDIENTE',
    required: true,
  },
  {
    id: '5',
    requirement: 'Duración mínima cumplida (20 horas)',
    status: 'PENDIENTE',
    required: true,
  },
  {
    id: '6',
    requirement: 'Evaluación de aprendizaje definida',
    status: 'PENDIENTE',
    required: true,
  },
  {
    id: '7',
    requirement: 'Lista de asistencia preparada',
    status: 'PENDIENTE',
    required: true,
  },
  {
    id: '8',
    requirement: 'Formato DC-3 disponible',
    status: 'PENDIENTE',
    required: true,
  },
  {
    id: '9',
    requirement: 'Seguro de participantes contratado',
    status: 'PENDIENTE',
    required: false,
  },
  {
    id: '10',
    requirement: 'Evaluación de satisfacción preparada',
    status: 'PENDIENTE',
    required: false,
  },
];

export default function CourseComplianceForm({
  courseId,
  courseName = 'Curso sin nombre',
  onSubmit,
  readonly = false,
  existingData,
}: CourseComplianceFormProps) {
  const [validations, setValidations] = useState<ValidationItem[]>(
    existingData || defaultValidations
  );
  const [selectedItem, setSelectedItem] = useState<string | null>(null);

  const updateValidation = (id: string, status: ValidationItem['status'], notes?: string) => {
    setValidations((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status, notes: notes || item.notes } : item
      )
    );
  };

  const handleSubmit = () => {
    if (onSubmit) {
      onSubmit(validations);
    }
  };

  const getStatusIcon = (status: ValidationItem['status']) => {
    switch (status) {
      case 'CUMPLE':
        return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case 'NO_CUMPLE':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: ValidationItem['status']) => {
    switch (status) {
      case 'CUMPLE':
        return 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800';
      case 'NO_CUMPLE':
        return 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800';
      default:
        return 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700';
    }
  };

  const stats = {
    total: validations.length,
    compliant: validations.filter((v) => v.status === 'CUMPLE').length,
    nonCompliant: validations.filter((v) => v.status === 'NO_CUMPLE').length,
    pending: validations.filter((v) => v.status === 'PENDIENTE').length,
    required: validations.filter((v) => v.required).length,
  };

  const compliancePercentage = Math.round(
    (stats.compliant / stats.total) * 100
  );

  const requiredCompliance = Math.round(
    (validations.filter((v) => v.required && v.status === 'CUMPLE').length /
      stats.required) *
      100
  );

  const canProceed = validations.every(
    (v) => !v.required || v.status === 'CUMPLE'
  );

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <Award className="w-7 h-7 text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Validación de Cumplimiento STPS
          </h2>
        </div>
        <p className="text-gray-600 dark:text-gray-400">
          {courseName} {courseId && `(ID: ${courseId})`}
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {stats.total}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Total</div>
        </div>

        <div className="bg-green-50 dark:bg-green-900/20 rounded-lg shadow p-4">
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">
            {stats.compliant}
          </div>
          <div className="text-sm text-green-700 dark:text-green-300">Cumple</div>
        </div>

        <div className="bg-red-50 dark:bg-red-900/20 rounded-lg shadow p-4">
          <div className="text-2xl font-bold text-red-600 dark:text-red-400">
            {stats.nonCompliant}
          </div>
          <div className="text-sm text-red-700 dark:text-red-300">No Cumple</div>
        </div>

        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg shadow p-4">
          <div className="text-2xl font-bold text-gray-600 dark:text-gray-400">
            {stats.pending}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Pendiente</div>
        </div>

        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg shadow p-4">
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {compliancePercentage}%
          </div>
          <div className="text-sm text-blue-700 dark:text-blue-300">
            Cumplimiento
          </div>
        </div>
      </div>

      {/* Required Items Alert */}
      {!canProceed && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg flex items-start gap-3"
        >
          <AlertTriangle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-yellow-800 dark:text-yellow-300">
              Requisitos obligatorios pendientes
            </p>
            <p className="text-sm text-yellow-700 dark:text-yellow-400 mt-1">
              Cumplimiento de requisitos obligatorios: {requiredCompliance}%.
              Todos los requisitos marcados como obligatorios deben cumplirse para
              poder proceder.
            </p>
          </div>
        </motion.div>
      )}

      {/* Validation Checklist */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Lista de Verificación
          </h3>
        </div>

        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          {validations.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`p-6 transition-colors ${getStatusColor(item.status)}`}
            >
              <div className="flex items-start gap-4">
                {/* Status Icon */}
                <div className="flex-shrink-0 mt-1">
                  {getStatusIcon(item.status)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div className="flex-1">
                      <h4 className="text-base font-medium text-gray-900 dark:text-white mb-1">
                        {item.requirement}
                        {item.required && (
                          <span className="ml-2 px-2 py-0.5 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 text-xs rounded font-medium">
                            Obligatorio
                          </span>
                        )}
                      </h4>
                      {item.notes && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                          {item.notes}
                        </p>
                      )}
                    </div>

                    {/* Status Selector */}
                    {!readonly && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => updateValidation(item.id, 'CUMPLE')}
                          className={`p-2 rounded-lg transition-colors ${
                            item.status === 'CUMPLE'
                              ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'
                              : 'bg-gray-100 text-gray-400 dark:bg-gray-700 dark:text-gray-500 hover:bg-green-50 hover:text-green-600'
                          }`}
                          title="Cumple"
                        >
                          <CheckCircle2 className="w-5 h-5" />
                        </button>

                        <button
                          onClick={() => updateValidation(item.id, 'NO_CUMPLE')}
                          className={`p-2 rounded-lg transition-colors ${
                            item.status === 'NO_CUMPLE'
                              ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'
                              : 'bg-gray-100 text-gray-400 dark:bg-gray-700 dark:text-gray-500 hover:bg-red-50 hover:text-red-600'
                          }`}
                          title="No Cumple"
                        >
                          <XCircle className="w-5 h-5" />
                        </button>

                        <button
                          onClick={() => updateValidation(item.id, 'PENDIENTE')}
                          className={`p-2 rounded-lg transition-colors ${
                            item.status === 'PENDIENTE'
                              ? 'bg-gray-200 text-gray-600 dark:bg-gray-600 dark:text-gray-300'
                              : 'bg-gray-100 text-gray-400 dark:bg-gray-700 dark:text-gray-500 hover:bg-gray-200 hover:text-gray-600'
                          }`}
                          title="Pendiente"
                        >
                          <Clock className="w-5 h-5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Notes Input */}
                  {selectedItem === item.id && !readonly && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-3"
                    >
                      <textarea
                        value={item.notes || ''}
                        onChange={(e) =>
                          updateValidation(item.id, item.status, e.target.value)
                        }
                        placeholder="Agregar notas o comentarios..."
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 resize-none"
                        rows={3}
                      />
                    </motion.div>
                  )}

                  {/* Toggle Notes Button */}
                  {!readonly && (
                    <button
                      onClick={() =>
                        setSelectedItem(selectedItem === item.id ? null : item.id)
                      }
                      className="mt-2 text-sm text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      {selectedItem === item.id ? 'Ocultar notas' : 'Agregar notas'}
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Actions */}
      {!readonly && (
        <div className="mt-6 flex justify-between items-center">
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <Calendar className="w-4 h-4 inline mr-1" />
            Última actualización: {new Date().toLocaleDateString('es-MX')}
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleSubmit}
              disabled={!canProceed}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                canProceed
                  ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg hover:shadow-xl'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed dark:bg-gray-700 dark:text-gray-400'
              }`}
            >
              {canProceed ? 'Aprobar Curso' : 'Completar Requisitos Obligatorios'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
