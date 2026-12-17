export interface Offer {
  id: string;
  courseId: number;
  discount: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  isDraft?: boolean; // Nueva propiedad para borradores
  createdByRole: 'admin' | 'instructor';
  createdById?: number;
  headline?: string;
  description?: string;
  callToAction?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OfferInput {
  courseId: number;
  discount: number;
  startDate: string;
  endDate: string;
  isActive?: boolean;
  isDraft?: boolean; // Nueva propiedad para borradores
  createdByRole: 'admin' | 'instructor';
  createdById?: number;
  headline?: string;
  description?: string;
  callToAction?: string;
}

export interface OfferUpdate extends Partial<OfferInput> {
  id: string;
}
