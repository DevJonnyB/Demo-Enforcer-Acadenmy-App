import { useAuth } from "../../contexts/AuthContext";

export interface RoleRoutingConfig {
  role: "admin" | "instructor" | "student";
  dashboardPath: string;
  profilePath: string;
  canAccessPublicPages: boolean;
}

export const useRoleRouting = () => {
  const { user } = useAuth();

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

  const getRoleConfig = (): RoleRoutingConfig => {
    const role = getUserRole();
    
    switch (role) {
      case "admin":
        return {
          role: "admin",
          dashboardPath: "/admin",
          profilePath: "/admin",
          canAccessPublicPages: true,
        };
      case "instructor":
        return {
          role: "instructor",
          dashboardPath: "/instructor",
          profilePath: "/instructor/perfil/editar",
          canAccessPublicPages: true,
        };
      case "student":
      default:
        return {
          role: "student",
          dashboardPath: "/alumno",
          profilePath: "/alumno/perfil/editar",
          canAccessPublicPages: true,
        };
    }
  };

  return {
    role: getUserRole(),
    config: getRoleConfig(),
    user,
  };
};
