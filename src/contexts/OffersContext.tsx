import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { offersService } from '../services/offersService';
import type { Offer, OfferInput } from '../types/offer';

interface OffersContextType {
  offers: Offer[];
  createOffer: (input: OfferInput) => Promise<Offer>;
  updateOffer: (id: string, updates: Partial<Offer>) => Promise<Offer | undefined>;
  deleteOffer: (id: string) => Promise<boolean>;
  getActiveOffers: (referenceDate?: Date) => Offer[];
  getActiveOfferForCourse: (courseId: number, referenceDate?: Date) => Offer | undefined;
  getOffersByCourse: (courseId: number) => Offer[];
}

const OffersContext = createContext<OffersContextType | undefined>(undefined);

const isOfferActive = (offer: Offer, referenceDate: Date) => {
  if (!offer.isActive) {
    return false;
  }

  const start = new Date(offer.startDate);
  const end = new Date(offer.endDate);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    console.warn(`[isOfferActive] ❌ Invalid dates for offer ${offer.id}`);
    return false;
  }

  const isInRange = referenceDate >= start && referenceDate <= end;
  return isInRange;
};

export const OffersProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [offers, setOffers] = useState<Offer[]>([]);

  useEffect(() => {
    const initOffers = async () => {
      await offersService.init();
      setOffers(offersService.getOffers());
    };
    
    initOffers();

    const unsubscribe = offersService.subscribe((updatedOffers) => {
      setOffers(updatedOffers);
    });

    return unsubscribe;
  }, []);

  const handleCreateOffer = useCallback(async (input: OfferInput): Promise<Offer> => {
    try {
      const newOffer = await offersService.createOffer(input);
      return newOffer;
    } catch (error) {
      console.error('[OffersContext.handleCreateOffer] Error:', error);
      throw error;
    }
  }, []);

  const handleUpdateOffer = useCallback(async (id: string, updates: Partial<Offer>): Promise<Offer | undefined> => {
    try {
      const updatedOffer = await offersService.updateOffer(id, updates);
      return updatedOffer;
    } catch (error) {
      console.error('[OffersContext.handleUpdateOffer] Error:', error);
      throw error;
    }
  }, []);

  const handleDeleteOffer = useCallback(async (id: string): Promise<boolean> => {
    try {
      const result = await offersService.deleteOffer(id);
      return result;
    } catch (error) {
      console.error('[OffersContext.handleDeleteOffer] Error:', error);
      throw error;
    }
  }, []);

  const getActiveOffers = useCallback(
    (referenceDate: Date = new Date()) => {
      const filtered = offers.filter((offer) => {
        const notDraft = !offer.isDraft;
        const isActive = isOfferActive(offer, referenceDate);
        return notDraft && isActive;
      });
      console.log(`✅ [OffersContext] ${filtered.length}/${offers.length} ofertas activas:`, filtered.map(o => ({
        id: o.id,
        course: o.courseId,
        discount: o.discount + '%',
        dates: `${o.startDate} → ${o.endDate}`,
        headline: o.headline
      })));
      return filtered;
    },
    [offers],
  );

  const getActiveOfferForCourse = useCallback(
    (courseId: number, referenceDate: Date = new Date()) =>
      offers.find((offer) => !offer.isDraft && offer.courseId === courseId && isOfferActive(offer, referenceDate)),
    [offers],
  );

  const getOffersByCourse = useCallback(
    (courseId: number) => offers.filter((offer) => offer.courseId === courseId),
    [offers],
  );

  const value = useMemo<OffersContextType>(
    () => ({
      offers,
      createOffer: handleCreateOffer,
      updateOffer: handleUpdateOffer,
      deleteOffer: handleDeleteOffer,
      getActiveOffers,
      getActiveOfferForCourse,
      getOffersByCourse,
    }),
    [offers, getActiveOfferForCourse, getActiveOffers, getOffersByCourse, handleCreateOffer, handleDeleteOffer, handleUpdateOffer],
  );

  return <OffersContext.Provider value={value}>{children}</OffersContext.Provider>;
};

export const useOffers = () => {
  const context = useContext(OffersContext);
  if (!context) {
    throw new Error('useOffers must be used within an OffersProvider');
  }
  return context;
};
