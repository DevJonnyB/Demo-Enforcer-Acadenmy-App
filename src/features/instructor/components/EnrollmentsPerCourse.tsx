import React, { useEffect, useState } from 'react';
import { DataTable } from '../../../shared/components/DataTable';
import { Chip } from '../../../shared/components/Chip';
import { enrollmentsService } from '../../../services/mock/enrollments.service';
import { Mail } from 'lucide-react';

interface EnrollmentsPerCourseProps {
  courseId: number;
}

interface Enrollment extends Record<string, unknown> {
  id: number;
  studentName: string;
  email: string;
  progress: number;
  status: string;
}

export const EnrollmentsPerCourse: React.FC<EnrollmentsPerCourseProps> = ({ courseId }) => {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    enrollmentsService.getByCourse(courseId).then((data) => {
      setEnrollments(data);
      setLoading(false);
    });
  }, [courseId]);

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'completado':
        return 'success';
      case 'activo':
        return 'info' as 'success';
      case 'inactivo':
        return 'error';
      default:
        return 'default';
    }
  };

  const columns = [
    {
      header: 'Alumno',
      accessor: 'studentName' as keyof Enrollment,
      cell: (row: Enrollment) => (
        <span className="font-medium text-gray-900 dark:text-white">
          {row.studentName}
        </span>
      ),
    },
    {
      header: 'Email',
      accessor: 'email' as keyof Enrollment,
      cell: (row: Enrollment) => (
        <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
          <Mail className="w-4 h-4" />
          <span className="text-sm">{row.email}</span>
        </div>
      ),
    },
    {
      header: 'Progreso',
      accessor: 'progress' as keyof Enrollment,
      cell: (row: Enrollment) => (
        <div className="flex items-center space-x-3">
          <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2 max-w-[120px]">
            <div
              className="bg-[#E05A2A] h-2 rounded-full transition-all"
              style={{ width: `${row.progress}%` }}
            />
          </div>
          <span className="text-sm font-medium text-gray-900 dark:text-white min-w-[45px]">
            {row.progress}%
          </span>
        </div>
      ),
    },
    {
      header: 'Estado',
      accessor: 'status' as keyof Enrollment,
      cell: (row: Enrollment) => (
        <Chip variant={getStatusVariant(row.status)}>
          {row.status.toUpperCase()}
        </Chip>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-8">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#E05A2A]"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Inscripciones del Curso
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          {enrollments.length} estudiantes inscritos
        </p>
      </div>
      
      <DataTable
        data={enrollments}
        columns={columns}
        itemsPerPage={10}
        searchKeys={['studentName', 'email']}
      />
    </div>
  );
};
