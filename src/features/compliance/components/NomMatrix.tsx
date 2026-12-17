import { FC, useState } from 'react'
import { motion } from 'framer-motion'
import { FileCheck, AlertCircle, Calendar } from 'lucide-react'

type NomMatrixProps = Record<string, never>

interface NomEntry {
  courseId: string
  courseName: string
  nomCode: string
  nomName: string
  evidenceRequired: string[]
  recertMonths: number
  lastCertDate?: string
  nextCertDate?: string
  status: 'valid' | 'expiring' | 'expired'
}

const mockData: NomEntry[] = [
  {
    courseId: '1',
    courseName: 'Seguridad en Alturas',
    nomCode: 'NOM-009-STPS-2011',
    nomName: 'Condiciones de seguridad para trabajos en altura',
    evidenceRequired: ['Evaluación práctica', 'Examen teórico', 'Certificado médico'],
    recertMonths: 12,
    lastCertDate: '2024-09-15',
    nextCertDate: '2025-09-15',
    status: 'valid'
  },
  {
    courseId: '2',
    courseName: 'Manejo de Sustancias Químicas',
    nomCode: 'NOM-018-STPS-2015',
    nomName: 'Sistema armonizado para la identificación y comunicación de peligros y riesgos',
    evidenceRequired: ['Examen teórico', 'Práctica de identificación'],
    recertMonths: 24,
    lastCertDate: '2023-10-01',
    nextCertDate: '2025-10-01',
    status: 'expiring'
  }
]

export const NomMatrix: FC<NomMatrixProps> = () => {
  const [data] = useState<NomEntry[]>(mockData)

  const getStatusColor = (status: NomEntry['status']) => {
    switch (status) {
      case 'valid':
        return 'text-green-600 dark:text-green-400'
      case 'expiring':
        return 'text-yellow-600 dark:text-yellow-400'
      case 'expired':
        return 'text-red-600 dark:text-red-400'
      default:
        return 'text-gray-600 dark:text-gray-400'
    }
  }

  const getStatusIcon = (status: NomEntry['status']) => {
    switch (status) {
      case 'valid':
        return <FileCheck className="w-5 h-5" />
      case 'expiring':
        return <Calendar className="w-5 h-5" />
      case 'expired':
        return <AlertCircle className="w-5 h-5" />
    }
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
        <thead className="bg-gray-50 dark:bg-gray-800">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Curso
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              NOM
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Evidencias
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Recertificación
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Estado
            </th>
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
          {data.map((entry, index) => (
            <motion.tr
              key={`${entry.courseId}-${entry.nomCode}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm font-medium text-gray-900 dark:text-white">
                  {entry.courseName}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  ID: {entry.courseId}
                </div>
              </td>
              <td className="px-6 py-4">
                <div className="text-sm text-gray-900 dark:text-white">
                  {entry.nomCode}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  {entry.nomName}
                </div>
              </td>
              <td className="px-6 py-4">
                <ul className="text-sm text-gray-500 dark:text-gray-400">
                  {entry.evidenceRequired.map((evidence, i) => (
                    <li key={i} className="flex items-center space-x-1">
                      <span>•</span>
                      <span>{evidence}</span>
                    </li>
                  ))}
                </ul>
              </td>
              <td className="px-6 py-4">
                <div className="text-sm text-gray-900 dark:text-white">
                  Cada {entry.recertMonths} meses
                </div>
                {entry.nextCertDate && (
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    Próxima: {new Date(entry.nextCertDate).toLocaleDateString('es-MX')}
                  </div>
                )}
              </td>
              <td className="px-6 py-4">
                <div className={`flex items-center space-x-2 ${getStatusColor(entry.status)}`}>
                  {getStatusIcon(entry.status)}
                  <span className="capitalize">
                    {entry.status === 'valid' ? 'Vigente' : 
                     entry.status === 'expiring' ? 'Por vencer' : 
                     'Vencido'}
                  </span>
                </div>
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default NomMatrix