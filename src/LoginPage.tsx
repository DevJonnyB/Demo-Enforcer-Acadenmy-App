// src/pages/LoginPage.tsx
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { HardHat, Oil, Fuel } from "lucide-react";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await login(email, password, remember);
      navigate("/"); // 🔥 redirige al inicio
    } catch (err: any) {
      console.error(err);
      setError("Error al iniciar sesión. Verifica tus credenciales.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-black via-gray-900 to-black px-4">
      <div className="bg-gray-900/80 border border-yellow-500/30 backdrop-blur-lg p-10 rounded-2xl shadow-xl w-full max-w-md text-center">
        {/* Logo con íconos petroleros */}
        <div className="flex justify-center mb-6 space-x-3 text-yellow-400">
          <HardHat className="h-10 w-10" />
          <Oil className="h-10 w-10" />
          <Fuel className="h-10 w-10" />
        </div>

        {/* Título */}
        <h2 className="text-2xl font-bold text-white mb-2">
          Bienvenido de vuelta
        </h2>
        <p className="text-gray-400 mb-6">Accede a tu cuenta para continuar</p>

        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          {/* Correo */}
          <div>
            <label className="text-sm text-gray-300">Correo electrónico</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-1 w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:ring-2 focus:ring-yellow-500 focus:outline-none"
            />
          </div>

          {/* Contraseña */}
          <div>
            <label className="text-sm text-gray-300">Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="mt-1 w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:ring-2 focus:ring-yellow-500 focus:outline-none"
            />
          </div>

          {/* Recordarme + olvidaste contraseña */}
          <div className="flex justify-between items-center text-sm text-gray-400">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              Recordarme
            </label>
            <Link to="/forgot-password" className="text-yellow-400 hover:underline">
              ¿Olvidaste tu contraseña?
            </Link>
          </div>

          {/* Botón login */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-yellow-500 to-yellow-400 text-black py-3 rounded-lg font-semibold shadow-lg hover:from-yellow-400 hover:to-yellow-300 transition-all disabled:opacity-50"
          >
            {loading ? "Procesando..." : "Iniciar sesión"}
          </button>
        </form>

        {/* Error */}
        {error && <p className="mt-4 text-red-500 text-center">{error}</p>}

        {/* Registro */}
        <p className="text-gray-400 text-sm mt-6">
          ¿Necesitas una cuenta? Ponte en contacto con el administrador de la plataforma.
        </p>

        {/* Cuenta demo */}
        <div className="bg-gray-800 mt-6 p-4 rounded-lg text-gray-300 text-sm text-left">
          <p className="font-semibold text-yellow-400">Cuenta Demo:</p>
          <p>Email: <span className="text-white">demo@enforceracademy.com</span></p>
          <p>Password: <span className="text-white">123456</span></p>
        </div>
      </div>
    </div>
  );
}
