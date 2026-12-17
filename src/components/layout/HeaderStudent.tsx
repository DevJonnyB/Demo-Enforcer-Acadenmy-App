import React, { useState, useRef, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../contexts/AuthContext";
import {
  Bars3Icon,
  XMarkIcon,
  ChevronDownIcon,
  UserIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
} from "@heroicons/react/24/outline";

interface HeaderStudentProps {}

const HeaderStudent: React.FC<HeaderStudentProps> = () => {
  const { user, signOut, getDashboardPath } = useAuth();
  // const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAboutDropdownOpen, setIsAboutDropdownOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [profile, setProfile] = useState<{ imagen: string } | null>(null);

  const aboutDropdownRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (aboutDropdownRef.current && !aboutDropdownRef.current.contains(event.target as Node)) {
      setIsAboutDropdownOpen(false);
    }
    if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
      setIsUserMenuOpen(false);
    }
  }, []);

  const handleEscape = useCallback((event: KeyboardEvent) => {
    if (event.key === "Escape") {
      setIsAboutDropdownOpen(false);
      setIsUserMenuOpen(false);
      setIsMobileMenuOpen(false);
    }
  }, []);

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [handleClickOutside, handleEscape]);

  // Leer perfil de localStorage al montar y cuando cambie
  useEffect(() => {
    const updateProfile = () => {
      try {
        const stored = localStorage.getItem('student_profile');
        if (stored) {
          // Only keep the image property for the header
          const { imagen } = JSON.parse(stored);
          setProfile({ imagen });
        } else {
          setProfile(null);
        }
      } catch {
        setProfile(null);
      }
    };
    updateProfile();
    window.addEventListener('storage', updateProfile);
    // Nuevo: escucha evento personalizado para sincronizar cambios inmediatos
    window.addEventListener('ea-profile-updated', updateProfile);
    (window as any).setHeaderProfile = updateProfile;
    const interval = setInterval(() => {
      updateProfile();
    }, 1000);
    return () => {
      window.removeEventListener('storage', updateProfile);
      window.removeEventListener('ea-profile-updated', updateProfile);
      clearInterval(interval);
    };
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate("/");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  // Menu items para estudiantes
  const aboutMenuItems = [
    { label: "Quiénes Somos", path: "/nosotros" },
    { label: "Por qué Elegirnos", path: "/nosotros/ventajas" },
    { label: "Convenios", path: "/nosotros/convenios" },
    { label: "Testimonios", path: "/nosotros/testimonios" },
    { label: "Información Legal", path: "/legales" },
  ];

  const studentMenuItems = [
    { label: "Catálogo", path: "/catalogo" },
    { label: "Comunidad", path: "/community" },
    { label: "Servicios", path: "/servicios" },
  ];

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#0E0E0E]/95 backdrop-blur-lg border-b border-gray-200 dark:border-gray-800 transition-colors duration-300">
      <div className="container mx-auto px-2 sm:px-4">
        <div className="flex items-center min-h-[64px] gap-2">
          {/* LOGO */}
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 sm:gap-3 focus:outline-none flex-shrink-0"
          >
            <img
              src="/horizontalicon.png"
              alt="Enforcer Academy"
              className="h-8 w-auto sm:h-10 lg:h-12 object-contain"
            />
          </button>
          {/* Solo avatar, sin nombre, correo ni letra naranja */}
          <div className="flex items-center ml-auto">
            {user ? (
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gray-300 rounded-full flex items-center justify-center">
                {profile?.imagen ? (
                  <img src={profile.imagen} alt="avatar" className="object-cover w-full h-full rounded-full" />
                ) : (
                  <UserIcon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                )}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
};

export default HeaderStudent;
