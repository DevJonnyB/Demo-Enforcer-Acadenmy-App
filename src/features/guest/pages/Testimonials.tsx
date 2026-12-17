import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Quote, Sparkles, Star } from 'lucide-react';
import { GuestPageHero } from '../components/GuestPageHero';
import { GuestSection } from '../components/GuestSection';
import { guestTheme } from '../theme';
import { guestTestimonials } from '../data/content';
import { coursesData } from '../../../data/coursesData';
import { Link } from 'react-router-dom';

export const TestimonialsPage: React.FC = () => {
  const groupedTestimonials = useMemo(() => {
    return [
      guestTestimonials.slice(0, 2),
      guestTestimonials.slice(2, 4)
    ];
  }, []);

  const socialProof = useMemo(() => {
    const categories = new Set(coursesData.map((course) => course.category));
    return [
      { label: 'Categorías cubiertas', value: `${categories.size}` },
      { label: 'Satisfacción promedio', value: '4.8 / 5' },
      { label: 'Equipos transformados', value: '350+' }
    ];
  }, []);

  return (
    <main className={guestTheme.pageBackground}>
      <GuestPageHero
        eyebrow="Testimonios"
        title="Historias reales"
        highlight="de equipos que elevaron su operación"
        description="Líderes de talento, seguridad e ingeniería comparten cómo Enforcer Academy cambió sus indicadores." alignment="center"
        actions={[
          { label: 'Explorar servicios empresariales', to: '/b2b-services', variant: 'primary' },
          { label: 'Unirme a la comunidad', to: '/community', variant: 'secondary' }
        ]}
      />

      <GuestSection
        title="Resultados que hablan por sí mismos"
        description="Cada testimonio proviene de empresas que hoy mantienen planes de capacitación continua con nuestra plataforma."
        alignment="center"
      >
        <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-2">
          {socialProof.map((stat) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45 }}
              className={`${guestTheme.surface} ${guestTheme.border} flex flex-col gap-2 rounded-3xl border px-6 py-6 text-center shadow-xl`}
            >
              <span className="text-sm font-semibold uppercase tracking-widest text-[#E05A2A]">{stat.label}</span>
              <span className={`${guestTheme.primaryText} text-3xl font-extrabold`}>{stat.value}</span>
            </motion.div>
          ))}
        </div>
      </GuestSection>

      {groupedTestimonials.map((group, index) => (
        <GuestSection key={index}
          subdued={index % 2 === 0}
          title={index === 0 ? 'Liderazgo en seguridad y cumplimiento' : 'Talento técnico en constante evolución'}
          description={index === 0
            ? 'Gerentes HSE y coordinadores de seguridad comparten cómo lograron auditorías sin hallazgos críticos.'
            : 'Equipos técnicos consolidaron rutas de crecimiento para ascensos y recertificaciones clave.'}
        >
          <div className="grid gap-6 md:grid-cols-2">
            {group.map((testimonial) => (
              <motion.blockquote
                key={testimonial.author}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45 }}
                className={`${guestTheme.surface} ${guestTheme.border} flex h-full flex-col gap-4 rounded-3xl border px-6 py-8 shadow-xl`}
              >
                <Quote className="h-6 w-6 text-[#E05A2A]" />
                <p className={`${guestTheme.secondaryText} text-sm leading-relaxed italic`}>{testimonial.quote}</p>
                <div className="mt-auto">
                  <div className="flex items-center gap-1 text-[#FFD700]">
                    {Array.from({ length: testimonial.rating ?? 0 }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4" />
                    ))}
                  </div>
                  <p className={`${guestTheme.primaryText} mt-3 text-sm font-semibold`}>{testimonial.author}</p>
                  <p className="text-xs uppercase tracking-wide text-[#E05A2A]">{testimonial.role} · {testimonial.company}</p>
                </div>
              </motion.blockquote>
            ))}
          </div>
        </GuestSection>
      ))}

      <GuestSection
        title="¿Quieres convertir a tu equipo en el próximo caso de éxito?"
        description="Diseñamos planes a la medida según tus riesgos, operaciones y metas de auditoría." alignment="center" subdued
      >
        <div className="flex flex-col items-center gap-4 text-center">
          <p className={`${guestTheme.secondaryText} max-w-2xl text-lg`}>
            Agenda una sesión estratégica para mapear competencias, certificaciones por renovar y tecnología necesaria.
          </p>
          <div className="flex flex-col gap-4 sm:flex-row">
            <Link
              to="/contact"
              className={`rounded-xl bg-[#E05A2A] px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-[#E05A2A]/30 transition hover:bg-[#c94d23] focus-visible:outline-none ${guestTheme.accentRing}`}
            >
              Hablar con un especialista
            </Link>
            <Link
              to="/courses"
              className={`rounded-xl border border-white/30 bg-white/5 px-8 py-3 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-none ${guestTheme.accentRing}`}
            >
              Consultar catálogo completo
            </Link>
          </div>
        </div>
      </GuestSection>
    </main>
  );
};

export default TestimonialsPage;
