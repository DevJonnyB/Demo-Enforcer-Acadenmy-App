import { Offer, OfferInput } from '../types/offer';
import { offersApi } from './api/offersApi';

const STORAGE_KEY = 'enforcer.offers.v1';
// FORZAR LOCALSTORAGE - Backend deshabilitado
const USE_API = false; // Cambiar a true cuando el backend esté corriendo en puerto 4000

let offersStore: Offer[] = [];
let listeners: Array<(offers: Offer[]) => void> = [];
let isInitialized = false;

console.log(`🔧 [offersService] MODO FORZADO: localStorage (USE_API=${USE_API})`);

const deepCopy = <T>(value: T): T => JSON.parse(JSON.stringify(value));

const loadFromStorage = (): Offer[] | null => {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    console.log('[offersService] Raw storage data:', raw);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw);
    console.log('[offersService] Parsed storage data:', parsed);
    if (!Array.isArray(parsed)) {
      return null;
    }
    return parsed as Offer[];
  } catch (error) {
    console.warn('[offersService] Failed to parse storage payload', error);
    return null;
  }
};

const persistToStorage = () => {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(offersStore));
  } catch (error) {
    console.warn('[offersService] Failed to persist offers', error);
  }
};

const notifyListeners = () => {
  const snapshot = deepCopy(offersStore);
  listeners.forEach((listener) => listener(snapshot));
};

const ensureBoolean = (value: unknown, fallback: boolean) => {
  if (typeof value === 'boolean') {
    return value;
  }
  return fallback;
};

// Sin ofertas por defecto - las ofertas se crean desde el dashboard
const DEFAULT_OFFERS: Offer[] = [];

