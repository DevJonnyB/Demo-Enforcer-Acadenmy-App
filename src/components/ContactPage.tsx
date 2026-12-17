// src/components/ContactPage.tsx
import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  Loader2,
  MessageSquare,
  Copy,
  Check,
} from "lucide-react";
import toast from "react-hot-toast";

interface FormData {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

const InputField = ({
  label,
  name,
  type,
  value,
  onChange,
  required,
  placeholder,
}: {
  label: string;
  name: keyof FormData;
  type: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  required?: boolean;
  placeholder: string;
}) => (
  <div>
    <label className="block text-sm font-semibold text-gray-900 dark:text-gray-200 mb-2">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <input
      type={type}
      name={name}
      value={value}
      required={required}
      onChange={onChange as (e: React.ChangeEvent<HTMLInputElement>) => void}
      className="w-full px-4 py-3 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors placeholder:text-gray-500 dark:placeholder:text-gray-600"
      placeholder={placeholder}
    />
  </div>
);

const ContactPage: React.FC = () => {
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const loadingToast = toast.loading("Enviando mensaje...");
    try {
      await new Promise((r) => setTimeout(r, 1500)); // Simulación
      toast.success("✅ Mensaje enviado correctamente. Te contactaremos pronto.", {
        id: loadingToast,
      });
      setFormData({ name: "", email: "", phone: "", subject: "", message: "" });
    } catch {
      toast.error("❌ Error al enviar el formulario.", { id: loadingToast });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyEmail = (email: string) => {
    navigator.clipboard.writeText(email);
    setCopiedEmail(email);
    toast.success(`Correo copiado: ${email}`);
    setTimeout(() => setCopiedEmail(null), 2000);
  };

  const contactEmails = [
    { title: "Dirección General", email: "direccion@enforcerg.com.mx" },
    { title: "Área Administrativa", email: "admin@enforcerg.com.mx" },
    { title: "Coordinación de Proyectos", email: "coordinacion_proyectos@enforcerg.com.mx" },
    { title: "Coordinación Operativa", email: "coordinacion_operativa@enforcerg.com.mx" },
    { title: "Vinculación Académica", email: "vinculacion_academica@enforcerg.com.mx" },
  ];

  const contactInfo = [
    {
      icon: MapPin,
      title: "Dirección oficial",
      detail: "Carr. Costera del Golfo, Villahermosa, Tabasco.",
      color: "text-orange-500",
    },
    {
      icon: Phone,
      title: "Teléfono de atención",
      detail: "+52 999 512 8062",
      color: "text-amber-500",
    },
    {
      icon: Clock,
      title: "Horario de atención",
      detail: "Lunes a Viernes, 9:00 AM – 6:00 PM",
      color: "text-blue-500",
    },
    {
      icon: Mail,
      title: "Correo principal",
      detail: "admin@enforcerg.com.mx",
      color: "text-green-500",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-500">
      {/* HERO */}
      <section className="relative bg-gradient-to-br from-black via-gray-900 to-gray-800 text-white py-20 md:py-28 shadow-2xl overflow-hidden">
        <div className="absolute inset-0 bg-black/70" />
        <div className="relative z-10 flex flex-col items-center text-center px-6">
          <motion.img
            src="/horizontalicon.png"
            alt="Enforcer Academy"
            className="w-64 md:w-80 mb-8 drop-shadow-lg hover:brightness-125 transition-all duration-500"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          />
          <motion.h1
            className="text-5xl md:text-6xl font-extrabold mb-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            Contáctanos
          </motion.h1>
          <motion.p
            className="text-lg md:text-xl text-amber-400 font-light max-w-2xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            Conecta con nuestro equipo y recibe asesoría personalizada.
          </motion.p>
        </div>
      </section>

      {/* INFO */}
      <section className="py-12 bg-white dark:bg-gray-800">
        <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 px-6">
          {contactInfo.map((item, i) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={i}
                whileHover={{ y: -4 }}
                className="p-6 rounded-xl bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-center shadow-sm"
              >
                <div className="w-14 h-14 mx-auto mb-4 rounded-full flex items-center justify-center bg-gray-200 dark:bg-gray-800">
                  <Icon className={`${item.color} w-7 h-7`} />
                </div>
                <h3 className="text-sm font-bold uppercase mb-1 text-gray-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="text-sm text-gray-700 dark:text-gray-300">{item.detail}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* FORM */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Form principal */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl p-8 md:p-10 shadow-xl border border-gray-200 dark:border-gray-700"
          >
            <h2 className="text-3xl font-bold mb-8 text-gray-900 dark:text-white flex items-center gap-3">
              <MessageSquare className="w-8 h-8 text-orange-500" />
              Envíanos un mensaje
            </h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputField label="Nombre completo" name="name" type="text" value={formData.name} onChange={handleInputChange} required placeholder="Ej: Juan Pérez" />
                <InputField label="Correo electrónico" name="email" type="email" value={formData.email} onChange={handleInputChange} required placeholder="tu@ejemplo.com" />
                <InputField label="Teléfono" name="phone" type="tel" value={formData.phone} onChange={handleInputChange} placeholder="Ej: +52 999 123 4567" />
                <InputField label="Asunto" name="subject" type="text" value={formData.subject} onChange={handleInputChange} required placeholder="Ej: Consulta sobre RIGPASS" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-900 dark:text-gray-200 mb-2">
                  Mensaje <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="message"
                  rows={6}
                  required
                  value={formData.message}
                  onChange={handleInputChange as (e: React.ChangeEvent<HTMLTextAreaElement>) => void}
                  className="w-full px-4 py-3 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-orange-500 focus:border-orange-500 resize-none"
                  placeholder="Cuéntanos tu consulta..."
                />
              </div>
              <motion.button
                type="submit"
                disabled={isSubmitting}
                whileHover={{ scale: isSubmitting ? 1 : 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="w-full py-4 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold rounded-xl shadow-lg hover:shadow-xl flex items-center justify-center gap-3 text-lg transition-all"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Enviar mensaje
                  </>
                )}
              </motion.button>
            </form>
          </motion.div>

          {/* Contactos */}
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
              Contactos Directos
            </h2>
            {contactEmails.map((contact, i) => (
              <motion.div
                key={i}
                whileHover={{ scale: 1.02 }}
                className="p-5 rounded-xl bg-white dark:bg-gray-800 border-l-4 border-orange-500 shadow-md"
              >
                <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-1">
                  {contact.title}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  Asuntos relacionados con esta área.
                </p>

                <div
                  onClick={() => handleCopyEmail(contact.email)}
                  className="flex items-center gap-2 cursor-pointer group select-none mb-3"
                >
                  <Mail className="w-4 h-4 text-orange-500" />
                  <span
                    className={`text-sm font-medium break-all transition-colors ${
                      copiedEmail === contact.email
                        ? "text-amber-400"
                        : "text-orange-500 group-hover:text-amber-500"
                    }`}
                  >
                    {contact.email}
                  </span>
                  {copiedEmail === contact.email ? (
                    <Check className="w-4 h-4 text-amber-400" />
                  ) : (
                    <Copy className="w-4 h-4 text-orange-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                  )}
                </div>

                <form className="space-y-2">
                  <input
                    type="text"
                    placeholder="Nombre"
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg text-sm"
                  />
                  <textarea
                    rows={2}
                    placeholder="Mensaje corto..."
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg text-sm"
                  />
                  <button
                    type="button"
                    className="w-full py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-sm font-bold transition-all"
                  >
                    Enviar a {contact.title.split(" ")[0]}
                  </button>
                </form>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactPage;
