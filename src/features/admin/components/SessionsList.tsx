import React from 'react';
import { Calendar, Users, MapPin, Eye } from 'lucide-react';
import { DataTable } from '../../../shared/components/DataTable';
import { Chip } from '../../../shared/components/Chip';
import { coursesService } from '../../../services/mock/courses.service';

interface Session {
  id: string;
  date: string;
  course: string;
  instructor: string;
  capacity: {
    used: number;
    total: number;
  };
  location: string;
}

export const SessionsList: React.FC = () => {
  const [sessions, setSessions] = React.useState<Session[]>([]);

  React.useEffect(() => {
    coursesService.getAll().then((courses) => {
      const mockSessions = courses.slice(0, 8).map((course, index) => ({
        id: `session-${index + 1}`,
        date: new Date(Date.now() + index * 86400000 * 3).toISOString(),
        course: course.title,
        instructor: course.instructor?.name || 'Por asignar',
        capacity: {
          used: Math.floor(Math.random() * 30) + 10,
          total: 30,
        },
        location: 'Sede Principal',
      }));
      setSessions(mockSessions);
    });
  }, []);

  const getCapacityStatus = (used: number, total: number) => {
    const percentage = (used / total) * 100;
    if (percentage >= 90) return 'success';
    if (percentage >= 70) return 'warning';
    return 'default';
  };

  const columns = [
    {
      header: 'Fecha',
      accessor: 'date' as keyof Session,
      cell: (row: Session) => (
        <div className="flex items-center space-x-2">
          <Calendar className="w-4 h-4 text-gray-400" />
          <span className="text-sm">
            {new Date(row.date).toLocaleDateString('es-MX', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })}
          </span>
        </div>
      ),
    },
    {
      header: 'Curso',
      accessor: 'course' as keyof Session,
      cell: (row: Session) => (
        <span className="font-medium text-gray-900 dark:text-white">
          {row.course}
        </span>
      ),
    },
    {
      header: 'Instructor',
      accessor: 'instructor' as keyof Session,
    },
    {
      header: 'Aforo',
      accessor: 'capacity' as keyof Session,
      cell: (row: Session) => (
        <div className="flex items-center space-x-2">
          <Users className="w-4 h-4 text-gray-400" />
          <span className="text-sm">
            {row.capacity.used}/{row.capacity.total}
          </span>
          <Chip
            variant={getCapacityStatus(row.capacity.used, row.capacity.total)}
          >
            {Math.round((row.capacity.used / row.capacity.total) * 100)}%
          </Chip>
        </div>
      ),
    },
    {
      header: 'Ubicación',
      accessor: 'location' as keyof Session,
      cell: (row: Session) => (
        <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
          <MapPin className="w-4 h-4" />
          <span className="text-sm">{row.location}</span>
        </div>
      ),
    },
    {
      header: 'Acciones',
      accessor: 'id' as keyof Session,
      cell: (_row: Session) => (
        <button className="text-[#E05A2A] hover:text-[#FFD700] transition-colors">
          <Eye className="w-4 h-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
          Próximas Sesiones
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          Calendario de sesiones programadas
        </p>
      </div>
      
      <div className="p-6">
        <DataTable
          data={sessions}
          columns={columns}
          itemsPerPage={5}
        />
      </div>
    </div>
  );
};
