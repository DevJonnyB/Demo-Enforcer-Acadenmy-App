import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, ArrowRight, Shield, Search, Users, Award } from "lucide-react";

interface OnboardingOverlayProps {
  open: boolean;
  onClose: () => void;
}

const OnboardingOverlay: React.FC<OnboardingOverlayProps> = ({ open, onClose }) => {
  const slides = useMemo(
    () => [
      {
        id: 'valor',
        title: 'Formación con impacto real',
        subtitle: 'Certificaciones STPS y CONOCER, orientadas a resultados',
        bullets: [
          'Programas técnicos impartidos por expertos de la industria',
          'Práctica y evaluación integradas con enfoque en desempeño',
          'Modelos y simuladores para acelerar el aprendizaje',
        ],
        icon: <Award className="w-6 h-6 text-[#FFD700]" />,
      },
      {
        id: 'explora',
        title: 'Explora el catálogo por especialidad',
        subtitle: 'Geología, Petrofísica, Perforación, Seguridad y más',
        bullets: [
          'Filtra por área, nivel y duración',
          'Revisa reseñas y trayectoria de instructores',
          'Sigue tu progreso y certificaciones',
        ],
        icon: <Search className="w-6 h-6 text-white" />,
      },
      {
        id: 'comienza',
        title: 'Comienza en minutos',
        subtitle: 'Inscríbete, paga seguro y completa tu encuesta post-pago',
        bullets: [
          'Pago con flujo guiado y confirmación inmediata',
          'Encuesta posterior al pago para medir satisfacción',
          'Gestión de DC-3/DC-4 y evidencia de cumplimiento',
        ],
        icon: <Users className="w-6 h-6 text-white" />,
      },
    ],
    []
  );

  const [step, setStep] = useState(0);
  const isLast = step === slides.length - 1;

  const next = () => setStep((s) => Math.min(s + 1, slides.length - 1));
  const prev = () => setStep((s) => Math.max(s - 1, 0));

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[120] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="relative w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl"
          >
            {/* Header brand */}
            <div className="bg-gradient-to-r from-[#E05A2A] to-[#FF7A3C] px-8 py-6 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <img src="/icon.png" alt="Logo" className="h-10 w-10 rounded-lg object-contain bg-white/10" />
                <div>
                  <h2 className="text-white text-2xl font-extrabold leading-tight">Bienvenido a Enforcer Academy</h2>
                  <p className="text-white/90 text-sm">Capacitación petrolera con respaldo STPS y CONOCER</p>
                </div>
              </div>
              <div className="hidden sm:flex items-center gap-2 text-white/90 text-xs">
                <span>Paso {step + 1} de {slides.length}</span>
              </div>
            </div>

            {/* Body */}
            <div className="bg-white dark:bg-[#0E0E0E] px-8 py-7">
              <div className="grid md:grid-cols-2 gap-8 items-center">
                {/* Slide visual */}
                <motion.div
                  key={slides[step].id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.35 }}
                  className="order-2 md:order-1"
                >
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 text-xs font-semibold mb-4">
                    {slides[step].icon}
                    <span>{slides[step].subtitle}</span>
                  </div>
                  <h3 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white mb-3">
                    {slides[step].title}
                  </h3>
                  <ul className="space-y-3 text-sm">
                    {slides[step].bullets.map((b) => (
                      <li key={b} className="flex items-start gap-3">
                        <CheckCircle className="w-5 h-5 text-[#FFD700] flex-shrink-0 mt-0.5" />
                        <span className="text-gray-700 dark:text-gray-300">{b}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>

                {/* Accent card */}
                <div className="order-1 md:order-2 rounded-2xl border border-orange-200 dark:border-orange-900/40 p-5 bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-900/10 dark:to-amber-900/10">
                  <div className="flex items-center gap-2 text-orange-700 dark:text-orange-300 mb-2">
                    <Shield className="w-5 h-5" />
                    <h4 className="font-semibold">Cumplimiento y seguridad</h4>
                  </div>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Gestiona DC-3/DC-4 y evidencia de cumplimiento. Tus datos están protegidos con políticas y controles de acceso basados en roles.
                  </p>
                  <div className="mt-4 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                    <img src="/horizontalicon.png" alt="Enforcer Academy" className="h-6 object-contain" />
                    <span>Infraestructura moderna, soporte y comunidad integrada.</span>
                  </div>
                </div>
              </div>

              {/* Controls */}
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
                {/* Dots */}
                <div className="flex items-center gap-2">
                  {slides.map((s, i) => (
                    <button
                      key={s.id}
                      aria-label={`Ir al paso ${i + 1}`}
                      onClick={() => setStep(i)}
                      className={`h-2.5 rounded-full transition-all ${
                        i === step ? 'w-8 bg-[#E05A2A]' : 'w-2.5 bg-gray-300 dark:bg-gray-700'
                      }`}
                    />)
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={onClose}
                    className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 text-sm"
                  >
                    Saltar
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={prev}
                      disabled={step === 0}
                      className="px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 text-sm disabled:opacity-40"
                    >
                      Anterior
                    </button>
                    {!isLast ? (
                      <button
                        onClick={next}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E05A2A] text-white font-semibold hover:bg-[#cf4d21] text-sm shadow-md shadow-[#E05A2A]/30"
                      >
                        Siguiente <ArrowRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        onClick={onClose}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E05A2A] text-white font-semibold hover:bg-[#cf4d21] text-sm shadow-md shadow-[#E05A2A]/30"
                      >
                        Comenzar <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default OnboardingOverlay;
