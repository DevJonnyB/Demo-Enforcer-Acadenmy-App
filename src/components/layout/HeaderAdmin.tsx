import React, { useState, useRef, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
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

interface HeaderAdminProps {}

const HeaderAdmin: React.FC<HeaderAdminProps> = () => {
  const { user, signOut, getDashboardPath } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const userMenuRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
      setIsUserMenuOpen(false);
    }
  }, []);

  const handleEscape = useCallback((event: KeyboardEvent) => {
    if (event.key === "Escape") {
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

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate("/");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  // Menu items específicos para admin
  const adminMenuItems = [
    { label: "Dashboard", path: "/admin", icon: "📊" },
    { label: "Usuarios", path: "/admin#usuarios", icon: "👥" },
    { label: "Cumplimiento", path: "/admin#cumplimiento", icon: "✅" },
    { label: "Reportes", path: "/admin#reportes", icon: "📈" },
  ];

  return (
    <header className="sticky top-0 z-30 bg-gradient-to-r from-[#E05A2A] to-[#d14a20] backdrop-blur-lg border-b border-[#cf4d21] shadow-lg">
      <div className="container mx-auto px-2 sm:px-4">
        <div className="flex items-center justify-between min-h-[64px] gap-2">
          
          {/* LOGO */}
          <button
            onClick={() => navigate(getDashboardPath())}
            className="flex items-center gap-2 sm:gap-3 focus:outline-none flex-shrink-0"
          >
            <img
              src="/horizontalicon.png"
              alt="Enforcer Academy - Admin"
              className="h-8 w-auto sm:h-10 lg:h-12 object-contain filter brightness-0 invert"
            />
            <span className="text-white font-bold text-xs sm:text-sm hidden md:block">
              ADMIN
            </span>
          </button>

          {/* NAV DESKTOP - Admin specific */}
          <nav className="hidden lg:flex items-center space-x-8">
            {adminMenuItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className="text-white hover:text-yellow-200 transition-colors font-medium flex items-center space-x-2"
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>

          {/* PANEL DERECHO */}
          <div className="flex items-center gap-1 sm:gap-2 md:gap-4">
            {/* TEMA */}
            <button
              onClick={toggleTheme}
              className="p-1.5 sm:p-2 rounded-lg bg-white/20 hover:bg-white/30 transition-colors"
            >
              {theme === "light" ? (
                <MoonIcon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              ) : (
                <SunIcon className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-300" />
              )}
            </button>

            {/* USUARIO */}
            {user ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-1 sm:gap-2 p-1.5 sm:p-2 rounded-lg bg-white/20 hover:bg-white/30 transition"
                >
                  <div className="w-7 h-7 sm:w-8 sm:h-8 bg-white rounded-full flex items-center justify-center">
                    <UserIcon className="w-4 h-4 sm:w-5 sm:h-5 text-[#E05A2A]" />
                  </div>
                  <ChevronDownIcon
                    className={`w-3 h-3 sm:w-4 sm:h-4 text-white transition-transform ${
                      isUserMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {isUserMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute right-0 mt-2 w-64 bg-white dark:bg-[#1F1F1F] rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 py-2 z-[60]"
                    >
                      <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                        <p className="text-sm font-semibold dark:text-white">
                          {user.user_metadata?.full_name || "Admin"}
                        </p>
                        <p className="text-xs text-gray-500">{user.email}</p>
                        <p className="text-xs text-[#E05A2A] capitalize font-bold">
                          ADMINISTRADOR
                        </p>
                      </div>

                      <div className="flex flex-col">
                        <button
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            navigate(getDashboardPath());
                          }}
                          className="flex items-center space-x-2 px-4 py-3 text-sm text-[#1F1F1F] dark:text-white hover:bg-gray-100 dark:hover:bg-[#2A2A2A]"
                        >
                          <Cog6ToothIcon className="w-4 h-4" />
                          <span>Panel Admin</span>
                        </button>

                        <button
                          onClick={handleSignOut}
                          className="flex items-center space-x-2 px-4 py-3 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                        >
                          <ArrowRightOnRectangleIcon className="w-4 h-4" />
                          <span>Cerrar Sesión</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : null}

            {/* MENÚ MÓVIL */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-1.5 sm:p-2 rounded-lg bg-white/20 hover:bg-white/30"
            >
              {isMobileMenuOpen ? (
                <XMarkIcon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              ) : (
                <Bars3Icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Dropdown móvil - Admin specific */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
            ref={mobileMenuRef}
            className="lg:hidden absolute right-4 top-full mt-2 w-64 bg-white dark:bg-[#1F1F1F] rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden z-[60]"
          >
            <div className="py-2">
              {adminMenuItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="block px-4 py-3 text-[#1F1F1F] dark:text-white hover:bg-gray-100 dark:hover:bg-[#2A2A2A] flex items-center space-x-2"
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              ))}

              <div className="my-2 border-t border-gray-200 dark:border-gray-700" />

              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  navigate(getDashboardPath());
                }}
                className="w-full text-left px-4 py-3 text-[#1F1F1F] dark:text-white hover:bg-gray-100 dark:hover:bg-[#2A2A2A] flex items-center space-x-2"
              >
                <Cog6ToothIcon className="w-4 h-4" />
                <span>Panel Admin</span>
              </button>

              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  handleSignOut();
                }}
                className="w-full text-left px-4 py-3 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center space-x-2"
              >
                <ArrowRightOnRectangleIcon className="w-4 h-4" />
                <span>Cerrar Sesión</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default HeaderAdmin;
