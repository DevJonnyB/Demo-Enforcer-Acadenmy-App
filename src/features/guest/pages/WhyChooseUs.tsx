import React from 'react';
import { motion } from 'framer-motion';
import { Award, MonitorSmartphone, ShieldCheck, Star, Users } from 'lucide-react';
import { GuestPageHero } from '../components/GuestPageHero';
import { GuestSection } from '../components/GuestSection';
import { GuestStatsGrid } from '../components/GuestStatsGrid';
import { guestTheme } from '../theme';
import { Link } from 'react-router-dom';

const DIFFERENTIATORS = [
  {
    title: 'Aprendizaje inmersivo',
    description: 'Simuladores 3D, realidad virtual y ejercicios sincronizados con operaciones reales para trasladar el aprendizaje al campo sin riesgo.',
    icon: <MonitorSmartphone className="h-6 w-6 text-[#E05A2A]" />
  },
  {
    title: 'Expertos activos en la industria',
    description: 'Nuestros instructores lideran proyectos para PEMEX, Shell y proveedores globales, lo que garantiza contenido actualizado.',
    icon: <Users className="h-6 w-6 text-[#E05A2A]" />
  },
  {
    title: 'Gestión de cumplimiento STPS',
    description: 'Automatizamos DC-3/DC-4, bitácoras de asistencia, evidencias y auditorías para tus equipos y contratistas.',
    icon: <ShieldCheck className="h-6 w-6 text-[#E05A2A]" />
  },
  {
    title: 'Ruta de certificaciones globales',
    description: 'Preparamos para RIGPASS, H2S, IADC, API-U y credenciales regionales con evaluaciones formativas y exámenes simulados.',
    icon: <Award className="h-6 w-6 text-[#E05A2A]" />
  }
];

const TESTIMONIALS = [
  {
    quote: 'En cuatro meses certificamos a 180 técnicos sin detener operaciones. La plataforma nos dio trazabilidad y alertas automatizadas.',
    author: 'Rocío Hernández',
    role: 'Coordinadora de Capacitación · PEMEX Exploración',
    rating: 5
  },
  {
    quote: 'Los simuladores replican escenarios offshore críticos. El equipo llegó a la auditoría con seguridad y sustento técnico.',
    author: 'Carlos Mendoza',
    role: 'SSPA Superintendent · Halliburton',
    rating: 5
  },
  {
    quote: 'El acompañamiento post-curso y los tableros de seguimiento nos permitieron planear ascensos con datos reales.',
    author: 'María López',
    role: 'HR Business Partner · SLB',
    rating: 5
  }
];

export const WhyChooseUsPage: React.FC = () => {
  return (
    <main className={guestTheme.pageBackground}>
      <GuestPageHero
        eyebrow="¿Por qué Enforcer?"
        title="Formamos especialistas que elevan los indicadores de seguridad"
        highlight="y productividad en cada turno"
        description="Combinamos instrucción técnica, analítica de progreso y gestión documental para que tu operación cumpla y destaque."
        actions={[
          { label: 'Solicitar demo', to: '/contact', variant: 'primary' },
          { label: 'Ver casos de éxito', to: '/testimonials', variant: 'secondary' }
        ]}
        stats={[
          { label: 'Recomendación NPS', value: '92%' },
          { label: 'Horas de simulador', value: '4,000+' },
          { label: 'Equipos certificados', value: '350+' },
          { label: 'Satisfacción promedio', value: '4.8 / 5' }
        ]}
      />

      <GuestSection
        title="Resultados medibles"
        highlight="al implementar nuestra plataforma"
        description="No solo entregamos cursos: construimos rutas de talento basadas en datos para que cada indicador operativo mejore." alignment="center"
      >
        <GuestStatsGrid
          columns={4}
          stats={[
            {
              label: 'Reducción de incidentes',
              value: '-37%',
              caption: 'Promedio a 12 meses en empresas que integran la ruta de seguridad avanzada.'
            },
            {
              label: 'Retorno de inversión',
              value: '2.6x',
              caption: 'Los clientes recuperan la inversión con menor rotación y mejoras en auditorías.'
            },
            {
              label: 'Tiempo de certificación',
              value: '-45%',
              caption: 'Gestión centralizada de evidencias, evaluaciones y bitácoras de asistencia.'
            },
            {
              label: 'Retención del conocimiento',
              value: '88%',
              caption: 'Evaluaciones recurrentes, microlearning y asesorías en vivo.'
            }
          ]}
        />
      </GuestSection>

      <GuestSection
        title="Lo que nos distingue"
        description="Diseñamos experiencias completas, desde el onboarding digital hasta la validación en campo." alignment="center"
      >
        <div className="grid gap-6 md:grid-cols-2">
          {DIFFERENTIATORS.map((item) => (
            <motion.article
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45 }}
              className={`${guestTheme.surface} ${guestTheme.border} flex h-full flex-col gap-4 rounded-3xl border px-6 py-6 shadow-xl`}
            >
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E05A2A]/10">{item.icon}</span>
                <h3 className={`${guestTheme.primaryText} text-xl font-semibold`}>{item.title}</h3>
              </div>
              <p className={`${guestTheme.secondaryText} text-sm leading-relaxed`}>{item.description}</p>
            </motion.article>
          ))}
        </div>
      </GuestSection>

      <GuestSection
        title="Casos reales"
        highlight="respaldan nuestra promesa"
        description="Las organizaciones petroleras y de servicios más exigentes confían la capacitación crítica a Enforcer Academy." alignment="center"
      >
        <div className="grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((testimonial) => (
            <motion.blockquote
              key={testimonial.author}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45 }}
              className={`${guestTheme.surface} ${guestTheme.border} flex h-full flex-col gap-4 rounded-3xl border px-6 py-6 shadow-xl`}
            >
              <Star className="h-6 w-6 text-[#FFD700]" />
              <p className={`${guestTheme.secondaryText} text-sm italic leading-relaxed`}>{testimonial.quote}</p>
              <div className="mt-auto">
                <p className={`${guestTheme.primaryText} text-sm font-semibold`}>{testimonial.author}</p>
                <p className="text-xs uppercase tracking-wide text-[#E05A2A]">{testimonial.role}</p>
              </div>
            </motion.blockquote>
          ))}
        </div>
      </GuestSection>

      <GuestSection
        title="Listo para elevar tus métricas de seguridad y operación"
        description="Configura tu plan empresarial y conecta a tu LMS o ERP actual con nuestro dashboard en cuestión de días." alignment="center" subdued
      >
        <div className="flex flex-col items-center justify-center gap-4 text-center">
          <p className={`${guestTheme.secondaryText} max-w-2xl text-lg`}>
            Agenda una sesión con nuestro equipo académico y conoce cómo trasladamos tu matriz de competencias a Enforcer Academy.
          </p>
          <div className="flex flex-col gap-4 sm:flex-row">
            <Link
              to="/b2b-services"
              className={`rounded-xl bg-[#E05A2A] px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-[#E05A2A]/30 transition hover:bg-[#c94d23] focus-visible:outline-none ${guestTheme.accentRing}`}
            >
              Diseñar plan empresarial
            </Link>
            <Link
              to="/courses"
              className={`rounded-xl border border-white/30 bg-white/5 px-8 py-3 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-none ${guestTheme.accentRing}`}
            >
              Ver programas disponibles
            </Link>
          </div>
        </div>
      </GuestSection>
    </main>
  );
};

export default WhyChooseUsPage;
