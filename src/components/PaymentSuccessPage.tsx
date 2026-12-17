import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CheckCircleIcon,
  DocumentArrowDownIcon,
  AcademicCapIcon,
} from "@heroicons/react/24/outline";
import { dbHelpers } from "../lib/mongo";
import { useAuth } from "../contexts/AuthContext";
import toast from "react-hot-toast";

type PaymentRecord = {
  folio: string;
  amount_cents: number;
  currency: string;
  fecha: string;
  full_name: string;
  email: string;
  course_id: number | string;
  created_at?: string;
  courses?: {
    titulo: string;
    imagen_url?: string;
  } | null;
};

const PaymentSuccessPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { getDashboardPath } = useAuth();
  const folio = searchParams.get("folio");

  const [payment, setPayment] = useState<PaymentRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!folio) {
      navigate("/catalogo");
      return;
    }

    const loadPaymentData = async () => {
      try {
        const paymentData = await dbHelpers.getPayment(folio);
        setPayment(paymentData as PaymentRecord);
      } catch (error) {
        console.error("Error loading payment:", error);
        toast.error("No se pudo cargar la información del pago");
  navigate("/catalogo");
      } finally {
        setLoading(false);
      }
    };

    void loadPaymentData();
  }, [folio, navigate]);

  const handleDownloadReceipt = () => {
    if (!payment) return;
    toast.success("Descargando recibo... (función en desarrollo)");

    const receiptData = {
      folio: payment.folio,
      course: payment.courses?.titulo ?? "Curso Enforcer Academy",
      amount: payment.amount_cents / 100,
      currency: payment.currency ?? "MXN",
  date: new Date(payment.created_at ?? payment.fecha).toLocaleDateString("es-MX"),
      student: payment.full_name,
      email: payment.email,
    };

    console.log("Receipt data:", receiptData);
    // TODO: generar PDF con jsPDF o pdf-lib y descargarlo
  };

  const handleGoToCourse = () => {
    if (!payment) return;
  navigate(`/courses/${payment.course_id}`);
  };

  const handleGoToSurvey = () => {
    if (!payment) return;
    const params = new URLSearchParams({ folio: payment.folio, courseId: String(payment.course_id) });
    navigate(`/pago/encuesta?${params.toString()}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-light-100 dark:bg-dark-900">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-orange border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-dark-900 dark:text-white">
            Cargando información del pago...
          </p>
        </div>
      </div>
    );
  }

  if (!payment) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-light-100 dark:bg-dark-900">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-500 mb-4">
            Pago no encontrado
          </h1>
          <button
            onClick={() => navigate("/catalogo")}
            className="text-primary-orange hover:underline"
          >
            Volver al catálogo
          </button>
        </div>
      </div>
    );
  }

  const montoFmt = (payment.amount_cents / 100).toLocaleString("es-MX", {
    minimumFractionDigits: 2,
  });

  return (
    <div className="min-h-screen bg-light-100 dark:bg-dark-900 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto">
          {/* Success Animation */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", duration: 0.6 }}
            className="text-center mb-8"
          >
            <div className="w-24 h-24 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircleIcon className="w-12 h-12 text-green-500" />
            </div>
            <h1 className="text-3xl font-bold text-dark-900 dark:text-white mb-2">
              ¡Pago Exitoso!
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Tu inscripción ha sido procesada correctamente
            </p>
          </motion.div>

          {/* Payment Details Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white dark:bg-dark-800 rounded-xl shadow-lg p-8 mb-6"
          >
            <div className="text-center mb-6">
              <div className="inline-flex items-center space-x-2 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 px-4 py-2 rounded-full">
                <CheckCircleIcon className="w-5 h-5" />
                <span className="font-semibold">PAGADO</span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary-orange mb-1">
                  {payment.folio}
                </div>
                <div className="text-sm text-gray-500">Folio de Confirmación</div>
              </div>

              <div className="border-t border-light-300 dark:border-dark-700 pt-4">
                <h3 className="font-semibold text-dark-900 dark:text-white mb-3">
                  Detalles del Curso
                </h3>
                <div className="flex items-start space-x-4">
                  <img
                    src={
                      payment.courses?.imagen_url ||
                      "https://images.pexels.com/photos/3862132/pexels-photo-3862132.jpeg"
                    }
                    alt={payment.courses?.titulo || "Curso Enforcer Academy"}
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                  <div className="flex-1">
                    <h4 className="font-medium text-dark-900 dark:text-white">
                      {payment.courses?.titulo || "Curso adquirido"}
                    </h4>
                    <div className="text-sm text-gray-500 mt-1">
                      Inscrito el{" "}
                      {new Date(payment.fecha).toLocaleDateString("es-MX", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-light-300 dark:border-dark-700 pt-4">
                <h3 className="font-semibold text-dark-900 dark:text-white mb-3">
                  Información de Pago
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">
                      Estudiante:
                    </span>
                    <span className="text-dark-900 dark:text-white">
                      {payment.full_name}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">
                      Email:
                    </span>
                    <span className="text-dark-900 dark:text-white">
                      {payment.email}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">
                      Monto:
                    </span>
                    <span className="text-dark-900 dark:text-white">
                      ${montoFmt} {payment.currency ?? "MXN"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">
                      Método:
                    </span>
                    <span className="text-dark-900 dark:text-white">
                      Tarjeta de Crédito
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">
                      Fecha:
                    </span>
                    <span className="text-dark-900 dark:text-white">
                      {new Date(payment.fecha).toLocaleDateString("es-MX")}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleGoToCourse}
              className="flex items-center justify-center space-x-2 py-4 bg-gradient-to-r from-primary-orange to-primary-amber text-white rounded-lg font-semibold hover:shadow-lg transition-all"
            >
              <AcademicCapIcon className="w-5 h-5" />
              <span>Ir a Mi Curso</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleDownloadReceipt}
              className="flex items-center justify-center space-x-2 py-4 bg-white dark:bg-dark-800 border border-light-300 dark:border-dark-700 text-dark-900 dark:text-white rounded-lg font-semibold hover:shadow-lg transition-all"
            >
              <DocumentArrowDownIcon className="w-5 h-5" />
              <span>Descargar Recibo</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleGoToSurvey}
              className="flex items-center justify-center space-x-2 py-4 bg-white dark:bg-dark-800 border border-light-300 dark:border-dark-700 text-dark-900 dark:text-white rounded-lg font-semibold hover:shadow-lg transition-all"
            >
              <span>Responder encuesta (2 min)</span>
            </motion.button>
          </motion.div>

          {/* Additional Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="mt-8 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6"
          >
            <h3 className="font-semibold text-blue-800 dark:text-blue-200 mb-3">
              ¿Qué sigue?
            </h3>
            <ul className="space-y-2 text-sm text-blue-700 dark:text-blue-300">
              <li className="flex items-start space-x-2">
                <CheckCircleIcon className="w-4 h-4 mt-0.5 text-blue-600" />
                <span>
                  Recibirás un email de confirmación con tu folio y recibo
                </span>
              </li>
              <li className="flex items-start space-x-2">
                <CheckCircleIcon className="w-4 h-4 mt-0.5 text-blue-600" />
                <span>Ya puedes acceder al contenido completo del curso</span>
              </li>
              <li className="flex items-start space-x-2">
                <CheckCircleIcon className="w-4 h-4 mt-0.5 text-blue-600" />
                <span>Tu certificado estará disponible al completar el 100%</span>
              </li>
            </ul>
          </motion.div>

          {/* Navigation */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="mt-8 text-center"
          >
            <button
              onClick={() => navigate(getDashboardPath())}
              className="text-primary-orange hover:text-primary-orange/80 font-medium transition-colors"
            >
              Ver todos mis cursos →
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccessPage;
