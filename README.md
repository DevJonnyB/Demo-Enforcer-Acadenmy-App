# Enforcer Academy (Vista previa)

> **Nota importante:** Este repositorio corresponde a una **vista previa pública e incompleta** del proyecto y **no representa la versión final**. El proyecto completo es de carácter privado y pertenece a la empresa para la cual fue desarrollada. Por motivos de confidencialidad y seguridad, se ha eliminado la base de datos, credenciales, archivos internos y cualquier información que pueda comprometer a la empresa o a su personal.

## Descripción

Plataforma web de capacitación especializada para la industria energética/petrolera con soporte para gestión de cursos, sesiones, evaluaciones, comunidad, pagos y generación de constancias de competencias laborales (formato DC-3 / STPS).

Incluye vistas y paneles diferenciados por rol:
- **Estudiante:** catálogo, inscripción, seguimiento de progreso, evaluaciones y certificados.
- **Instructor:** gestión de cursos asignados, módulos, materiales, sesiones y alumnos.
- **Administrador:** administración general de usuarios, cursos, ofertas, pagos y cumplimiento.

## Stack tecnológico

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, Framer Motion.
- **Backend:** Node.js, Express, TypeScript, MongoDB (Mongoose), JWT, Socket.IO, AWS S3 (almacenamiento de archivos).

## Instalación y configuración local

Este repositorio no incluye dependencias (`node_modules`) ni compilados (`dist`). Para descargarlas e iniciar el proyecto:

### 1. Instalar dependencias

Con **pnpm** (recomendado, usa el workspace):
```bash
pnpm install
```

O con **npm** por separado:
```bash
# Frontend (en la raíz)
npm install

# Backend
cd backend
npm install
```

### 2. Configurar variables de entorno

Tomar como base los archivos de ejemplo:
- Copiar `.env.example` a `.env` en la raíz (`VITE_API_URL=http://localhost:4000/api`).
- Copiar `backend/.env.example` a `backend/.env` y completar `MONGO_URI`, `JWT_SECRET` y credenciales de almacenamiento S3/local.

### 3. Ejecutar en desarrollo o compilar

```bash
# Frontend (raíz)
npm run dev
npm run build

# Backend (dentro de backend/)
npm run dev
npm run build
```
