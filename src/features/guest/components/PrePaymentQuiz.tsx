// ====================================================================
// ENFORCER ACADEMY - PrePaymentQuiz.tsx
// Cuestionario diagnóstico antes del pago para evaluar nivel de conocimiento
// ====================================================================

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, CheckCircle, XCircle, ArrowRight, ArrowLeft, Award, AlertCircle } from 'lucide-react';

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

interface PrePaymentQuizProps {
  courseTitle: string;
  questions: QuizQuestion[];
  onComplete: (score: number, passed: boolean) => void;
  onSkip?: () => void;
  passingScore?: number; // porcentaje mínimo para aprobar (default 60%)
}

export const PrePaymentQuiz: React.FC<PrePaymentQuizProps> = ({
  courseTitle,
  questions,
  onComplete,
  onSkip,
  passingScore = 60
}) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>(new Array(questions.length).fill(-1));
  const [showResults, setShowResults] = useState(false);
  const [answers, setAnswers] = useState<{questionId: number, selected: number, correct: number}[]>([]);

  const handleSelectAnswer = (answerIndex: number) => {
    const newAnswers = [...selectedAnswers];
    newAnswers[currentQuestion] = answerIndex;
    setSelectedAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      // Calcular resultados
      const results = questions.map((q, idx) => ({
        questionId: q.id,
        selected: selectedAnswers[idx],
        correct: q.correctAnswer
      }));
      setAnswers(results);
      setShowResults(true);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleFinish = () => {
    const correctAnswers = answers.filter(a => a.selected === a.correct).length;
    const score = Math.round((correctAnswers / questions.length) * 100);
    const passed = score >= passingScore;
    onComplete(score, passed);
  };

  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const correctAnswers = answers.filter(a => a.selected === a.correct).length;
  const finalScore = Math.round((correctAnswers / questions.length) * 100);

  if (showResults) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[100] p-4"
      >
        <motion.div
          initial={{ y: 50 }}
          animate={{ y: 0 }}
          className="bg-white dark:bg-dark-800 rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
        >
          <div className="text-center mb-6">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.2 }}
              className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-4 ${
                finalScore >= passingScore 
                  ? 'bg-green-100 dark:bg-green-900/30' 
                  : 'bg-orange-100 dark:bg-orange-900/30'
              }`}
            >
              {finalScore >= passingScore ? (
                <Award className="w-12 h-12 text-green-600 dark:text-green-400" />
              ) : (
                <AlertCircle className="w-12 h-12 text-orange-600 dark:text-orange-400" />
              )}
            </motion.div>

            <h2 className="text-3xl font-extrabold text-dark-900 dark:text-white mb-2">
              {finalScore >= passingScore ? '¡Excelente!' : 'Resultados del Diagnóstico'}
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Has completado el cuestionario de evaluación
            </p>
          </div>

          <div className="bg-gray-50 dark:bg-dark-900 rounded-xl p-6 mb-6">
            <div className="flex justify-between items-center mb-4">
              <span className="text-gray-600 dark:text-gray-400">Puntuación obtenida:</span>
              <span className="text-4xl font-extrabold text-[#E05A2A]">{finalScore}%</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600 dark:text-gray-400">Respuestas correctas:</span>
              <span className="font-bold text-dark-900 dark:text-white">
                {correctAnswers} de {questions.length}
              </span>
            </div>
          </div>

          <div className="space-y-4 mb-6">
            <h3 className="font-bold text-lg text-dark-900 dark:text-white">
              Resumen de Respuestas
            </h3>
            {questions.map((q, idx) => {
              const isCorrect = selectedAnswers[idx] === q.correctAnswer;
              return (
                <motion.div
                  key={q.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className={`p-4 rounded-lg border-2 ${
                    isCorrect
                      ? 'border-green-400 bg-green-50 dark:bg-green-900/30 dark:border-green-600'
                      : 'border-red-400 bg-red-50 dark:bg-red-900/30 dark:border-red-600'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {isCorrect ? (
                      <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
                    )}
                    <div className="flex-1">
                      <p className="font-semibold text-dark-900 dark:text-white mb-2">{q.question}</p>
                      <div className="text-sm space-y-1">
                        <p className={isCorrect ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}>
                          Tu respuesta: {q.options[selectedAnswers[idx]]}
                        </p>
                        {!isCorrect && (
                          <p className="text-green-700 dark:text-green-300">
                            Correcta: {q.options[q.correctAnswer]}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    {isCorrect ? (
                      <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1">
                      <p className="font-semibold text-sm text-dark-900 dark:text-white mb-2">
                        {q.question}
                      </p>
                      {!isCorrect && (
                        <div className="text-xs space-y-1">
                          <p className="text-red-600 dark:text-red-400">
                            Tu respuesta: {q.options[selectedAnswers[idx]]}
                          </p>
                          <p className="text-green-600 dark:text-green-400">
                            Correcta: {q.options[q.correctAnswer]}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="space-y-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleFinish}
              className="w-full px-6 py-4 bg-[#E05A2A] text-white rounded-xl font-bold text-lg hover:bg-[#E05A2A]/90 transition shadow-lg"
            >
              {finalScore >= passingScore 
                ? 'Continuar con la Inscripción' 
                : 'Ver Curso (Recomendado para ti)'}
            </motion.button>
            
            {finalScore < passingScore && (
              <p className="text-center text-sm text-gray-600 dark:text-gray-400">
                Tu nivel actual indica que este curso es ideal para ti
              </p>
            )}
          </div>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[100] p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white dark:bg-dark-800 rounded-2xl p-6 md:p-8 max-w-3xl w-full shadow-2xl"
      >
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Brain className="w-8 h-8 text-[#E05A2A]" />
              <div>
                <h2 className="text-xl md:text-2xl font-extrabold text-dark-900 dark:text-white">
                  Evaluación Diagnóstica
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400">{courseTitle}</p>
              </div>
            </div>
            {onSkip && (
              <button
                onClick={onSkip}
                className="text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition"
              >
                Omitir
              </button>
            )}
          </div>

          {/* Progress Bar */}
          <div className="relative w-full h-2 bg-gray-200 dark:bg-dark-700 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="absolute top-0 left-0 h-full bg-gradient-to-r from-[#E05A2A] to-orange-500"
            />
          </div>
          <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 mt-2">
            <span>Pregunta {currentQuestion + 1} de {questions.length}</span>
            <span>{Math.round(progress)}% completado</span>
          </div>
        </div>

        {/* Question */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="mb-6"
          >
            <h3 className="text-lg md:text-xl font-bold text-dark-900 dark:text-white mb-6">
              {questions[currentQuestion].question}
            </h3>

            <div className="space-y-3">
              {questions[currentQuestion].options.map((option, idx) => (
                <motion.button
                  key={idx}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleSelectAnswer(idx)}
                  className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                    selectedAnswers[currentQuestion] === idx
                      ? 'border-[#E05A2A] bg-orange-50 dark:bg-[#E05A2A]/20 text-dark-900 dark:text-white'
                      : 'border-gray-200 dark:border-dark-700 bg-white dark:bg-dark-900 text-dark-900 dark:text-white hover:border-[#E05A2A]/50 dark:hover:border-[#E05A2A]/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                        selectedAnswers[currentQuestion] === idx
                          ? 'border-[#E05A2A] bg-[#E05A2A]'
                          : 'border-gray-300 dark:border-dark-600 bg-transparent'
                      }`}
                    >
                      {selectedAnswers[currentQuestion] === idx && (
                        <div className="w-2 h-2 rounded-full bg-white" />
                      )}
                    </div>
                    <span className="font-medium">{option}</span>
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex gap-3">
          <button
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
            className={`px-6 py-3 rounded-xl font-semibold transition flex items-center gap-2 ${
              currentQuestion === 0
                ? 'bg-gray-200 dark:bg-dark-700 text-gray-400 cursor-not-allowed'
                : 'bg-gray-200 dark:bg-dark-700 text-dark-900 dark:text-white hover:bg-gray-300 dark:hover:bg-dark-600'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            Anterior
          </button>
          
          <button
            onClick={handleNext}
            disabled={selectedAnswers[currentQuestion] === -1}
            className={`flex-1 px-6 py-3 rounded-xl font-bold transition flex items-center justify-center gap-2 ${
              selectedAnswers[currentQuestion] === -1
                ? 'bg-gray-300 dark:bg-dark-700 text-gray-500 cursor-not-allowed'
                : 'bg-[#E05A2A] text-white hover:bg-[#E05A2A]/90 shadow-lg'
            }`}
          >
            {currentQuestion === questions.length - 1 ? 'Ver Resultados' : 'Siguiente'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default PrePaymentQuiz;
