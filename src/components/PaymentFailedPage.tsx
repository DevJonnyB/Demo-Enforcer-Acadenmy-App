import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { XCircleIcon } from "@heroicons/react/24/outline";

const PaymentFailedPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-zinc-950 to-zinc-900 text-white px-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-md"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 120, damping: 10 }}
          className="flex items-center justify-center mb-6"
        >
          <XCircleIcon className="h-20 w-20 text-red-500 drop-shadow-lg" />
        </motion.div>

        <h1 className="text-3xl font-bold mb-3 text-red-400">
          ¡Pago fallido!
        </h1>
        <p className="text-zinc-300 mb-6 leading-relaxed">
          Ocurrió un problema al procesar tu pago. Es posible que tu método de
          pago haya sido rechazado o que la transacción no se haya completado
          correctamente.
        </p>

        <div className="flex flex-col gap-3 mt-6">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate("/pago")}
            className="w-full rounded-xl bg-red-600 hover:bg-red-700 px-4 py-3 text-sm font-semibold transition-colors"
          >
            Reintentar pago
          </motion.button>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="mt-2"
          >
            <button
              type="button"
              onClick={() => navigate("/catalogo")}
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-zinc-300 ring-1 ring-inset ring-zinc-700 hover:bg-zinc-800 hover:text-white transition-all"
            >
              ← Volver al catálogo
            </button>
          </motion.div>
        </div>
      </motion.div>

      {/* Footer minimalista */}
      <div className="mt-16 text-xs text-zinc-500">
        Enforcer Academy © {new Date().getFullYear()} — Todos los derechos reservados
      </div>
    </div>
  );
};

export default PaymentFailedPage;
