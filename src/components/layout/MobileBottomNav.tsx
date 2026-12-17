import React from "react";
import { useAuth } from "../../contexts/AuthContext";
import MobileNavAdmin from "./MobileNavAdmin";
import MobileNavInstructor from "./MobileNavInstructor";
import MobileNavStudent from "./MobileNavStudent";

const MobileBottomNav: React.FC = () => {
  const { user } = useAuth();

  // Detectar rol del usuario
  const getUserRole = (): "admin" | "instructor" | "student" => {
    const role = (
      user?.rol ||
      user?.user_metadata?.role ||
      user?.user_metadata?.rol ||
      user?.app_metadata?.role ||
      "student"
    ).toLowerCase();

    if (role === "admin") return "admin";
    if (role === "instructor") return "instructor";
    return "student";
  };

  // Si no hay usuario, mostrar nav de estudiante (es la más genérica)
  if (!user) {
    return <MobileNavStudent />;
  }

  // Renderizar nav según rol
  const role = getUserRole();
  switch (role) {
    case "admin":
      return <MobileNavAdmin />;
    case "instructor":
      return <MobileNavInstructor />;
    case "student":
    default:
      return <MobileNavStudent />;
  }
};

export default MobileBottomNav;
