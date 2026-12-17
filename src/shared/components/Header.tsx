import React, { useState, useRef, useEffect, useCallback } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../contexts/AuthContext";
import { useTheme } from "../../contexts/ThemeContext";
import {
  Bars3Icon,
  XMarkIcon,
  ChevronDownIcon,
  SunIcon,
  MoonIcon,
  UserIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
} from "@heroicons/react/24/outline";

const Header: React.FC = () => {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  // Debug: Mostrar información del usuario
  useEffect(() => {
    if (user) {
      console.log('👤 Usuario autenticado:', {
        email: user.email,
        rol: user.rol,
        user_metadata: user.user_metadata,
        app_metadata: user.app_metadata,
        role: user.role
      });
    }
  }, [user]);

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAboutDropdownOpen, setIsAboutDropdownOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const aboutDropdownRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  // ===========================
  // Manejo de clics y teclas
  // ===========================
  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (aboutDropdownRef.current && !aboutDropdownRef.current.contains(event.target as Node)) {
      setIsAboutDropdownOpen(false);
    }
    if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
      setIsUserMenuOpen(false);
    }
    if (isMobileMenuOpen && mobileMenuRef.current && !mobileMenuRef.current.contains(event.target as Node)) {
      setIsMobileMenuOpen(false);
    }
  }, [isMobileMenuOpen]);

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

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsAboutDropdownOpen(false);
    setIsUserMenuOpen(false);
  }, [location.pathname]);

  // ===========================
  // Roles y rutas seguras
  // ===========================
  const getUserRole = () => {
    const role = (
      user?.user_metadata?.role ||
      user?.user_metadata?.rol ||
      user?.app_metadata?.role ||
      user?.rol ||
      user?.role ||
      "student"
    ).toLowerCase();
    console.log('🔍 getUserRole() ->', role);
    return role;
  };

  const getUserDashboardPath = () => {
    const role = getUserRole();
    let path = "/student"; // default
    
    switch (role) {
      case "admin":
        path = "/admin";
        break;
      case "instructor":
        path = "/instructor";
        break;
      case "student":
      case "alumno":
      default:
        path = "/student";
        break;
    }
    
    console.log('🚀 getUserDashboardPath() ->', path);
    return path;
  };

  const getUserProfilePath = () => {
    // Todos los usuarios acceden a la misma ruta de perfil
    const path = "/profile";
    console.log('👤 getUserProfilePath() ->', path);
    return path;
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate("/");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const aboutMenuItems = [
    { label: "Quiénes Somos", path: "/about" },
    { label: "Por qué Elegirnos", path: "/why-choose-us" },
    { label: "Convenios", path: "/partnerships" },
    { label: "Testimonios", path: "/testimonials" },
    { label: "Información Legal", path: "/legal" },
  ];

  // ===========================
  // Perfil personalizado (student_profile)
  // ===========================
  let customProfile: { nombre?: string; correo?: string; imagen?: string } = {};
  try {
    const stored = localStorage.getItem('student_profile');
    if (stored) {
      customProfile = JSON.parse(stored);
    }
  } catch {}

  // ===========================
  // Render principal
  // ===========================
  return (
    <header className="sticky top-0 z-50 bg-white/95 dark:bg-[#0E0E0E]/95 backdrop-blur-lg border-b border-gray-200 dark:border-gray-800 transition-colors duration-300">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* LOGO */}
          <button
            onClick={() => navigate("/")}
            className="flex items-center space-x-3 focus:outline-none"
          >
            <img
              src="/horizontalicon.png"
              alt="Enforcer Academy"
              className="h-8 w-auto md:h-10 lg:h-12 object-contain"
            />
          </button>

          {/* NAV DESKTOP */}
          <nav className="hidden lg:flex items-center space-x-6">
            <Link to="/courses" className="text-[#1F1F1F] dark:text-white hover:text-[#E05A2A] dark:hover:text-[#FFD700] transition-colors font-medium">Catálogo</Link>
            <Link to="/community" className="text-[#1F1F1F] dark:text-white hover:text-[#E05A2A] dark:hover:text-[#FFD700] transition-colors font-medium">Comunidad</Link>
            <Link to="/b2b-services" className="text-[#1F1F1F] dark:text-white hover:text-[#E05A2A] dark:hover:text-[#FFD700] transition-colors font-medium">Servicios</Link>
            <Link to="/contact" className="text-[#1F1F1F] dark:text-white hover:text-[#E05A2A] dark:hover:text-[#FFD700] transition-colors font-medium">Contacto</Link>
            <div className="relative" ref={aboutDropdownRef}>
              <button
                onClick={() => setIsAboutDropdownOpen((v) => !v)}
                className="flex items-center text-[#1F1F1F] dark:text-white hover:text-[#E05A2A] dark:hover:text-[#FFD700] font-medium transition-colors"
              >
                Nosotros <ChevronDownIcon className="w-4 h-4 ml-1" />
              </button>
              <AnimatePresence>
                {isAboutDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute left-0 mt-2 w-48 bg-white dark:bg-[#181818] border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-30"
                  >
                    <ul className="py-2">
                      {aboutMenuItems.map((item) => (
                        <li key={item.path}>
                          <Link
                            to={item.path}
                            onClick={() => setIsAboutDropdownOpen(false)}
                            className="block px-4 py-2 text-[#1F1F1F] dark:text-white hover:bg-gray-100 dark:hover:bg-[#232323] rounded transition-colors"
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* PANEL DERECHO */}
          <div className="flex items-center space-x-2">
            {/* Botón de tema */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-[#232323] transition-colors"
              aria-label="Cambiar tema"
            >
              {theme === "dark" ? (
                <SunIcon className="w-5 h-5 text-[#FFD700]" />
              ) : (
                <MoonIcon className="w-5 h-5 text-[#E05A2A]" />
              )}
            </button>

            {/* Menú usuario */}
            {user ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setIsUserMenuOpen((v) => !v)}
                  className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-[#232323] transition-colors"
                  aria-label="Menú usuario"
                >
                  {customProfile.imagen ? (
                    <img src={customProfile.imagen} alt="Avatar" className="w-8 h-8 rounded-full object-cover" />
                  ) : (
                    <UserIcon className="w-7 h-7 text-[#E05A2A] dark:text-[#FFD700]" />
                  )}
                </button>
                <AnimatePresence>
                  {isUserMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-44 bg-white dark:bg-[#181818] border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-40"
                    >
                      <ul className="py-2">
                        <li>
                          <button
                            onClick={() => {
                              setIsUserMenuOpen(false);
                              navigate(getUserProfilePath());
                            }}
                            className="flex items-center w-full px-4 py-2 text-[#1F1F1F] dark:text-white hover:bg-gray-100 dark:hover:bg-[#232323] rounded transition-colors"
                          >
                            <Cog6ToothIcon className="w-5 h-5 mr-2" /> Perfil
                          </button>
                        </li>
                        <li>
                          <button
                            onClick={() => {
                              setIsUserMenuOpen(false);
                              handleSignOut();
                            }}
                            className="flex items-center w-full px-4 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
                          >
                            <ArrowRightOnRectangleIcon className="w-5 h-5 mr-2" /> Cerrar Sesión
                          </button>
                        </li>
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                to="/auth/login"
                className="px-4 py-2 bg-[#E05A2A] text-white hover:bg-[#cf4d21] rounded-lg transition-colors font-medium"
              >
                Iniciar Sesión
              </Link>
            )}

            {/* Menú móvil */}
            <button
              onClick={() => setIsMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 rounded-full hover:bg-gray-100 dark:hover:bg-[#232323] transition-colors"
              aria-label="Abrir menú"
            >
              {isMobileMenuOpen ? (
                <XMarkIcon className="w-7 h-7 text-[#E05A2A] dark:text-[#FFD700]" />
              ) : (
                <Bars3Icon className="w-7 h-7 text-[#E05A2A] dark:text-[#FFD700]" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* DROPDOWN MENÚ MÓVIL */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            ref={mobileMenuRef}
            className="lg:hidden border-t border-gray-200 dark:border-gray-700"
          >
            <div className="container mx-auto px-4 py-4 bg-white dark:bg-[#0E0E0E]">
              <nav className="flex flex-col space-y-2">
                <Link
                  to="/"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="px-4 py-3 text-[#1F1F1F] dark:text-white hover:bg-gray-100 dark:hover:bg-[#2A2A2A] rounded-lg transition-colors"
                >
                  Inicio
                </Link>
                <Link
                  to="/courses"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="px-4 py-3 text-[#1F1F1F] dark:text-white hover:bg-gray-100 dark:hover:bg-[#2A2A2A] rounded-lg transition-colors"
                >
                  Catálogo
                </Link>
                <Link
                  to="/community"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="px-4 py-3 text-[#1F1F1F] dark:text-white hover:bg-gray-100 dark:hover:bg-[#2A2A2A] rounded-lg transition-colors"
                >
                  Comunidad
                </Link>
                <Link
                  to="/b2b-services"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="px-4 py-3 text-[#1F1F1F] dark:text-white hover:bg-gray-100 dark:hover:bg-[#2A2A2A] rounded-lg transition-colors"
                >
                  Servicios
                </Link>
                <Link
                  to="/contact"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="px-4 py-3 text-[#1F1F1F] dark:text-white hover:bg-gray-100 dark:hover:bg-[#2A2A2A] rounded-lg transition-colors"
                >
                  Contacto
                </Link>

                <div className="my-2 border-t border-gray-200 dark:border-gray-700" />

                <p className="px-4 py-2 text-sm font-semibold text-gray-500 dark:text-gray-400">
                  Nosotros
                </p>
                {aboutMenuItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="px-6 py-2 text-sm text-[#1F1F1F] dark:text-white hover:bg-gray-100 dark:hover:bg-[#2A2A2A] rounded-lg transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}

                <div className="my-2 border-t border-gray-200 dark:border-gray-700" />

                {user ? (
                  <>
                    <button
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        navigate(getUserDashboardPath());
                      }}
                      className="w-full text-left px-4 py-3 text-[#1F1F1F] dark:text-white hover:bg-gray-100 dark:hover:bg-[#2A2A2A] rounded-lg transition-colors"
                    >
                      Mi Panel
                    </button>
                    <button
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        handleSignOut();
                      }}
                      className="w-full text-left px-4 py-3 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    >
                      Cerrar Sesión
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/auth/login"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="px-4 py-3 bg-[#E05A2A] text-white hover:bg-[#cf4d21] rounded-lg transition-colors text-center font-medium"
                    >
                      Iniciar Sesión
                    </Link>
                  </>
                )}
              </nav>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;
