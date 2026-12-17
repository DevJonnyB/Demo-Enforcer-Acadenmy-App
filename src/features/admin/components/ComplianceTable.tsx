import React from 'react';
import { FileText, Download, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { DataTable } from '../../../shared/components/DataTable';
import { Chip } from '../../../shared/components/Chip';
import { certificatesService } from '../../../services/mock/certificates.service';

type ComplianceStatus = 'PENDIENTE' | 'VALIDADO' | 'EMITIDO' | 'ANULADO';

interface ComplianceRecord {
  id: string;
  folio: string;
  type: 'DC-3' | 'DC-4';
  company: string;
  course: string;
  status: ComplianceStatus;
  dueDate: string;
  responsible: string;
}

const getStatusVariant = (status: ComplianceStatus): 'default' | 'success' | 'warning' | 'error' => {
  switch (status) {
    case 'EMITIDO':
      return 'success';
    case 'VALIDADO':
      return 'info' as 'success'; // Using success as fallback
    case 'PENDIENTE':
      return 'warning';
    case 'ANULADO':
      return 'error';
    default:
      return 'default';
  }
};

const getStatusIcon = (status: ComplianceStatus) => {
  switch (status) {
    case 'EMITIDO':
      return <CheckCircle className="w-4 h-4" />;
    case 'VALIDADO':
      return <CheckCircle className="w-4 h-4" />;
    case 'PENDIENTE':
      return <Clock className="w-4 h-4" />;
    case 'ANULADO':
      return <AlertCircle className="w-4 h-4" />;
  }
};

export const ComplianceTable: React.FC = () => {
  const [records, setRecords] = React.useState<ComplianceRecord[]>([]);

  React.useEffect(() => {
    certificatesService.getAll().then((certificates) => {
      const mappedRecords = certificates.map((cert) => ({
        id: cert.id,
        folio: cert.folio,
        type: cert.type,
        company: cert.empresa,
        course: cert.courseName,
        status: cert.status,
        dueDate: cert.issueDate,
        responsible: 'Admin',
      }));
      setRecords(mappedRecords);
    });
  }, []);

  const columns = [
    {
      header: 'Folio',
      accessor: 'folio' as keyof ComplianceRecord,
      cell: (row: ComplianceRecord) => (
        <div className="flex items-center space-x-2">
          <FileText className="w-4 h-4 text-gray-400" />
          <span className="font-mono text-sm font-medium">{row.folio}</span>
        </div>
      ),
    },
    {
      header: 'Tipo',
      accessor: 'type' as keyof ComplianceRecord,
      cell: (row: ComplianceRecord) => (
        <Chip variant="default">{row.type}</Chip>
      ),
    },
    {
      header: 'Empresa',
      accessor: 'company' as keyof ComplianceRecord,
    },
    {
      header: 'Curso',
      accessor: 'course' as keyof ComplianceRecord,
      cell: (row: ComplianceRecord) => (
        <span className="text-sm text-gray-900 dark:text-white">
          {row.course}
        </span>
      ),
    },
    {
      header: 'Estado',
      accessor: 'status' as keyof ComplianceRecord,
      cell: (row: ComplianceRecord) => (
        <div className="flex items-center space-x-2">
          {getStatusIcon(row.status)}
          <Chip variant={getStatusVariant(row.status)}>
            {row.status}
          </Chip>
        </div>
      ),
    },
    {
      header: 'Fecha',
      accessor: 'dueDate' as keyof ComplianceRecord,
      cell: (row: ComplianceRecord) => (
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {new Date(row.dueDate).toLocaleDateString('es-MX')}
        </span>
      ),
    },
    {
      header: 'Acciones',
      accessor: 'id' as keyof ComplianceRecord,
      cell: (_row: ComplianceRecord) => (
        <button 
          className="text-[#E05A2A] hover:text-[#FFD700] transition-colors"
          title="Descargar"
        >
          <Download className="w-4 h-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
          Cumplimiento STPS/CONOCER
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          Certificaciones DC-3 y DC-4
        </p>
      </div>
      
      <div className="p-6">
        <DataTable
          data={records}
          columns={columns}
          itemsPerPage={10}
          searchKeys={['folio', 'company', 'course']}
        />
      </div>
    </div>
  );
};
