// src/dev/seedUsers.ts
// Usuarios de prueba para desarrollo - NO usar en producción

export const DEV_USERS = {
  admin: {
    email: 'admin@enforceracad.com',
    password: '123456',
    role: 'admin',
    full_name: 'Administrador Sistema'
  },
  instructor: {
    email: 'instructor@enforceracad.com', 
    password: '123456',
    role: 'instructor',
    full_name: 'Dr. Carlos Mendoza'
  },
  student: {
    email: 'alumno@enforceracad.com',
    password: '123456', 
    role: 'estudiante',
    full_name: 'Juan Pérez'
  }
};

// Función para crear usuarios de prueba (solo desarrollo)
export const createDevUsers = async () => {
  if (import.meta.env.PROD) {
    console.warn('⚠️ createDevUsers() no debe ejecutarse en producción');
    return;
  }

  console.log('🔧 Creando usuarios de desarrollo...');
  
  // Mock implementation - reemplazar con Mongo real
  Object.entries(DEV_USERS).forEach(([role, userData]) => {
    console.log(`📝 Usuario ${role}:`, userData.email, '/', userData.password);
  });
  
  console.log('✅ Usuarios de desarrollo listos');
};

// Quick login helper para desarrollo
export const quickLogin = (userType: keyof typeof DEV_USERS) => {
  if (import.meta.env.PROD) {
    console.warn('⚠️ quickLogin() no debe usarse en producción');
    return null;
  }
  
  return DEV_USERS[userType];
};