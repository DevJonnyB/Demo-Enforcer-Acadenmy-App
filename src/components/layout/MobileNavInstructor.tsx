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

interface MobileNavInstructorProps {}

const MobileNavInstructor: React.FC<MobileNavInstructorProps> = () => {
  const navigate = useNavigate();
  const { getDashboardPath } = useAuth();

  const navItems = [
    { label: "Inicio", icon: HomeIcon, path: "/" },
    { label: "Mis Cursos", icon: BookOpenIcon, path: "/instructor" },
    { label: "Estudiantes", icon: UsersIcon, path: "/instructor#estudiantes" },
    { label: "Perfil", icon: UserCircleIcon, path: "/instructor/perfil/editar" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] border-t border-[#6D28D9] shadow-lg lg:hidden">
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
                    ? "text-violet-200"
                    : "text-white/70 hover:text-white"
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
          onClick={() => navigate(getDashboardPath())}
          className="absolute left-1/2 -translate-x-1/2 -translate-y-5 bg-gradient-to-r from-violet-400 to-violet-500 text-[#7C3AED] rounded-full shadow-lg shadow-violet-400/30 w-14 h-14 flex items-center justify-center border-4 border-white dark:border-[#0E0E0E]"
        >
          <Squares2X2Icon className="w-7 h-7" />
        </motion.button>
      </div>
    </nav>
  );
};

export default MobileNavInstructor;
