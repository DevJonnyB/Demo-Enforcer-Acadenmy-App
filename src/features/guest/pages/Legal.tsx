import React from 'react';
import { motion } from 'framer-motion';
import { FileText, Gavel, ShieldAlert, ShieldCheck } from 'lucide-react';
import { GuestPageHero } from '../components/GuestPageHero';
import { GuestSection } from '../components/GuestSection';
import { guestTheme } from '../theme';

const legalFramework = [
  {
    title: 'Marco STPS y NOMs aplicables',
    points: [
      'NOM-009-STPS (Trabajos en altura)',
      'NOM-010-STPS (Agentes químicos nocivos)',
      'NOM-020-STPS (Recipientes sujetos a presión)',
      'NOM-035-STPS (Factores psicosociales)'
    ]
  },
  {
    title: 'Certificaciones y organismos',
    points: [
      'CONOCER: Estándares EC0217, EC0301, EC0680',
      'IADC / RIGPASS para operaciones de perforación',
      'OSHA y API RP relevantes para seguridad industrial'
    ]
  }
];

const dataGovernance = [
  'Evidencias de competencia (DC-3/DC-4) cifradas y disponibles con niveles de acceso basados en roles.',
  'Respaldo automático en infraestructura certificada SOC 2 Tipo II.',
  'Trazabilidad completa para auditorías internas y externas.'
];

export const LegalPage: React.FC = () => {
  return (
    <main className={guestTheme.pageBackground}>
      <GuestPageHero
        eyebrow="Legal y cumplimiento"
        title="Cumplimos y ayudamos a cumplir"
        highlight="con cada requisito normativo"
        description="Nuestro modelo de capacitación nace a partir de la legislación mexicana vigente y estándares internacionales de seguridad en la industria petrolera."
        actions={[
          { label: 'Descargar brochure compliance', to: '/files/enforcer-compliance.pdf', variant: 'secondary' },
          { label: 'Contactar equipo legal', to: '/contact', variant: 'primary' }
        ]}
      />

      <GuestSection
        title="Normatividad integrada"
        description="Cada programa se construye respetando lineamientos STPS, CONOCER y organismos internacionales."
      >
        <div className="grid gap-6 md:grid-cols-2">
          {legalFramework.map((item) => (
            <motion.article
              key={item.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45 }}
              className={`${guestTheme.surface} ${guestTheme.border} rounded-3xl border px-6 py-8 shadow-xl`}
            >
              <div className="mb-4 flex items-center gap-3 text-[#E05A2A]">
                <ShieldCheck className="h-6 w-6" />
                <h3 className={`${guestTheme.primaryText} text-xl font-semibold`}>{item.title}</h3>
              </div>
              <ul className={`${guestTheme.secondaryText} space-y-2 text-sm leading-relaxed`}>
                {item.points.map((point) => (
                  <li key={point} className="flex items-start gap-2">
                    <span className="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-[#E05A2A]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </motion.article>
          ))}
        </div>
      </GuestSection>

      <GuestSection
        title="Protección de datos y evidencias"
        description="La plataforma asegura la custodia de expedientes y el manejo responsable de información sensible."
        subdued
      >
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45 }}
          className={`${guestTheme.surface} ${guestTheme.border} rounded-3xl border px-6 py-8 shadow-xl`}
        >
          <div className="mb-4 flex items-center gap-3 text-[#E05A2A]">
            <ShieldAlert className="h-6 w-6" />
            <h3 className={`${guestTheme.primaryText} text-xl font-semibold`}>Política de datos y privacidad</h3>
          </div>
          <ul className={`${guestTheme.secondaryText} space-y-3 text-sm leading-relaxed`}>
            {dataGovernance.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-[#E05A2A]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className={`${guestTheme.secondaryText} mt-6 text-sm leading-relaxed`}>
            El acceso a datos personales se otorga bajo acuerdos de confidencialidad y auditorías periódicas, alineado con la Ley Federal de Protección de Datos Personales.
          </p>
        </motion.div>
      </GuestSection>

      <GuestSection
        title="Avisos legales"
        description="La información publicada puede actualizarse sin previo aviso para reflejar cambios regulatorios o nuevos acuerdos con organismos acreditadores."
        alignment="center"
      >
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45 }}
          className={`${guestTheme.surface} ${guestTheme.border} mx-auto max-w-4xl rounded-3xl border px-6 py-8 shadow-xl`}
        >
          <div className="flex flex-col gap-4 text-left text-sm leading-relaxed md:text-base">
            <div className="flex items-center gap-3 text-[#E05A2A]">
              <FileText className="h-6 w-6" />
              <h3 className={`${guestTheme.primaryText} text-xl font-semibold`}>Condiciones de uso</h3>
            </div>
            <p className={guestTheme.secondaryText}>
              La plataforma Enforcer Academy debe utilizarse conforme a los contratos de servicio vigentes. Queda prohibida la reproducción del material didáctico sin autorización escrita.
            </p>
            <div className="flex items-center gap-3 text-[#E05A2A]">
              <Gavel className="h-6 w-6" />
              <h3 className={`${guestTheme.primaryText} text-xl font-semibold`}>Jurisdicción</h3>
            </div>
            <p className={guestTheme.secondaryText}>
              Cualquier controversia se resolverá conforme a las leyes mexicanas. El domicilio legal para notificaciones se establece en Ciudad del Carmen, Campeche.
            </p>
          </div>
        </motion.div>
      </GuestSection>
    </main>
  );
};

export default LegalPage;
