import type { Promo } from '../types/promo.types';

/**
 * Promo Service
 * Manages promotional offers displayed on HomePage
 */

export class PromoService {
  private static promos: Promo[] = [
    {
      id: 'promo-1',
      title: '¡20% OFF en Cursos de Perforación!',
      description: 'Inscríbete este mes y asegura tu futuro en la industria.',
      discount: '20%',
      category: 'Cursos de Perforación',
      startDate: '2024-12-31',
      endDate: '2025-12-30',
      status: 'activa',
      courses: ['Perforación Básica', 'Perforación Avanzada', 'Operación de BOP'],
      callToAction: 'Aprovechar Oferta',
      createdBy: 'admin',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'promo-2',
      title: '🔥 Certificación H2S con 30% Descuento',
      description: 'Curso intensivo de seguridad en gases tóxicos. ¡Certifícate con los mejores!',
      discount: '30%',
      category: 'Seguridad Industrial',
      startDate: '2025-01-01',
      endDate: '2025-06-30',
      status: 'activa',
      courses: ['H2S Safety', 'Respuesta a Emergencias H2S'],
      callToAction: 'Inscribirme Ahora',
      createdBy: 'admin',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  /**
   * Get all active promos
   */
  static getActivePromos(): Promo[] {
    const now = new Date();
    return this.promos.filter(promo => {
      const endDate = new Date(promo.endDate);
      return promo.status === 'activa' && endDate >= now;
    });
  }

  /**
   * Get all promos (for admin panel)
   */
  static getAllPromos(): Promo[] {
    return [...this.promos];
  }

  /**
   * Get promo by ID
   */
  static getPromoById(id: string): Promo | undefined {
    return this.promos.find(promo => promo.id === id);
  }

  /**
   * Create new promo
   */
  static createPromo(data: Omit<Promo, 'id' | 'createdAt' | 'updatedAt'>): Promo {
    const newPromo: Promo = {
      id: `promo-${Date.now()}`,
      ...data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.promos.unshift(newPromo);
    return newPromo;
  }

  /**
   * Update existing promo
   */
  static updatePromo(id: string, data: Partial<Promo>): Promo | null {
    const index = this.promos.findIndex(p => p.id === id);
    
    if (index === -1) {
      return null;
    }

    this.promos[index] = {
      ...this.promos[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };

    return this.promos[index];
  }

  /**
   * Delete promo
   */
  static deletePromo(id: string): boolean {
    const index = this.promos.findIndex(p => p.id === id);
    
    if (index === -1) {
      return false;
    }

    this.promos.splice(index, 1);
    return true;
  }

  /**
   * Update promo status
   */
  static updatePromoStatus(id: string, status: Promo['status']): Promo | null {
    return this.updatePromo(id, { status });
  }

  /**
   * Check if promo is expired
   */
  static isPromoExpired(promo: Promo): boolean {
    const now = new Date();
    const endDate = new Date(promo.endDate);
    return endDate < now;
  }

  /**
   * Auto-expire promos (call this periodically)
   */
  static autoExpirePromos(): void {
    const now = new Date();
    
    this.promos.forEach(promo => {
      const endDate = new Date(promo.endDate);
      if (endDate < now && promo.status === 'activa') {
        promo.status = 'expirada';
        promo.updatedAt = new Date().toISOString();
      }
    });
  }

  /**
   * Get promo statistics
   */
  static getPromoStats(): {
    total: number;
    activas: number;
    inactivas: number;
    expiradas: number;
    programadas: number;
  } {
    const now = new Date();
    
    return {
      total: this.promos.length,
      activas: this.promos.filter(p => p.status === 'activa' && new Date(p.endDate) >= now).length,
      inactivas: this.promos.filter(p => p.status === 'inactiva').length,
      expiradas: this.promos.filter(p => p.status === 'expirada' || (p.status === 'activa' && new Date(p.endDate) < now)).length,
      programadas: this.promos.filter(p => p.status === 'programada').length,
    };
  }
}
