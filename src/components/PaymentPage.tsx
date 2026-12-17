import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CreditCardIcon,
  ShieldCheckIcon,
  CheckIcon,
  ArrowLeftIcon,
} from "@heroicons/react/24/outline";
import { coursesData } from "../data/coursesData";
import { instructors as instructorsData } from "../data/instructors";
import { useAuth } from "../contexts/AuthContext";
import { dbHelpers } from "../lib/mongo";
import toast from "react-hot-toast";

const PaymentPage: React.FC = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Helpers de valores por defecto para evitar undefined
  const defaultFullName =
    (user as any)?.user_metadata?.full_name ||
    (user as any)?.user_metadata?.fullName ||
    "";
  const defaultEmail = (user as any)?.email || "";

  const [formData, setFormData] = useState({
    fullName: defaultFullName,
    email: defaultEmail,
    phone: "+52 ",
    country: "México",
    state: "",
    rfc: "",
    acceptTerms: false,
  });

  const [paymentMethod, setPaymentMethod] = useState<"card">("card");
  const [processing, setProcessing] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const course = coursesData.find((c: any) => c.id === Number(courseId));
  const instructor = course
    ? (instructorsData as any[]).find((i: any) => i.id === course.instructorId)
    : null;

  useEffect(() => {
    if (!user) {
      navigate(`/auth/login?redirect=/pago/${courseId}`);
      return;
    }
    if (!course) {
      navigate("/catalogo");
      return;
    }
  }, [user, course, navigate, courseId]);

  if (!course || !instructor) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-500 mb-4">
            Curso no encontrado
          </h1>
        </div>
      </div>
    );
  }

  // Precio puede venir como string "$1,800" o number
  const getCoursePriceValue = () => {
    if (typeof course.price === "number") return course.price;
    if (typeof course.price === "string") {
      const val = parseFloat(course.price.replace(/[^\d.]/g, ""));
      return Number.isFinite(val) ? val : 0;
    }
    return 0;
  };

  const coursePrice = getCoursePriceValue(); // MXN
  const taxes = Math.round(coursePrice * 0.16 * 100) / 100; // IVA 16%
  const total = Math.round((coursePrice + taxes) * 100) / 100;

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = "El nombre completo es obligatorio";
    }
    if (!formData.email.trim()) {
      newErrors.email = "El email es obligatorio";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Email inválido";
    }

    // Acepta "+52 999 123 4567" o variantes con o sin espacios
    if (!formData.phone.trim() || formData.phone === "+52 ") {
      newErrors.phone = "El teléfono es obligatorio";
    } else if (!/^\+?52[\s-]?\d{3}[\s-]?\d{3}[\s-]?\d{4}$/.test(formData.phone)) {
      newErrors.phone = "Formato sugerido: +52 999 123 4567";
    }

    if (!formData.country.trim()) {
      newErrors.country = "El país es obligatorio";
    }

    if (
      formData.rfc &&
      !/^[A-Z&Ñ]{3,4}\d{6}[A-Z\d]{2,3}$/i.test(formData.rfc.toUpperCase())
    ) {
      newErrors.rfc = "RFC inválido (ejemplo: ABCD123456XYZ)";
    }

    if (!formData.acceptTerms) {
      newErrors.acceptTerms = "Debes aceptar los términos y condiciones";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;

    if (type === "checkbox") {
      setFormData((prev) => ({
        ...prev,
        [name]: (e.target as HTMLInputElement).checked,
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (processing) return;

    if (!validateForm()) return;

    setProcessing(true);

    try {
      // 1) Crear el registro de pago (usamos amount_cents porque ya lo definiste en BD)
      const amount_cents = Math.round(total * 100); // entero
      const payload = {
        user_id: (user as any).id,
        course_id: String(course.id),
        amount_cents,
        currency: "MXN",
        email: formData.email,
        phone: formData.phone,
        rfc: formData.rfc || undefined,
        full_name: formData.fullName,
        country: formData.country,
        state: formData.state || undefined,
      };

      const payment = await dbHelpers.createPayment(payload);

      // 2) Simular el procesamiento del PSP (Stripe, etc.)
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // 3) Simulación de éxito (90% éxito)
      const isSuccess = Math.random() > 0.1;

      if (isSuccess) {
        await dbHelpers.updatePaymentStatus(payment.folio, "succeeded");
  toast.success("Pago realizado con éxito");
  navigate(`/pago/exito?folio=${payment.folio}`);
      } else {
        await dbHelpers.updatePaymentStatus(payment.folio, "failed");
  toast.error("El pago fue rechazado");
  navigate(`/pago/fallido?folio=${payment.folio}`);
      }
    } catch (error: any) {
      console.error("Payment error:", error);
      // Mensajes típicos de PostgREST
      if (error?.code?.startsWith?.("PGRST")) {
        toast.error(error?.message ?? "Error en el servicio de pagos");
      } else {
        toast.error("Error al procesar el pago. Intenta nuevamente.");
      }
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-light-100 dark:bg-dark-900 py-8">
      <div className="container mx-auto px-4">
        {/* Back Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate(`/courses/${courseId}`)}
          className="flex items-center space-x-2 mb-6 px-4 py-2 bg-white dark:bg-dark-800 rounded-lg shadow-lg hover:shadow-xl transition-all"
        >
          <ArrowLeftIcon className="w-5 h-5 text-primary-orange" />
          <span className="text-dark-900 dark:text-white font-medium">
            Volver al curso
          </span>
        </motion.button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Payment Form */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-dark-800 rounded-xl shadow-lg p-8"
            >
              <h1 className="text-2xl font-bold text-dark-900 dark:text-white mb-6">
                Completar Inscripción
              </h1>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Personal Information */}
                <div>
                  <h3 className="text-lg font-semibold text-dark-900 dark:text-white mb-4">
                    Información Personal
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-dark-900 dark:text-white mb-2">
                        Nombre Completo *
                      </label>
                      <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 bg-light-100 dark:bg-dark-900 border rounded-lg focus:ring-2 focus:ring-primary-orange focus:border-transparent text-dark-900 dark:text-white ${
                          errors.fullName
                            ? "border-red-500"
                            : "border-light-300 dark:border-dark-700"
                        }`}
                        placeholder="Tu nombre completo"
                      />
                      {errors.fullName && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.fullName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-dark-900 dark:text-white mb-2">
                        Correo Electrónico *
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 bg-light-100 dark:bg-dark-900 border rounded-lg focus:ring-2 focus:ring-primary-orange focus:border-transparent text-dark-900 dark:text-white ${
                          errors.email
                            ? "border-red-500"
                            : "border-light-300 dark:border-dark-700"
                        }`}
                        placeholder="tu@email.com"
                      />
                      {errors.email && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-dark-900 dark:text-white mb-2">
                        Teléfono *
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 bg-light-100 dark:bg-dark-900 border rounded-lg focus:ring-2 focus:ring-primary-orange focus:border-transparent text-dark-900 dark:text-white ${
                          errors.phone
                            ? "border-red-500"
                            : "border-light-300 dark:border-dark-700"
                        }`}
                        placeholder="+52 999 123 4567"
                      />
                      {errors.phone && (
                        <p className="text-red-500 text-sm mt-1">
                          {errors.phone}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-dark-900 dark:text-white mb-2">
                        País *
                      </label>
                      <select
                        name="country"
                        value={formData.country}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 bg-light-100 dark:bg-dark-900 border border-light-300 dark:border-dark-700 rounded-lg focus:ring-2 focus:ring-primary-orange focus:border-transparent text-dark-900 dark:text-white"
                      >
                        <option value="México">México</option>
                        <option value="Colombia">Colombia</option>
                        <option value="Venezuela">Venezuela</option>
                        <option value="Perú">Perú</option>
                        <option value="Ecuador">Ecuador</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-dark-900 dark:text-white mb-2">
                        Estado/Región
                      </label>
                      <input
                        type="text"
                        name="state"
                        value={formData.state}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 bg-light-100 dark:bg-dark-900 border border-light-300 dark:border-dark-700 rounded-lg focus:ring-2 focus:ring-primary-orange focus:border-transparent text-dark-900 dark:text-white"
                        placeholder="Tabasco, CDMX, etc."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-dark-900 dark:text-white mb-2">
                        RFC (opcional - México)
                      </label>
                      <input
                        type="text"
                        name="rfc"
                        value={formData.rfc}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-3 bg-light-100 dark:bg-dark-900 border rounded-lg focus:ring-2 focus:ring-primary-orange focus:border-transparent text-dark-900 dark:text-white ${
                          errors.rfc
                            ? "border-red-500"
                            : "border-light-300 dark:border-dark-700"
                        }`}
                        placeholder="ABCD123456XYZ"
                      />
                      {errors.rfc && (
                        <p className="text-red-500 text-sm mt-1">{errors.rfc}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Payment Method */}
                <div>
                  <h3 className="text-lg font-semibold text-dark-900 dark:text-white mb-4">
                    Método de Pago
                  </h3>

                  <div className="space-y-3">
                    <div className="flex items-center space-x-3 p-4 border border-light-300 dark:border-dark-700 rounded-lg">
                      <input
                        type="radio"
                        id="card"
                        name="paymentMethod"
                        value="card"
                        checked={paymentMethod === "card"}
                        onChange={(e) =>
                          setPaymentMethod(e.target.value as "card")
                        }
                        className="text-primary-orange focus:ring-primary-orange"
                      />
                      <label
                        htmlFor="card"
                        className="flex items-center space-x-3 cursor-pointer flex-1"
                      >
                        <CreditCardIcon className="w-6 h-6 text-primary-orange" />
                        <div>
                          <div className="font-medium text-dark-900 dark:text-white">
                            Tarjeta de Crédito/Débito
                          </div>
                          <div className="text-sm text-gray-500">
                            Visa, Mastercard, American Express
                          </div>
                        </div>
                      </label>
                    </div>

                    {/* Placeholder para futuros métodos */}
                    <div className="flex items-center space-x-3 p-4 border border-light-300 dark:border-dark-700 rounded-lg opacity-50">
                      <input
                        type="radio"
                        id="spei"
                        name="paymentMethod"
                        value="spei"
                        disabled
                        className="text-primary-orange focus:ring-primary-orange"
                      />
                      <label
                        htmlFor="spei"
                        className="flex items-center space-x-3 cursor-not-allowed flex-1"
                      >
                        <div className="w-6 h-6 bg-green-500 rounded text-white text-xs flex items-center justify-center">
                          $
                        </div>
                        <div>
                          <div className="font-medium text-dark-900 dark:text-white">
                            SPEI (Próximamente)
                          </div>
                          <div className="text-sm text-gray-500">
                            Transferencia bancaria
                          </div>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* Stripe Payment Element Placeholder */}
                  {paymentMethod === "card" && (
                    <div className="mt-4 p-6 border border-light-300 dark:border-dark-700 rounded-lg bg-light-50 dark:bg-dark-900">
                      <div className="flex items-center space-x-2 mb-4">
                        <ShieldCheckIcon className="w-5 h-5 text-green-500" />
                        <span className="text-sm text-dark-900 dark:text-white">
                          Pago seguro procesado por Stripe
                        </span>
                      </div>

                      {/* Mock Stripe Element */}
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-dark-900 dark:text-white mb-2">
                            Número de Tarjeta
                          </label>
                          <input
                            type="text"
                            placeholder="4242 4242 4242 4242"
                            className="w-full px-4 py-3 bg-white dark:bg-dark-800 border border-light-300 dark:border-dark-700 rounded-lg"
                            disabled={processing}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-dark-900 dark:text-white mb-2">
                              MM/AA
                            </label>
                            <input
                              type="text"
                              placeholder="12/28"
                              className="w-full px-4 py-3 bg-white dark:bg-dark-800 border border-light-300 dark:border-dark-700 rounded-lg"
                              disabled={processing}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-dark-900 dark:text-white mb-2">
                              CVC
                            </label>
                            <input
                              type="text"
                              placeholder="123"
                              className="w-full px-4 py-3 bg-white dark:bg-dark-800 border border-light-300 dark:border-dark-700 rounded-lg"
                              disabled={processing}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Terms */}
                <div>
                  <label className="flex items-start space-x-3">
                    <input
                      type="checkbox"
                      name="acceptTerms"
                      checked={formData.acceptTerms}
                      onChange={handleInputChange}
                      className="mt-1 w-4 h-4 text-primary-orange bg-light-100 dark:bg-dark-900 border-light-300 dark:border-dark-700 rounded focus:ring-primary-orange"
                    />
                    <span className="text-sm text-dark-900 dark:text-white">
                      Acepto los{" "}
                      <button
                        type="button"
                        onClick={() => window.open("/legales", "_blank")}
                        className="text-primary-orange hover:underline"
                      >
                        términos y condiciones
                      </button>{" "}
                      y la política de privacidad *
                    </span>
                  </label>
                  {errors.acceptTerms && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.acceptTerms}
                    </p>
                  )}
                </div>

                {/* Submit Button */}
                <motion.button
                  type="submit"
                  disabled={processing || !formData.acceptTerms}
                  whileHover={{ scale: processing ? 1 : 1.02 }}
                  whileTap={{ scale: processing ? 1 : 0.98 }}
                  className="w-full py-4 bg-gradient-to-r from-primary-orange to-primary-amber text-white font-semibold rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed text-lg"
                >
                  {processing ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Procesando Pago...</span>
                    </div>
                  ) : (
                    `Pagar Ahora - $${total.toLocaleString("es-MX", {
                      minimumFractionDigits: 2,
                    })} MXN`
                  )}
                </motion.button>
              </form>
            </motion.div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white dark:bg-dark-800 rounded-xl shadow-lg p-6 sticky top-8"
            >
              <h3 className="text-lg font-semibold text-dark-900 dark:text-white mb-4">
                Resumen del Pedido
              </h3>

              <div className="space-y-4">
                <div className="flex items-start space-x-4">
                  <img
                    src={course.image}
                    alt={course.title}
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                  <div className="flex-1">
                    <h4 className="font-medium text-dark-900 dark:text-white line-clamp-2">
                      {course.title}
                    </h4>
                    <p className="text-sm text-gray-500">
                      por {instructor?.name || "Instructor"}
                    </p>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="text-xs bg-primary-orange/10 text-primary-orange px-2 py-1 rounded">
                        {course.level || "General"}
                      </span>
                      <span className="text-xs text-gray-500">
                        {course.duration || "60 h"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-light-300 dark:border-dark-700 pt-4 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-dark-900 dark:text-white">
                      Subtotal:
                    </span>
                    <span className="text-dark-900 dark:text-white">
                      $
                      {coursePrice.toLocaleString("es-MX", {
                        minimumFractionDigits: 2,
                      })}{" "}
                      MXN
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">IVA (16%):</span>
                    <span className="text-gray-500">
                      {taxes.toLocaleString("es-MX", {
                        style: "currency",
                        currency: "MXN",
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between text-lg font-bold border-t border-light-300 dark:border-dark-700 pt-2">
                    <span className="text-dark-900 dark:text-white">Total:</span>
                    <span className="text-primary-orange">
                      $
                      {total.toLocaleString("es-MX", {
                        minimumFractionDigits: 2,
                      })}{" "}
                      MXN
                    </span>
                  </div>
                </div>

                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                  <div className="flex items-start space-x-2">
                    <CheckIcon className="w-5 h-5 text-green-600 mt-0.5" />
                    <div className="text-sm">
                      <div className="font-medium text-green-800 dark:text-green-200 mb-1">
                        Incluye:
                      </div>
                      <ul className="text-green-700 dark:text-green-300 space-y-1">
                        <li>• Acceso de por vida al curso</li>
                        <li>• Certificado al completar</li>
                        <li>• Soporte del instructor</li>
                        <li>• Acceso a la comunidad</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                  <div className="flex items-start space-x-2">
                    <ShieldCheckIcon className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div className="text-sm text-blue-700 dark:text-blue-300">
                      <div className="font-medium mb-1">Pago 100% Seguro</div>
                      <div>Procesado por Stripe con encriptación SSL</div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;
