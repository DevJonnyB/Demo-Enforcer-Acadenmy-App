// API service for offers - connects to backend MongoDB
import { Offer, OfferInput } from '../../types/offer';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

// Helper para convertir datos del backend al formato frontend
const transformOfferFromDB = (dbOffer: any): Offer => {
  return {
    id: dbOffer.id,
    courseId: dbOffer.courseId,
    discount: dbOffer.discount,
    startDate: dbOffer.startDate?.split?.('T')?.[0] || dbOffer.startDate,
    endDate: dbOffer.endDate?.split?.('T')?.[0] || dbOffer.endDate,
    isActive: dbOffer.isActive,
    isDraft: dbOffer.isDraft,
    createdByRole: dbOffer.createdByRole,
    createdById: dbOffer.createdById,
    headline: dbOffer.headline,
    description: dbOffer.description,
    callToAction: dbOffer.callToAction || 'Ver Oferta',
    createdAt: dbOffer.created_at || dbOffer.createdAt,
    updatedAt: dbOffer.updated_at || dbOffer.updatedAt,
  };
};

// Helper para convertir datos del frontend al formato backend
const transformOfferToDB = (offer: OfferInput & { id?: string }) => {
  return {
    id: offer.id,
    courseId: offer.courseId,
    discount: offer.discount,
    startDate: offer.startDate,
    endDate: offer.endDate,
    isActive: offer.isActive ?? true,
    isDraft: offer.isDraft ?? false,
    createdByRole: offer.createdByRole,
    createdById: offer.createdById,
    headline: offer.headline,
    description: offer.description,
    callToAction: offer.callToAction || 'Ver Oferta',
  };
};

export const offersApi = {
  /**
   * Obtener todas las ofertas
   */
  async getAll(): Promise<Offer[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/offers`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error(`Error fetching offers: ${response.statusText}`);
      }

      const data = await response.json();
      return data.map(transformOfferFromDB);
    } catch (error) {
      console.error('[offersApi.getAll] Error:', error);
      throw error;
    }
  },

  /**
   * Obtener ofertas activas (publicadas y dentro del rango de fechas)
   */
  async getActive(): Promise<Offer[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/offers/active`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error(`Error fetching active offers: ${response.statusText}`);
      }

      const data = await response.json();
      return data.map(transformOfferFromDB);
    } catch (error) {
      console.error('[offersApi.getActive] Error:', error);
      throw error;
    }
  },

  /**
   * Crear nueva oferta
   */
  async create(input: OfferInput): Promise<Offer> {
    try {
      const payload = transformOfferToDB({
        ...input,
        id: `offer-${Date.now()}`,
      });

      console.log('[offersApi.create] Payload:', payload);

      const response = await fetch(`${API_BASE_URL}/offers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Error creating offer: ${response.statusText}`);
      }

      const data = await response.json();
      return transformOfferFromDB(data);
    } catch (error) {
      console.error('[offersApi.create] Error:', error);
      throw error;
    }
  },

  /**
   * Actualizar oferta existente
   */
  async update(id: string, updates: Partial<Offer>): Promise<Offer> {
    try {
      console.log('[offersApi.update] ID:', id, 'Updates:', updates);

      const response = await fetch(`${API_BASE_URL}/offers/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Error updating offer: ${response.statusText}`);
      }

      const data = await response.json();
      return transformOfferFromDB(data);
    } catch (error) {
      console.error('[offersApi.update] Error:', error);
      throw error;
    }
  },

  /**
   * Eliminar oferta
   */
  async delete(id: string): Promise<boolean> {
    try {
      console.log('[offersApi.delete] Deleting offer:', id);

      const response = await fetch(`${API_BASE_URL}/offers/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (!response.ok && response.status !== 404) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Error deleting offer: ${response.statusText}`);
      }

      return response.ok;
    } catch (error) {
      console.error('[offersApi.delete] Error:', error);
      throw error;
    }
  },
};
