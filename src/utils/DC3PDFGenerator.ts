/**
 * Wrapper para DC3PDFGenerator
 * Provee métodos estáticos para generar PDFs DC-3
 */

import { DC3PDFGeneratorCompleto as DC3Generator } from '../components/dc3/utils/pdfGeneratorCompleto';
import type { DC3FormData } from '../components/dc3/types';

// Note: This wrapper currently expects the new nested DC3FormData structure
// from FormularioDC3Completo. The pdfGeneratorCompleto handles the conversion internally.

export class DC3PDFGenerator {
  /**
   * Generar folio único
   */
  static generarFolio(): string {
    return DC3Generator.generarFolio();
  }

  /**
   * Generar y descargar PDF directamente desde datos
   */
  static async generarPDF(data: Partial<DC3FormData>): Promise<void> {
    try {
      // Crear instancia del generador
      const generator = new DC3Generator();

      // Asegurar que data tiene todos los campos requeridos con defaults
      // Note: pdfGeneratorCompleto expects nested DC3FormData structure
      const completeData: DC3FormData = data as DC3FormData;

      // Generar PDF
      await generator.generarPDF(completeData);

      // Descargar
      const fileName = `DC-3_${completeData.trabajador?.nombreCompleto?.replace(/\s+/g, '_') || 'documento'}_${Date.now()}.pdf`;
      generator.descargar(fileName);

    } catch (error) {
      console.error('Error generando PDF DC-3:', error);
      throw new Error('No se pudo generar el PDF. Por favor, intenta nuevamente.');
    }
  }

  /**
   * Obtener blob del PDF para guardar en servidor o enviar por email
   */
  static async obtenerBlob(data: Partial<DC3FormData>): Promise<Blob> {
    const generator = new DC3Generator();

    const completeData: DC3FormData = data as DC3FormData;

    await generator.generarPDF(completeData);
    return generator.obtenerBlob();
  }
}
