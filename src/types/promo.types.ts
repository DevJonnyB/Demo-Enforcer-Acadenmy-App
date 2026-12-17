// Promotional Offer Types

export interface Promo {
  id: string;
  title: string;
  description: string;
  discount: string; // Ejemplo: "20% OFF"
  category: string;
  startDate: string; // ISO format
  endDate: string; // ISO format
  status: 'activa' | 'inactiva' | 'programada' | 'expirada';
  courses: string[]; // Array de nombres de cursos incluidos
  callToAction: string; // Texto del botón
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface PromoFormData {
  title: string;
  description: string;
  discount: string;
  category: string;
  startDate: string;
  endDate: string;
  status: 'activa' | 'inactiva';
  courses: string[];
  callToAction: string;
}
