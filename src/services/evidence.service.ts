import { Evidence } from '../types/compliance.types';

/**
 * Evidence Management Service
 * Handles compliance evidence uploads, validation, and storage
 */

export class EvidenceService {
  /**
   * Mock evidence data for demonstration
   */
  private static mockEvidences: Evidence[] = [
    {
      id: 'ev1',
      complianceId: 'c4',
      type: 'lista_asistencia',
      fileName: 'Lista_Asistencia_NOM-017.pdf',
      fileUrl: '#',
      uploadedBy: 'Ana Ríos',
      uploadedAt: '2025-10-15',
      description: 'Lista de asistencia firmada - 12 participantes',
      verified: true
    },
    {
      id: 'ev2',
      complianceId: 'c4',
      type: 'evaluacion',
      fileName: 'Evaluaciones_Finales_NOM-017.pdf',
      fileUrl: '#',
      uploadedBy: 'Ana Ríos',
      uploadedAt: '2025-10-16',
      description: 'Evaluaciones finales aprobadas',
      verified: true
    },
    {
      id: 'ev3',
      complianceId: 'c4',
      type: 'foto',
      fileName: 'Sesion_Practica_01.jpg',
      fileUrl: '#',
      uploadedBy: 'Instructor',
      uploadedAt: '2025-10-14',
      description: 'Fotografía de sesión práctica - uso de EPP',
      verified: false
    }
  ];

  /**
   * Get evidences for a specific compliance record
   */
  static getEvidencesByComplianceId(complianceId: string): Evidence[] {
    return this.mockEvidences.filter(ev => ev.complianceId === complianceId);
  }

  /**
   * Add new evidence
   */
  static addEvidence(evidence: Omit<Evidence, 'id'>): Evidence {
    const newEvidence: Evidence = {
      ...evidence,
      id: `ev${this.mockEvidences.length + 1}`
    };
    this.mockEvidences.push(newEvidence);
    return newEvidence;
  }

  /**
   * Verify evidence
   */
  static verifyEvidence(evidenceId: string): boolean {
    const evidence = this.mockEvidences.find(ev => ev.id === evidenceId);
    if (evidence) {
      evidence.verified = true;
      return true;
    }
    return false;
  }

  /**
   * Get evidence type label in Spanish
   */
  static getEvidenceTypeLabel(type: Evidence['type']): string {
    const labels: Record<Evidence['type'], string> = {
      documento: 'Documento',
      foto: 'Fotografía',
      certificado: 'Certificado',
      lista_asistencia: 'Lista de Asistencia',
      evaluacion: 'Evaluación'
    };
    return labels[type] || type;
  }

  /**
   * Get evidence type icon
   */
  static getEvidenceTypeIcon(type: Evidence['type']): string {
    const icons: Record<Evidence['type'], string> = {
      documento: '📄',
      foto: '📷',
      certificado: '🏆',
      lista_asistencia: '✅',
      evaluacion: '📝'
    };
    return icons[type] || '📎';
  }

  /**
   * Validate file upload
   */
  static validateFile(file: File): { valid: boolean; error?: string } {
    const maxSize = 10 * 1024 * 1024; // 10MB
    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/jpg',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];

    if (file.size > maxSize) {
      return { valid: false, error: 'El archivo no debe superar 10MB' };
    }

    if (!allowedTypes.includes(file.type)) {
      return { valid: false, error: 'Tipo de archivo no permitido. Solo PDF, imágenes y documentos Word' };
    }

    return { valid: true };
  }

  /**
   * Calculate completion percentage based on evidence
   */
  static calculateCompletionPercentage(complianceId: string): number {
    const evidences = this.getEvidencesByComplianceId(complianceId);
    
    const requiredTypes: Evidence['type'][] = [
      'lista_asistencia',
      'evaluacion',
      'certificado'
    ];

    const uploadedTypes = new Set(evidences.map(ev => ev.type));
    const completed = requiredTypes.filter(type => uploadedTypes.has(type)).length;
    
    return Math.round((completed / requiredTypes.length) * 100);
  }
}
