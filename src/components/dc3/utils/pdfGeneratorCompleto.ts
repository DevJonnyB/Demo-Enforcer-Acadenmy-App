/**
 * Generador de PDF DC-3 - Versión Completa STPS 2024
 * Incluye todos los campos requeridos según normativa oficial
 */

import jsPDF from 'jspdf';
import QRCode from 'qrcode';
import type { DC3FormData } from '../types';

export class DC3PDFGeneratorCompleto {
  private doc: jsPDF;
  private readonly pageWidth = 210; // A4 mm
  private readonly pageHeight = 297; // A4 mm
  private readonly margin = 12;
  private readonly contentWidth = this.pageWidth - (this.margin * 2);
  
  // Colores corporativos (como tuplas)
  private readonly colorPrimario: [number, number, number] = [224, 90, 42]; // #E05A2A
  private readonly colorNegro: [number, number, number] = [0, 0, 0];
  private readonly colorGris: [number, number, number] = [100, 100, 100];

  constructor() {
    this.doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });
  }

  /**
   * Generar folio único
   */
  static generarFolio(): string {
    const fecha = new Date();
    const año = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    const random = String(Math.floor(Math.random() * 10000)).padStart(4, '0');
    return `DC3-${año}${mes}${dia}-${random}`;
  }

  /**
   * Generar PDF completo con todos los campos
   */
  async generarPDF(data: DC3FormData): Promise<jsPDF> {
    let y = this.margin;

    // Página 1: Encabezado + Datos del Trabajador + Datos de la Empresa
    y = await this.dibujarEncabezado(y, data.folio);
    y = this.dibujarSeccionTrabajador(y, data);
    y = this.dibujarSeccionEmpresa(y, data);

    // Si no cabe, nueva página
    if (y > 220) {
      this.doc.addPage();
      y = this.margin;
    }

    // Datos del Programa
    y = this.dibujarSeccionPrograma(y, data);

    // Nueva página para firmas y declaración
    this.doc.addPage();
    y = this.margin;
    
    y = this.dibujarSeccionInstructor(y, data);
    y = this.dibujarSeccionAgenteCapacitador(y, data);
    y = this.dibujarDeclaracion(y, data);
    y = await this.dibujarSeccionFirmas(y, data);

    // QR Code y metadatos
    await this.agregarQRCode(data);
    this.configurarMetadatos(data);

    return this.doc;
  }

  /**
   * Encabezado oficial
   */
  private async dibujarEncabezado(y: number, folio: string): Promise<number> {
    // Recuadro con marca de agua
    this.doc.setFillColor(245, 245, 245);
    this.doc.rect(this.margin, y, this.contentWidth, 35, 'F');

    // Logo (placeholder)
    this.doc.setFillColor(...this.colorPrimario);
    this.doc.circle(this.margin + 10, y + 10, 8, 'F');

    // Título principal
    this.doc.setTextColor(...this.colorNegro);
    this.doc.setFontSize(18);
    this.doc.setFont('helvetica', 'bold');
    this.doc.text('FORMATO DC-3', this.pageWidth / 2, y + 10, { align: 'center' });
    
    this.doc.setFontSize(12);
    this.doc.text('CONSTANCIA DE COMPETENCIAS O', this.pageWidth / 2, y + 17, { align: 'center' });
    this.doc.text('HABILIDADES LABORALES', this.pageWidth / 2, y + 23, { align: 'center' });

    // Folio
    this.doc.setFontSize(9);
    this.doc.setFont('helvetica', 'normal');
    this.doc.text('Folio:', this.pageWidth - this.margin - 40, y + 10);
    this.doc.setFont('helvetica', 'bold');
    this.doc.setFontSize(10);
    this.doc.text(folio, this.pageWidth - this.margin - 40, y + 15);

    // Leyenda oficial
    this.doc.setFontSize(7);
    this.doc.setFont('helvetica', 'italic');
    this.doc.setTextColor(...this.colorGris);
    this.doc.text(
      'Formato oficial conforme a la Ley Federal del Trabajo - Art. 153-V',
      this.pageWidth / 2,
      y + 30,
      { align: 'center' }
    );

    return y + 40;
  }

  /**
   * I. DATOS DEL TRABAJADOR
   */
  private dibujarSeccionTrabajador(y: number, data: DC3FormData): number {
    // Título de sección
    y = this.dibujarTituloSeccion(y, 'I. DATOS DEL TRABAJADOR (PARTICIPANTE)');

    const t = data.trabajador;

    // Nombre completo
    y = this.dibujarCampo(y, 'Nombre completo (Apellido paterno, materno, nombre)', t.nombreCompleto);

    // Fila: CURP | Sexo | Fecha Nacimiento
    const col1 = this.margin;
    const col2 = this.margin + 80;
    const col3 = this.margin + 100;

    y = this.dibujarCampo(y, 'CURP', t.curp, col1, 75);
    this.dibujarCampo(y - 12, 'Sexo', t.sexo === 'H' ? 'Hombre' : 'Mujer', col2, 15);
    this.dibujarCampo(y - 12, 'Fecha de nacimiento', 
      `${t.fechaNacimiento.dia}/${t.fechaNacimiento.mes}/${t.fechaNacimiento.año}`, 
      col3, 40
    );

    // Domicilio completo
    y = this.dibujarCampo(y, 'Domicilio (Calle y número)', 
      `${t.domicilio.calle} ${t.domicilio.numero}`);
    
    y = this.dibujarCampo(y, 'Colonia', t.domicilio.colonia, col1, 60);
    this.dibujarCampo(y - 12, 'Código Postal', t.domicilio.codigoPostal, col1 + 65, 30);
    this.dibujarCampo(y - 12, 'Municipio', t.domicilio.municipio, col2 + 35, 50);

    y = this.dibujarCampo(y, 'Entidad federativa', t.domicilio.entidad, col1, 80);
    if (t.telefono) {
      this.dibujarCampo(y - 12, 'Teléfono', t.telefono, col1 + 85, 45);
    }

    y = this.dibujarCampo(y, 'Correo electrónico', t.email);

    // Datos laborales
    y = this.dibujarCampo(y, 'Escolaridad', 
      t.escolaridad.charAt(0).toUpperCase() + t.escolaridad.slice(1), col1, 60);
    this.dibujarCampo(y - 12, 'Ocupación específica (CNO)', t.ocupacionEspecifica, col1 + 65, 65);

    y = this.dibujarCampo(y, 'Puesto', t.puesto, col1, 80);
    this.dibujarCampo(y - 12, 'Área', t.area, col1 + 85, 45);

    y = this.dibujarCampo(y, 'Antigüedad en el puesto', t.antiguedad);

    return y + 5;
  }

  /**
   * II. DATOS DE LA EMPRESA
   */
  private dibujarSeccionEmpresa(y: number, data: DC3FormData): number {
    y = this.dibujarTituloSeccion(y, 'II. DATOS DE LA EMPRESA');

    const e = data.empresa;
    const col1 = this.margin;
    // const col2 = this.margin + 80;

    y = this.dibujarCampo(y, 'Razón social o denominación', e.razonSocial);
    
    y = this.dibujarCampo(y, 'RFC', e.rfc, col1, 45);
    this.dibujarCampo(y - 12, 'Registro patronal', e.registroPatronal, col1 + 50, 45);
    this.dibujarCampo(y - 12, 'Rama/Actividad', e.ramaActividad, col1 + 100, 40);

    y = this.dibujarCampo(y, 'Tamaño de empresa', 
      e.tamaño.charAt(0).toUpperCase() + e.tamaño.slice(1), col1, 50);
    this.dibujarCampo(y - 12, 'Número de trabajadores', e.numeroTrabajadores.toString(), col1 + 55, 30);

    y = this.dibujarCampo(y, 'Domicilio fiscal (Calle y número)', 
      `${e.domicilioFiscal.calle} ${e.domicilioFiscal.numero}`);
    
    y = this.dibujarCampo(y, 'Colonia', e.domicilioFiscal.colonia, col1, 60);
    this.dibujarCampo(y - 12, 'Código Postal', e.domicilioFiscal.codigoPostal, col1 + 65, 30);
    
    y = this.dibujarCampo(y, 'Municipio', e.domicilioFiscal.municipio, col1, 80);
    this.dibujarCampo(y - 12, 'Entidad', e.domicilioFiscal.entidad, col1 + 85, 45);

    y = this.dibujarCampo(y, 'Teléfono de la empresa', e.telefono);

    // Representante legal
    y = this.dibujarCampo(y, 'Representante legal', e.representanteLegal.nombre, col1, 90);
    this.dibujarCampo(y - 12, 'CURP', e.representanteLegal.curp, col1 + 95, 45);

    y = this.dibujarCampo(y, 'Puesto del representante', e.representanteLegal.puesto);

    return y + 5;
  }

  /**
   * III. DATOS DEL PROGRAMA DE CAPACITACIÓN
   */
  private dibujarSeccionPrograma(y: number, data: DC3FormData): number {
    if (y > 220) {
      this.doc.addPage();
      y = this.margin;
    }

    y = this.dibujarTituloSeccion(y, 'III. DATOS DEL PROGRAMA DE CAPACITACIÓN Y ADIESTRAMIENTO');

    const p = data.programa;
    const col1 = this.margin;

    y = this.dibujarCampo(y, 'Nombre del curso o actividad de capacitación', p.nombreCurso);
    
    y = this.dibujarCampo(y, 'Tipo de evento', 
      p.tipoEvento.charAt(0).toUpperCase() + p.tipoEvento.slice(1), col1, 60);
    this.dibujarCampo(y - 12, 'Área temática', p.areaTematica, col1 + 65, 65);

    y = this.dibujarCampo(y, 'Duración en horas', p.duracionHoras.toString(), col1, 40);
    this.dibujarCampo(y - 12, 'Modalidad', 
      p.modalidad.charAt(0).toUpperCase() + p.modalidad.slice(1), col1 + 45, 45);

    // Periodo de ejecución
    const inicio = p.periodoEjecucion.inicio;
    const fin = p.periodoEjecucion.fin;
    y = this.dibujarCampo(y, 'Periodo de ejecución - Inicio', 
      `${inicio.dia}/${inicio.mes}/${inicio.año}`, col1, 50);
    this.dibujarCampo(y - 12, 'Fin', 
      `${fin.dia}/${fin.mes}/${fin.año}`, col1 + 55, 50);

    y = this.dibujarCampo(y, 'Objetivo del curso', p.objetivoCurso);

    // Competencias desarrolladas
    y = this.dibujarCampo(y, 'Competencias desarrolladas', 
      p.competenciasDesarrolladas.join(', '));

    // Estándar de competencia (si aplica)
    if (p.estandarCompetencia) {
      const ec = p.estandarCompetencia;
      y = this.dibujarCampo(y, 'Estándar de Competencia (CONOCER)', ec.nombre, col1, 90);
      this.dibujarCampo(y - 12, 'Registro', ec.numeroRegistro, col1 + 95, 45);
      
      y = this.dibujarCampo(y, 'Área de competencia', ec.areaCompetencia, col1, 80);
      this.dibujarCampo(y - 12, 'Nivel', ec.nivelCompetencia.toString(), col1 + 85, 20);
    }

    // Evaluación
    const ev = p.evaluacion;
    y = this.dibujarCampo(y, 'Resultado de evaluación', ev.resultado, col1, 70);
    if (ev.calificacion !== undefined) {
      this.dibujarCampo(y - 12, 'Calificación', ev.calificacion.toString(), col1 + 75, 30);
    }
    this.dibujarCampo(y - 12, 'Fecha', ev.fechaEvaluacion, col1 + 110, 30);

    if (ev.instrumentosEvaluacion && ev.instrumentosEvaluacion.length > 0) {
      y = this.dibujarCampo(y, 'Instrumentos de evaluación', 
        ev.instrumentosEvaluacion.join(', '));
    }

    return y + 5;
  }

  /**
   * IV. DATOS DEL INSTRUCTOR
   */
  private dibujarSeccionInstructor(y: number, data: DC3FormData): number {
    y = this.dibujarTituloSeccion(y, 'IV. DATOS DEL INSTRUCTOR');

    const i = data.instructor;
    const col1 = this.margin;

    y = this.dibujarCampo(y, 'Nombre completo del instructor', i.nombreCompleto);
    
    y = this.dibujarCampo(y, 'CURP', i.curp, col1, 70);
    if (i.rfc) {
      this.dibujarCampo(y - 12, 'RFC', i.rfc, col1 + 75, 45);
    }
    if (i.numeroRegistro) {
      this.dibujarCampo(y - 12, 'Registro STPS', i.numeroRegistro, col1 + 125, 30);
    }

    y = this.dibujarCampo(y, 'Especialidad', i.especialidad, col1, 90);
    if (i.experienciaAños) {
      this.dibujarCampo(y - 12, 'Experiencia (años)', i.experienciaAños.toString(), col1 + 95, 35);
    }

    if (i.certificaciones.length > 0) {
      y = this.dibujarCampo(y, 'Certificaciones', i.certificaciones.join(', '));
    }

    return y + 5;
  }

  /**
   * V. DATOS DEL AGENTE CAPACITADOR
   */
  private dibujarSeccionAgenteCapacitador(y: number, data: DC3FormData): number {
    y = this.dibujarTituloSeccion(y, 'V. DATOS DEL AGENTE CAPACITADOR');

    const ac = data.agenteCapacitador;
    const col1 = this.margin;

    y = this.dibujarCampo(y, 'Nombre del agente capacitador', ac.nombre);
    
    y = this.dibujarCampo(y, 'Tipo', 
      ac.tipo.charAt(0).toUpperCase() + ac.tipo.slice(1), col1, 40);
    this.dibujarCampo(y - 12, 'Registro ante STPS', ac.registroSTPS, col1 + 45, 85);

    if (ac.vigenciaRegistro) {
      y = this.dibujarCampo(y, 'Vigencia del registro - Inicio', ac.vigenciaRegistro.inicio, col1, 60);
      this.dibujarCampo(y - 12, 'Fin', ac.vigenciaRegistro.fin, col1 + 65, 60);
    }

    return y + 5;
  }

  /**
   * Declaración bajo protesta
   */
  private dibujarDeclaracion(y: number, data: DC3FormData): number {
    y = this.dibujarTituloSeccion(y, 'DECLARACIÓN BAJO PROTESTA DE DECIR VERDAD');

    this.doc.setFontSize(8);
    this.doc.setFont('helvetica', 'normal');
    this.doc.setTextColor(...this.colorNegro);

    const texto = data.declaracion.texto || 
      'Manifiesto bajo protesta de decir verdad que los datos asentados en el presente formato son ciertos y que se cuenta con la documentación comprobatoria correspondiente.';

    const lines = this.doc.splitTextToSize(texto, this.contentWidth);
    this.doc.text(lines, this.margin, y);
    y += lines.length * 4 + 5;

    // Fecha de declaración
    this.doc.setFontSize(9);
    this.doc.setFont('helvetica', 'bold');
    this.doc.text(`Fecha: ${data.declaracion.fecha}`, this.margin, y);

    return y + 10;
  }

  /**
   * VI. FIRMAS
   */
  private async dibujarSeccionFirmas(y: number, data: DC3FormData): Promise<number> {
    y = this.dibujarTituloSeccion(y, 'VI. FIRMAS Y VALIDACIÓN');

    const firmas = data.firmas;
    const espacioFirma = 40;
    const col1 = this.margin;
    const col2 = this.margin + (this.contentWidth / 2);

    // Firma del trabajador
    if (firmas.trabajador) {
      y = await this.dibujarFirma(y, 'Firma del trabajador', firmas.trabajador, col1);
    } else {
      y = this.dibujarEspacioFirma(y, 'Firma del trabajador', col1);
    }

    // Firma del instructor
    const yInstructor = y - espacioFirma;
    if (firmas.instructor) {
      await this.dibujarFirma(yInstructor, 'Firma del instructor', firmas.instructor, col2);
    } else {
      this.dibujarEspacioFirma(yInstructor, 'Firma del instructor', col2);
    }

    y += 5;

    // Firma del representante legal
    if (firmas.representanteLegal) {
      y = await this.dibujarFirma(y, 'Firma del representante legal de la empresa', 
        firmas.representanteLegal, col1);
    } else {
      y = this.dibujarEspacioFirma(y, 'Firma del representante legal de la empresa', col1);
    }

    // Firma del representante de trabajadores (opcional)
    const yRepTrabajadores = y - espacioFirma;
    if (firmas.representanteTrabajadores) {
      await this.dibujarFirma(yRepTrabajadores, 'Firma del representante de trabajadores', 
        firmas.representanteTrabajadores, col2);
    } else {
      this.dibujarEspacioFirma(yRepTrabajadores, 'Firma del representante de trabajadores', col2);
    }

    return y + 5;
  }

  /**
   * Dibujar título de sección
   */
  private dibujarTituloSeccion(y: number, titulo: string): number {
    this.doc.setFillColor(...this.colorPrimario);
    this.doc.rect(this.margin, y, this.contentWidth, 7, 'F');
    
    this.doc.setTextColor(255, 255, 255);
    this.doc.setFontSize(9);
    this.doc.setFont('helvetica', 'bold');
    this.doc.text(titulo, this.margin + 2, y + 5);

    return y + 10;
  }

  /**
   * Dibujar campo individual
   */
  private dibujarCampo(
    y: number, 
    label: string, 
    valor: string, 
    x: number = this.margin, 
    width: number = this.contentWidth
  ): number {
    this.doc.setFontSize(7);
    this.doc.setFont('helvetica', 'normal');
    this.doc.setTextColor(...this.colorGris);
    this.doc.text(label, x, y);

    this.doc.setFontSize(9);
    this.doc.setFont('helvetica', 'bold');
    this.doc.setTextColor(...this.colorNegro);
    this.doc.text(valor || 'N/A', x, y + 4);

    // Línea inferior
    this.doc.setDrawColor(200, 200, 200);
    this.doc.setLineWidth(0.1);
    this.doc.line(x, y + 5, x + width, y + 5);

    return y + 12;
  }

  /**
   * Dibujar espacio para firma
   */
  private dibujarEspacioFirma(y: number, label: string, x: number): number {
    this.doc.setDrawColor(...this.colorGris);
    this.doc.setLineWidth(0.3);
    this.doc.line(x, y + 30, x + 70, y + 30);
    
    this.doc.setFontSize(8);
    this.doc.setFont('helvetica', 'italic');
    this.doc.setTextColor(...this.colorGris);
    this.doc.text(label, x, y + 35);

    return y + 40;
  }

  /**
   * Dibujar firma con imagen
   */
  private async dibujarFirma(
    y: number, 
    label: string, 
    firma: any, 
    x: number
  ): Promise<number> {
    if (firma.data) {
      try {
        this.doc.addImage(firma.data, 'PNG', x, y, 60, 25);
      } catch (error) {
        console.error('Error al cargar firma:', error);
      }
    }

    this.doc.setDrawColor(...this.colorGris);
    this.doc.setLineWidth(0.3);
    this.doc.line(x, y + 30, x + 70, y + 30);
    
    this.doc.setFontSize(8);
    this.doc.setFont('helvetica', 'italic');
    this.doc.setTextColor(...this.colorGris);
    this.doc.text(label, x, y + 35);
    
    if (firma.nombre) {
      this.doc.setFont('helvetica', 'bold');
      this.doc.setTextColor(...this.colorNegro);
      this.doc.text(firma.nombre, x, y + 40);
    }

    return y + 45;
  }

  /**
   * Agregar código QR de verificación
   */
  private async agregarQRCode(data: DC3FormData): Promise<void> {
    const url = `https://enforcer.academy/verify/dc3/${data.folio}`;
    
    try {
      const qrDataUrl = await QRCode.toDataURL(url, {
        width: 400,
        margin: 1,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });

      this.doc.addImage(qrDataUrl, 'PNG', this.pageWidth - 35, this.pageHeight - 35, 25, 25);
      
      this.doc.setFontSize(6);
      this.doc.setFont('helvetica', 'normal');
      this.doc.setTextColor(...this.colorGris);
      this.doc.text('Verificar autenticidad', this.pageWidth - 22.5, this.pageHeight - 8, { align: 'center' });
    } catch (error) {
      console.error('Error generando QR:', error);
    }
  }

  /**
   * Configurar metadatos del PDF
   */
  private configurarMetadatos(data: DC3FormData): void {
    this.doc.setProperties({
      title: `DC-3 ${data.trabajador.nombreCompleto}`,
      subject: 'Constancia de Competencias o Habilidades Laborales',
      author: 'Enforcer Academy',
      keywords: `DC-3, ${data.programa.nombreCurso}, STPS, Capacitación`,
      creator: 'Enforcer Academy DC-3 Generator'
    });
  }

  /**
   * Descargar PDF
   */
  descargar(nombreArchivo?: string): void {
    const fileName = nombreArchivo || `DC-3_${Date.now()}.pdf`;
    this.doc.save(fileName);
  }

  /**
   * Obtener blob del PDF
   */
  obtenerBlob(): Blob {
    return this.doc.output('blob');
  }

  /**
   * Obtener URL del PDF para vista previa
   */
  obtenerDataURL(): string {
    return this.doc.output('dataurlstring');
  }
}
