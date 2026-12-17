import React, { useMemo, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { mongo } from "../../../lib/mongo";

const QUESTIONS = [
  "¿Qué tan claro te resultó el proceso de compra?",
  "¿Qué tan satisfecho estás con la información del curso?",
  "¿Qué tan fácil fue navegar en la plataforma?",
  "¿Qué tan probable es que recomiendes Enforcer Academy?",
  "¿El precio del curso te pareció justo?",
  "¿Qué tan útil esperas que sea el curso para tu trabajo?",
  "¿La información de certificaciones (DC-3/DC-4) fue clara?",
  "¿Qué tan satisfecho estás con los métodos de pago disponibles?",
  "¿El soporte/instructor te inspiró confianza?",
  "¿La política de privacidad y términos te parecieron adecuados?",
];

const SCALE = [1,2,3,4,5];

const PostPaymentSurvey: React.FC = () => {
  const [sp] = useSearchParams();
  const navigate = useNavigate();
  const folio = sp.get("folio") || "";
  const courseId = sp.get("courseId") || "";

  const [answers, setAnswers] = useState<number[]>(Array(QUESTIONS.length).fill(0));
  const [comments, setComments] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isValid = useMemo(() => answers.every((a) => a >= 1 && a <= 5), [answers]);

  const handleSelect = (qIdx: number, val: number) => {
    const next = [...answers];
    next[qIdx] = val;
    setAnswers(next);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const user = (await mongo.auth.getUser()).data.user;
      if (!user) {
        navigate(`/auth/login?redirect=/pago/encuesta?folio=${folio}&courseId=${courseId}`);
        return;
      }

      const { error } = await mongo.from("payment_surveys").insert({
        user_id: user.id,
        folio,
        course_id: courseId ? Number(courseId) : null,
        answers: answers,
        comments,
      });
      if (error) throw error;
      navigate(`/courses/${courseId || ''}`);
    } catch (e: any) {
      console.error("survey submit error", e);
      setError(e?.message || "No se pudo enviar la encuesta");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-light-100 dark:bg-dark-900 py-8">
      <div className="container mx-auto px-4 max-w-3xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-dark-800 rounded-xl shadow-lg p-8">
          <h1 className="text-2xl font-bold text-dark-900 dark:text-white mb-2">Encuesta de satisfacción</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">Ayúdanos a mejorar tu experiencia. Sólo te tomará 2 minutos.</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            {QUESTIONS.map((q, idx) => (
              <div key={idx} className="p-4 border border-light-300 dark:border-dark-700 rounded-lg">
                <p className="font-medium text-dark-900 dark:text-white mb-3">{idx + 1}. {q}</p>
                <div className="flex items-center gap-3">
                  {SCALE.map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => handleSelect(idx, n)}
                      className={`w-10 h-10 rounded-full border flex items-center justify-center text-sm font-semibold transition-all ${
                        answers[idx]===n 
                          ? 'bg-[#E05A2A] text-white border-[#E05A2A]' 
                          : 'bg-white dark:bg-dark-800 text-dark-900 dark:text-white border-gray-300 dark:border-dark-600 hover:bg-orange-50 dark:hover:bg-[#E05A2A]/20'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <div>
              <label className="block text-sm font-medium text-dark-900 dark:text-white mb-2">Comentarios adicionales (opcional)</label>
              <textarea
                value={comments}
                onChange={(e)=> setComments(e.target.value)}
                rows={4}
                className="w-full px-4 py-3 bg-white dark:bg-dark-900 border border-gray-300 dark:border-dark-600 rounded-lg text-dark-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:ring-2 focus:ring-[#E05A2A] focus:border-transparent"
                placeholder="Cuéntanos qué te gustó o qué mejorarías"
              />
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <motion.button
              type="submit"
              disabled={!isValid || submitting}
              whileHover={{ scale: submitting ? 1 : 1.02 }}
              whileTap={{ scale: submitting ? 1 : 0.98 }}
              className="w-full py-3 bg-gradient-to-r from-primary-orange to-primary-amber text-white font-semibold rounded-lg disabled:opacity-50"
            >
              {submitting ? 'Enviando…' : 'Enviar encuesta'}
            </motion.button>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default PostPaymentSurvey;