export const offersService = {
  async init(initialOffers: Offer[] = DEFAULT_OFFERS) {
    if (isInitialized) {
      console.log('[offersService] Already initialized');
      return;
    }

    console.log('[offersService] Initializing... USE_API:', USE_API);

    if (USE_API) {
      try {
        // Cargar desde API
        const apiOffers = await offersApi.getAll();
        offersStore = apiOffers;
        console.log(`✅ [offersService] Loaded ${offersStore.length} offers from API`);
      } catch (error) {
        console.warn('[offersService] Failed to load from API, using localStorage fallback:', error);
        // Fallback a localStorage si la API falla
        const stored = loadFromStorage();
        offersStore = stored && stored.length > 0 ? stored : initialOffers;
      }
    } else {
      // Modo localStorage
      const stored = loadFromStorage();
      if (stored && stored.length > 0) {
        offersStore = deepCopy(stored);
        console.log('[offersService] Loaded from storage:', offersStore.length, 'offers');
      } else {
        offersStore = deepCopy(initialOffers);
        persistToStorage();
        console.log('[offersService] Initialized with defaults:', offersStore.length, 'offers');
      }
    }

    isInitialized = true;
    notifyListeners();
  },

  getOffers(): Offer[] {
    return deepCopy(offersStore);
  },

  async createOffer(input: OfferInput): Promise<Offer> {
    console.log('[offersService.createOffer] Input:', input, 'USE_API:', USE_API);

    if (USE_API) {
      try {
        // Crear en API
        const newOffer = await offersApi.create(input);
        offersStore = [newOffer, ...offersStore];
        notifyListeners();
        console.log(`💾 [offersService] Oferta creada en API. Total: ${offersStore.length}`);
        // Backup en localStorage
        persistToStorage();
        return newOffer;
      } catch (error) {
        console.error('[offersService.createOffer] API error:', error);
        throw error;
      }
    } else {
      // Modo localStorage
      const timestamp = new Date().toISOString();
      const newOffer: Offer = {
        id: `offer-${Date.now()}`,
        discount: Math.min(100, Math.max(0, input.discount)),
        courseId: input.courseId,
        startDate: input.startDate,
        endDate: input.endDate,
        isActive: ensureBoolean(input.isActive, true),
        isDraft: ensureBoolean(input.isDraft, false),
        createdByRole: input.createdByRole,
        createdById: input.createdById,
        headline: input.headline,
        description: input.description,
        callToAction: input.callToAction,
        createdAt: timestamp,
        updatedAt: timestamp,
      };

      offersStore = [newOffer, ...offersStore];
      persistToStorage();
      notifyListeners();
      console.log(`💾 [offersService] Oferta creada en localStorage. Total: ${offersStore.length}`);
      return deepCopy(newOffer);
    }
  },

  async updateOffer(id: string, updates: Partial<Offer>): Promise<Offer | undefined> {
    console.log('[offersService.updateOffer] ID:', id, 'Updates:', updates, 'USE_API:', USE_API);

    if (USE_API) {
      try {
        // Actualizar en API
        const updatedOffer = await offersApi.update(id, updates);
        const index = offersStore.findIndex((offer) => offer.id === id);
        if (index !== -1) {
          offersStore[index] = updatedOffer;
          persistToStorage();
          notifyListeners();
        }
        console.log(`✏️ [offersService] Oferta actualizada en API`);
        return updatedOffer;
      } catch (error) {
        console.error('[offersService.updateOffer] API error:', error);
        throw error;
      }
    } else {
      // Modo localStorage
      const index = offersStore.findIndex((offer) => offer.id === id);
      if (index === -1) {
        return undefined;
      }

      const merged: Offer = {
        ...offersStore[index],
        ...updates,
        discount: updates.discount !== undefined ? Math.min(100, Math.max(0, updates.discount)) : offersStore[index].discount,
        isActive: updates.isActive !== undefined ? ensureBoolean(updates.isActive, offersStore[index].isActive) : offersStore[index].isActive,
        isDraft: updates.isDraft !== undefined ? ensureBoolean(updates.isDraft, offersStore[index].isDraft || false) : offersStore[index].isDraft,
        updatedAt: new Date().toISOString(),
      };

      offersStore[index] = merged;
      persistToStorage();
      notifyListeners();
      return deepCopy(merged);
    }
  },

  async deleteOffer(id: string): Promise<boolean> {
    console.log('🔴 [offersService.deleteOffer] INICIO - ID:', id);
    console.log('🔴 [offersService.deleteOffer] USE_API:', USE_API);
    console.log('🔴 [offersService.deleteOffer] offersStore ANTES:', offersStore.length, 'ofertas');
    console.log('🔴 [offersService.deleteOffer] IDs disponibles:', offersStore.map(o => o.id));

    if (USE_API) {
      console.log('⚠️ [offersService.deleteOffer] MODO API - Intentando eliminar via backend');
      try {
        // Eliminar en API
        await offersApi.delete(id);
        const index = offersStore.findIndex((offer) => offer.id === id);
        if (index !== -1) {
          offersStore.splice(index, 1);
          persistToStorage();
          notifyListeners();
        }
        console.log(`🗑️ [offersService] Oferta eliminada de API. Total: ${offersStore.length}`);
        return true;
      } catch (error) {
        console.error('[offersService.deleteOffer] API error:', error);
        throw error;
      }
    } else {
      console.log('✅ [offersService.deleteOffer] MODO LOCALSTORAGE - Eliminando localmente');
      // Modo localStorage
      const index = offersStore.findIndex((offer) => offer.id === id);
      console.log('🔴 [offersService.deleteOffer] Index encontrado:', index);
      
      if (index === -1) {
        console.error(`❌ [offersService] Oferta ${id} NO ENCONTRADA en offersStore`);
        console.error(`❌ [offersService] IDs actuales:`, offersStore.map(o => o.id));
        return false;
      }

      console.log('🔴 [offersService.deleteOffer] Eliminando oferta en index:', index);
      offersStore.splice(index, 1);
      console.log('🔴 [offersService.deleteOffer] offersStore DESPUÉS del splice:', offersStore.length, 'ofertas');
      
      persistToStorage();
      console.log('🔴 [offersService.deleteOffer] persistToStorage() ejecutado');
      
      notifyListeners();
      console.log('🔴 [offersService.deleteOffer] notifyListeners() ejecutado');
      
      console.log(`🗑️✅ [offersService] Oferta ${id} eliminada de localStorage. Total: ${offersStore.length}`);
      return true;
    }
  },

  subscribe(listener: (offers: Offer[]) => void) {
    listeners.push(listener);
    return () => {
      listeners = listeners.filter((entry) => entry !== listener);
    };
  },
};
