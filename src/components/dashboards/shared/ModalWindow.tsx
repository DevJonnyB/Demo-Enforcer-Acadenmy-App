// =============================================================
// ENFORCER ACADEMY - ModalWindow Component
// =============================================================

import React from "react";
import { motion, AnimatePresence } from "framer-motion";

interface ModalWindowProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  width?: string;
}

const ModalWindow: React.FC<ModalWindowProps> = ({
  open,
  onClose,
  title,
  children,
  width = "max-w-lg",
}) => {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className={`relative bg-white dark:bg-[#111111] rounded-2xl shadow-2xl p-8 ${width} w-full mx-4`}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            {title && (
              <h2 className="text-xl font-bold mb-6 text-[#E05A2A]">{title}</h2>
            )}
            {children}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            >
              ✕
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ModalWindow;
