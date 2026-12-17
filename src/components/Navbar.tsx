import React from "react";
import { useAuth } from "../contexts/AuthContext";
import { FaSignOutAlt, FaUserCircle, FaSignInAlt } from "react-icons/fa";

const Navbar: React.FC<{ onNavigate?: (section: string) => void }> = ({ onNavigate }) => {
  const { user, signOut } = useAuth();

  const handleLogout = async () => {
    try {
      await signOut();
      alert("✅ Sesión cerrada correctamente");
      if (onNavigate) onNavigate("auth");
    } catch (err: any) {
      alert("❌ Error al cerrar sesión: " + (err.message || err));
    }
  };

  return (
    <nav className="w-full bg-gradient-to-r from-blue-900 to-indigo-800 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-6 py-3 flex justify-between items-center">
        {/* Logo / Brand */}
        <h1
          onClick={() => onNavigate && onNavigate("home")}
          className="text-2xl font-extrabold cursor-pointer tracking-wide hover:text-orange-400 transition"
        >
          Enforcer Academy
        </h1>

        {/* Right section */}
        <div className="flex items-center gap-6">
          {user ? (
            <>
              {/* Avatar + Email */}
              <div className="flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full">
                <FaUserCircle className="text-orange-400 text-lg" />
                <span className="text-sm">{user.email}</span>
              </div>

              {/* Logout */}
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg transition font-semibold text-sm shadow-md"
              >
                <FaSignOutAlt /> Cerrar sesión
              </button>
            </>
          ) : (
            <button
              onClick={() => onNavigate && onNavigate("auth")}
              className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 px-4 py-2 rounded-lg transition font-semibold text-sm shadow-md"
            >
              <FaSignInAlt /> Iniciar sesión
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
