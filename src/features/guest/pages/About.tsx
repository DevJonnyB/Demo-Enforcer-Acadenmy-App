import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, CalendarClock, Compass, Users } from 'lucide-react';
import { GuestPageHero } from '../components/GuestPageHero';
import { GuestSection } from '../components/GuestSection';
import { GuestStatsGrid } from '../components/GuestStatsGrid';
import { guestTheme } from '../theme';
import { coursesData } from '../../../data/coursesData';
import { instructorsData } from '../../../data/instructorsData';
import { Link } from 'react-router-dom';

interface TimelineItem {
  year: string;
  title: string;
  description: string;
}

interface MethodologyItem {
  step: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}

const TIMELINE: TimelineItem[] = [
  {
    year: '2010',
    title: 'Inicio del programa corporativo',
    description: 'Primeras capacitaciones presenciales para cuadrillas de perforación y seguridad industrial en el Golfo de México.'
  },
  {
    year: '2015',
    title: 'Expansión internacional',
    description: 'Integración de instructores con experiencia global y convenios con academias especializadas en geociencias.'
  },
  {
    year: '2019',
    title: 'Laboratorios inmersivos',
    description: 'Implementamos simuladores 3D, realidad virtual y protocolos de campo híbridos con monitoreo en vivo.'
  },
  {
    year: '2024',
    title: 'Plataforma Enforcer Academy',
    description: 'Portal con dashboards unificados para admins, instructores y alumnos; analítica avanzada y DC-3 digital.'
  }
];

const METHODOLOGY: MethodologyItem[] = [
  {
    step: '01',
    title: 'Diagnóstico profesional',
    description: 'Definimos brechas técnicas, normas STPS por cubrir y ruta de certificación más eficiente.',
    icon: <Compass className="h-5 w-5" />
  },
  {
    step: '02',
    title: 'Aprendizaje inmersivo',
    description: 'Simulaciones, labs virtuales y casos reales guiados por instructores con experiencia en sitio.',
    icon: <BookOpen className="h-5 w-5" />
  },
  {
    step: '03',
    title: 'Validación y evidencias',
    description: 'Seguimiento de competencias, bitácoras digitales y generación automática de DC-3/DC-4.',
    icon: <CalendarClock className="h-5 w-5" />
  },
  {
    step: '04',
    title: 'Continuidad y red de expertos',
    description: 'Mentorías, comunidad privada y planes de actualización continua para equipos críticos.',
    icon: <Users className="h-5 w-5" />
  }
];

