import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, MapPin, Video } from 'lucide-react';

interface ClassItem {
  id: string;
  date: string;
  time: string;
  course: string;
  instructor: string;
  location: string;
  type: 'presencial' | 'online';
}

const MOCK_CLASSES: ClassItem[] = [
  {
    id: '1',
    date: '2025-10-20',
    time: '14:00 - 18:00',
    course: 'Perforación Direccional',
    instructor: 'Dr. Carlos Martínez',
    location: 'Sede Norte - Aula 205',
    type: 'presencial',
  },
  {
    id: '2',
    date: '2025-10-22',
    time: '10:00 - 14:00',
    course: 'Geología del Petróleo',
    instructor: 'Ing. Ana López',
    location: 'Zoom',
    type: 'online',
  },
  {
    id: '3',
    date: '2025-10-24',
    time: '09:00 - 13:00',
    course: 'Seguridad en Instalaciones Petroleras',
    instructor: 'Ing. Roberto Sánchez',
    location: 'Sede Principal - Aula 101',
    type: 'presencial',
  },
];

export const NextClasses: React.FC = () => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]}`;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <div className="space-y-4">
        {MOCK_CLASSES.map((classItem, index) => (
          <motion.div
            key={classItem.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-start space-x-4 p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            {/* Date Badge */}
            <div className="flex-shrink-0 text-center min-w-[64px]">
              <div className="bg-gradient-to-br from-[#E05A2A] to-[#FFD700] text-white rounded-lg p-3">
                <div className="text-2xl font-bold">{new Date(classItem.date).getDate()}</div>
                <div className="text-xs">{formatDate(classItem.date).split(',')[0]}</div>
              </div>
            </div>

            {/* Class Details */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between mb-2">
                <h4 className="text-base font-semibold text-gray-900 dark:text-white">
                  {classItem.course}
                </h4>
                {classItem.type === 'online' ? (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200">
                    <Video className="w-3 h-3 mr-1" />
                    Online
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200">
                    Presencial
                  </span>
                )}
              </div>

              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                {classItem.instructor}
              </p>

              <div className="space-y-1">
                <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                  <Clock className="w-4 h-4" />
                  <span>{classItem.time}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                  {classItem.type === 'online' ? (
                    <>
                      <Video className="w-4 h-4" />
                      <span>{classItem.location}</span>
                    </>
                  ) : (
                    <>
                      <MapPin className="w-4 h-4" />
                      <span>{classItem.location}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {MOCK_CLASSES.length === 0 && (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No tienes clases programadas próximamente</p>
        </div>
      )}
    </div>
  );
};
