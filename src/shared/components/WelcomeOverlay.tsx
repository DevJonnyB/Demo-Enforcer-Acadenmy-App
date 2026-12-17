import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface WelcomeOverlayProps {
  role: 'admin' | 'instructor' | 'student';
  name?: string;
  open: boolean;
  onClose: () => void;
}

const ROLE_LABEL: Record<WelcomeOverlayProps['role'], string> = {
  admin: 'Administrador',
  instructor: 'Instructor',
  student: 'Estudiante'
};

const WelcomeOverlay: React.FC<WelcomeOverlayProps> = ({ role, name, open, onClose }) => {
  // autocerrar después de 2.2s
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(onClose, 2200);
    return () => clearTimeout(t);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[110] bg-black/70 backdrop-blur-sm flex items-center justify-center p-6"
        >
          <motion.div
            initial={{ y: 30, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -10, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl"
          >
            <div className="bg-white dark:bg-[#0E0E0E] relative">
              <div className="absolute inset-0 bg-gradient-to-r from-[#E05A2A]/90 to-[#FF7A3C]/80" />
              <div className="relative px-8 py-10 flex items-center gap-6">
                <img src="/horizontalicon.png" onError={(e)=>{(e.currentTarget as HTMLImageElement).src='/icon.png'}} alt="Logo" className="h-12 w-auto object-contain drop-shadow" />
                <div>
                  <p className="text-white/90 text-sm font-semibold tracking-widest uppercase">Bienvenido/a</p>
                  <h3 className="text-3xl font-extrabold text-white leading-tight">
                    {name || 'Usuario'}
                  </h3>
                  <p className="text-white/80 text-sm">{ROLE_LABEL[role]}</p>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default WelcomeOverlay;
