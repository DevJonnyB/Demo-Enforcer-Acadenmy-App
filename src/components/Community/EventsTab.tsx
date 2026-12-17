// src/components/Community/EventsTab.tsx
import React from 'react';
import { motion } from 'framer-motion';
import { CalendarIcon, MapPinIcon, VideoCameraIcon } from '@heroicons/react/24/outline';

interface EventsTabProps {
  user: any;
}

export const EventsTab: React.FC<EventsTabProps> = ({ user }) => {
  // Mock events - replace with real data later
  const events = [
    {
      id: 1,
      title: 'Webinar: Nuevas Tecnologías en Perforación',
      type: 'Online',
      date: '2024-02-15',
      time: '10:00 AM',
      location: 'Zoom',
      summary: 'Descubre las últimas innovaciones en tecnología de perforación offshore',
      instructor: 'Dr. Rafael Rodríguez',
      duration: '2 horas',
      price: 'Gratuito',
    },
    {
      id: 2,
      title: 'Taller Práctico: Seguridad H2S',
      type: 'Presencial',
      date: '2024-02-20',
      time: '9:00 AM',
      location: 'Villahermosa, Tabasco',
      summary: 'Taller hands-on sobre detección y manejo de H2S en campo',
      instructor: 'Ing. Milton Pedraza',
      duration: '8 horas',
      price: '$1,200 MXN',
    },
  ];

  return (
    <motion.div
      key="events"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="grid grid-cols-1 md:grid-cols-2 gap-6"
    >
      {events.map((event) => (
        <motion.div
          key={event.id}
          whileHover={{ scale: 1.02 }}
          className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700 hover:border-[#E05A2A] transition-colors"
        >
          <div className="flex items-start gap-3 mb-4">
            {event.type === 'Online' ? (
              <VideoCameraIcon className="w-6 h-6 text-[#E05A2A]" />
            ) : (
              <MapPinIcon className="w-6 h-6 text-[#FFD700]" />
            )}
            <span className="px-3 py-1 bg-[#E05A2A]/20 text-[#E05A2A] text-xs rounded-full font-medium">
              {event.type}
            </span>
          </div>

          <h3 className="text-xl font-bold text-white mb-2">{event.title}</h3>
          <p className="text-gray-400 text-sm mb-4">{event.summary}</p>

          <div className="space-y-2 text-sm text-gray-400 mb-4">
            <div className="flex items-center gap-2">
              <CalendarIcon className="w-4 h-4" />
              <span>
                {event.date} • {event.time}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {event.type === 'Online' ? (
                <VideoCameraIcon className="w-4 h-4" />
              ) : (
                <MapPinIcon className="w-4 h-4" />
              )}
              <span>{event.location}</span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-gray-700">
            <span className="text-[#FFD700] font-bold">{event.price}</span>
            <button className="px-6 py-2 bg-gradient-to-r from-[#E05A2A] to-[#FFD700] text-white rounded-lg hover:shadow-lg transition-shadow">
              Inscribirse
            </button>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
};
