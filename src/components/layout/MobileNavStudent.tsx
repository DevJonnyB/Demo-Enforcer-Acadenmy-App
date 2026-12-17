import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  HomeIcon,
  BookOpenIcon,
  UsersIcon,
  UserCircleIcon,
  Squares2X2Icon,
} from "@heroicons/react/24/outline";
import { motion } from "framer-motion";
import { useAuth } from "../../contexts/AuthContext";

interface MobileNavStudentProps {}

const MobileNavStudent: React.FC<MobileNavStudentProps> = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Obtiene la ruta de perfil según el rol
  const getProfilePath = () => {
  if (!user) return "/auth/login";
    const role = (user.rol || user.user_metadata?.role || "student").toLowerCase();
    switch (role) {
      case "student":
      case "alumno":
      default:
        return "/alumno/perfil/editar";
    }
  };

  const getPanelPath = () => {
  if (!user) return "/auth/login";
    return "/alumno";
  };

  const navItems = [
    { label: "Inicio", icon: HomeIcon, path: "/" },
    { label: "Catálogo", icon: BookOpenIcon, path: "/catalogo" },
    { label: "Comunidad", icon: UsersIcon, path: "/community" },
    { label: "Perfil", icon: UserCircleIcon, path: getProfilePath() },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-[#0E0E0E]/95 border-t border-gray-200 dark:border-gray-700 backdrop-blur-md lg:hidden">
      <div className="relative flex justify-between items-center px-6 py-2">
        {/* Botones laterales */}
        <div className="flex justify-between w-full">
          {navItems.map((item, idx) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center text-center transition-all ${
                  isActive
                    ? "text-[#E05A2A]"
                    : "text-gray-500 dark:text-gray-400 hover:text-[#E05A2A]"
                } ${idx === 1 ? "mr-14" : ""} ${idx === 2 ? "ml-14" : ""}`
              }
            >
              <item.icon className="w-6 h-6" />
              <span className="text-[11px] font-medium">{item.label}</span>
            </NavLink>
          ))}
        </div>

        {/* Botón flotante central (FAB) */}
        <motion.button
          whileHover={{ scale: 1.1, y: -3 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate(getPanelPath())}
          className="absolute left-1/2 -translate-x-1/2 -translate-y-5 bg-gradient-to-r from-[#E05A2A] to-orange-500 text-white rounded-full shadow-lg shadow-[#E05A2A]/30 w-14 h-14 flex items-center justify-center border-4 border-white dark:border-[#0E0E0E]"
        >
          <Squares2X2Icon className="w-7 h-7" />
        </motion.button>
      </div>
    </nav>
  );
};

export default MobileNavStudent;