export const AboutPage: React.FC = () => {
  const stats = useMemo(() => {
    const totalCourses = coursesData.length;
    const totalCategories = new Set(coursesData.map((course) => course.category)).size;
    const seniorInstructors = instructorsData.length;

    return [
      {
        label: 'Programas especializados',
        value: `${totalCourses}+`,
        caption: 'Cursos y rutas diseñadas para operaciones upstream, midstream y downstream.'
      },
      {
        label: 'Categorías técnicas',
        value: `${totalCategories}`,
        caption: 'Geociencias, perforación, seguridad industrial, compliance STPS y más.'
      },
      {
        label: 'Instructores senior',
        value: `${seniorInstructors}`,
        caption: 'Profesionales certificados con experiencia comprobada en campo.'
      },
      {
        label: 'Casos industriales',
        value: '180+',
        caption: 'Casos reales documentados que se integran a la plataforma de aprendizaje.'
      }
    ];
  }, []);

  const highlightedInstructors = useMemo(() => instructorsData.slice(0, 6), []);

  return (
    <main className={guestTheme.pageBackground}>
      <GuestPageHero
        eyebrow="Quiénes somos"
        title="Capacitación petrolera diseñada con precisión"
        highlight="para equipos que no pueden fallar"
        description="Integramos experiencia operativa, tecnología inmersiva y cumplimiento normativo para formar especialistas capaces de liderar en campo y offshore."
        actions={[
          { label: 'Explorar catálogo', to: '/courses', variant: 'primary' },
          { label: 'Conocer convenios', to: '/partnerships', variant: 'secondary' }
        ]}
        stats={[
          { label: 'Alianzas corporativas', value: '30+' },
          { label: 'Horas impartidas', value: '12k+' },
          { label: 'Certificaciones emitidas', value: '4.5k' },
          { label: 'Satisfacción promedio', value: '4.8 / 5' }
        ]}
      />

      <GuestSection
        title="Nuestra historia"
        highlight="de excelencia petrolera"
        description="Nacimos para profesionalizar la capacitación técnica en México y LATAM. Hoy somos la referencia en formación petrolera con aval STPS/CONOCER y metodologías basadas en evidencia."
        alignment="center"
      >
        <GuestStatsGrid stats={stats} columns={4} />

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {TIMELINE.map((item) => (
            <motion.div
              key={item.year}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45 }}
              className={`${guestTheme.surface} ${guestTheme.border} rounded-2xl border px-6 py-6 shadow-lg`}
            >
              <div className="text-sm font-semibold uppercase tracking-widest text-[#E05A2A]">{item.year}</div>
              <h3 className={`${guestTheme.primaryText} mt-3 text-xl font-bold`}>{item.title}</h3>
              <p className={`${guestTheme.secondaryText} mt-2 text-sm leading-relaxed`}>{item.description}</p>
            </motion.div>
          ))}
        </div>
      </GuestSection>

      <GuestSection
        title="Ruta metodológica"
        highlight="que asegura competencias"
        description="Cada programa combina teoría aplicada, práctica supervisada y control documental para garantizar evidencias ante auditorías y organismos certificadores."
      >
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {METHODOLOGY.map((item) => (
            <motion.article
              key={item.step}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45 }}
              className={`${guestTheme.surface} ${guestTheme.border} relative flex h-full flex-col gap-4 rounded-3xl border px-6 py-8 shadow-xl`}
            >
              <div className="absolute -top-4 left-6 flex h-10 w-10 items-center justify-center rounded-full bg-[#E05A2A] text-sm font-semibold text-white shadow-lg">{item.step}</div>
              <div className="mt-4 flex items-center gap-3 text-[#E05A2A]">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E05A2A]/10">{item.icon}</span>
                <h3 className={`${guestTheme.primaryText} text-lg font-semibold`}>{item.title}</h3>
              </div>
              <p className={`${guestTheme.secondaryText} text-sm leading-relaxed`}>{item.description}</p>
            </motion.article>
          ))}
        </div>
      </GuestSection>

      <GuestSection
        title="Instructores líderes"
        highlight="que están activos en la industria"
        description="Nuestro claustro combina décadas en proyectos upstream, seguridad y geociencias. Cada programa se actualiza con lecciones aprendidas en operaciones reales."
      >
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {highlightedInstructors.map((instructor) => (
            <motion.article
              key={instructor.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45 }}
              className={`${guestTheme.surface} ${guestTheme.border} flex h-full flex-col gap-4 rounded-3xl border px-6 py-6 shadow-xl`}
            >
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#E05A2A]/15 text-lg font-bold text-[#E05A2A]">
                  {instructor.name
                    .split(' ')
                    .map((part) => part.charAt(0))
                    .join('')
                    .slice(0, 2)}
                </div>
                <div>
                  <h3 className={`${guestTheme.primaryText} text-lg font-semibold`}>{instructor.name}</h3>
                  <p className="text-sm text-[#E05A2A]">{instructor.title}</p>
                </div>
              </div>
              <p className={`${guestTheme.secondaryText} text-sm leading-relaxed`}>{instructor.experiencia}</p>
              <div className={`rounded-2xl border ${guestTheme.border} bg-white/60 p-4 text-sm dark:bg-white/5`}>
                <span className="font-semibold text-[#E05A2A]">Especialidad:</span>
                <p className={`${guestTheme.secondaryText} mt-1 leading-relaxed`}>{instructor.especializacion}</p>
              </div>
              <div className="mt-auto">
                <p className={`${guestTheme.secondaryText} text-xs uppercase tracking-wide`}>Compañías</p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {instructor.companias.slice(0, 4).map((company) => (
                    <span
                      key={company}
                      className="rounded-full bg-[#E05A2A]/10 px-3 py-1 text-xs font-semibold text-[#E05A2A]"
                    >
                      {company}
                    </span>
                  ))}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </GuestSection>

      <GuestSection
        title="¿Listo para impulsar a tu equipo?"
        highlight="Acompañamos desde la planeación hasta la auditoría"
        description="Integra nuestros programas a tu plan anual de capacitación y cumple con los requerimientos de seguridad y operación sin fricción."
        alignment="center"
        subdued
      >
        <div className="flex flex-col items-center justify-center gap-4 text-center">
          <p className={`${guestTheme.secondaryText} max-w-2xl text-lg`}>
            Nuestro equipo académico diseña rutas personalizadas, gestiona evidencias y se encarga de la documentación DC-3/DC-4 para tus colaboradores.
          </p>
          <div className="flex flex-col gap-4 sm:flex-row">
            <Link
              to="/b2b-services"
              className={`rounded-xl bg-[#E05A2A] px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-[#E05A2A]/30 transition hover:bg-[#c94d23] focus-visible:outline-none ${guestTheme.accentRing}`}
            >
              Solicitar plan empresarial
            </Link>
            <Link
              to="/contact"
              className={`rounded-xl border border-white/30 bg-white/5 px-8 py-3 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-none ${guestTheme.accentRing}`}
            >
              Hablar con un asesor
            </Link>
          </div>
        </div>
      </GuestSection>
    </main>
  );
};

export default AboutPage;
