import { DC3Data } from '../types/compliance.types';

/**
 * DC-3 Generator Service
 * Generates official DC-3 certificates based on exact STPS format
 * Updated to match official hierarchy from Captura 1
 */

export class DC3Generator {
  /**
   * Generate DC-3 certificate HTML with exact official format
   */
  static generateDC3HTML(data: DC3Data): string {
    const currentDate = new Date().toLocaleDateString('es-MX', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    // Generate character boxes for CURP (18 characters)
    const curpBoxes = data.curp
      .padEnd(18, ' ')
      .split('')
      .map(char => `<div class="char-box">${char === ' ' ? '&nbsp;' : char}</div>`)
      .join('');

    // Generate character boxes for RFC (12-13 characters)
    const rfcBoxes = data.rfc
      .padEnd(13, ' ')
      .split('')
      .map(char => `<div class="char-box">${char === ' ' ? '&nbsp;' : char}</div>`)
      .join('');

    return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>DC-3 - ${data.nombreCompleto}</title>
  <style>
    @page {
      size: letter;
      margin: 0.5in;
    }
    
    * {
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Arial', 'Helvetica', sans-serif;
      font-size: 10pt;
      line-height: 1.3;
      color: #000;
      margin: 0;
      padding: 15px;
      background: #fff;
    }
    
    /* Header Section */
    .header-container {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 15px;
      padding-bottom: 10px;
      border-bottom: 2px solid #000;
    }
    
    .header-logo {
      flex: 1;
    }
    
    .header-title {
      flex: 2;
      text-align: center;
    }
    
    .header-title h1 {
      margin: 0;
      font-size: 14pt;
      font-weight: bold;
      text-transform: uppercase;
    }
    
    .header-title h2 {
      margin: 3px 0 0 0;
      font-size: 11pt;
      font-weight: normal;
    }
    
    .header-subtitle {
      margin: 5px 0 0 0;
      font-size: 9pt;
      color: #555;
      font-style: italic;
    }
    
    .header-seal {
      flex: 1;
      text-align: right;
      font-size: 8pt;
      color: #666;
    }
    
    /* Section Styles */
    .section {
      border: 2px solid #000;
      margin-bottom: 12px;
      page-break-inside: avoid;
      background: #fff;
    }
    
    .section-title {
      background: #000;
      color: #fff;
      padding: 6px 10px;
      font-weight: bold;
      font-size: 10pt;
      text-align: center;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .section-content {
      padding: 10px;
    }
    
    /* Field Styles */
    .field-row {
      display: flex;
      margin-bottom: 8px;
      align-items: flex-start;
    }
    
    .field-label {
      font-weight: bold;
      font-size: 8pt;
      min-width: 180px;
      padding-right: 8px;
      line-height: 1.4;
    }
    
    .field-value {
      flex: 1;
      border-bottom: 1px solid #000;
      padding: 2px 5px;
      min-height: 20px;
      font-size: 10pt;
      font-weight: 500;
    }
    
    .field-value.no-border {
      border-bottom: none;
    }
    
    /* Grid Layouts */
    .grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-bottom: 8px;
    }
    
    /* Character Boxes (CURP/RFC) */
    .char-boxes {
      display: flex;
      gap: 2px;
      margin-top: 3px;
    }
    
    .char-box {
      width: 18px;
      height: 22px;
      border: 1px solid #000;
      text-align: center;
      line-height: 22px;
      font-weight: bold;
      font-size: 11pt;
      background: #f9f9f9;
    }
    
    /* Date Boxes */
    .date-group {
      display: flex;
      gap: 8px;
      align-items: center;
      margin-top: 5px;
    }
    
    .date-label {
      font-size: 8pt;
      font-weight: bold;
      min-width: 30px;
    }
    
    .date-boxes {
      display: flex;
      gap: 2px;
    }
    
    .date-box {
      width: 22px;
      height: 26px;
      border: 1px solid #000;
      text-align: center;
      line-height: 26px;
      font-weight: bold;
      font-size: 11pt;
      background: #f9f9f9;
    }
    
    /* Signature Section */
    .signatures {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 15px;
      margin-top: 20px;
    }
    
    .signature-box {
      text-align: center;
    }
    
    .signature-line {
      border-top: 2px solid #000;
      padding-top: 50px;
      margin-top: 5px;
    }
    
    .signature-label {
      font-size: 8pt;
      font-weight: bold;
      margin-top: 8px;
      line-height: 1.3;
    }
    
    .signature-name {
      font-size: 9pt;
      margin-top: 5px;
      min-height: 18px;
    }
    
    /* Declaration Box */
    .declaration {
      text-align: center;
      font-size: 9pt;
      padding: 12px;
      border: 1px solid #000;
      background: #f5f5f5;
      margin-bottom: 15px;
      font-weight: 500;
      line-height: 1.5;
    }
    
    /* Instructions */
    .instructions {
      margin-top: 15px;
      font-size: 7pt;
      border-top: 1px dashed #999;
      padding-top: 10px;
      line-height: 1.4;
    }
    
    .instructions h3 {
      font-size: 8pt;
      font-weight: bold;
      margin: 0 0 8px 0;
      text-transform: uppercase;
    }
    
    .instructions ol {
      margin: 5px 0;
      padding-left: 18px;
    }
    
    .instructions li {
      margin-bottom: 4px;
    }
    
    /* Footer */
    .footer {
      text-align: right;
      font-size: 8pt;
      margin-top: 15px;
      font-weight: bold;
    }
    
    .metadata {
      text-align: center;
      font-size: 8pt;
      color: #666;
      margin-top: 15px;
      padding-top: 10px;
      border-top: 1px solid #ddd;
    }
    
    /* Print Styles */
    @media print {
      body {
        padding: 0;
      }
      
      .no-print {
        display: none !important;
      }
      
      .section {
        page-break-inside: avoid;
      }
    }
    
    /* Button */
    .print-button {
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 12px 24px;
      background: linear-gradient(135deg, #E05A2A 0%, #D9534F 100%);
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 14px;
      font-weight: bold;
      cursor: pointer;
      box-shadow: 0 4px 6px rgba(0,0,0,0.1);
      z-index: 1000;
    }
    
    .print-button:hover {
      background: linear-gradient(135deg, #C04A1A 0%, #C9433F 100%);
    }
  </style>
</head>
<body>
  <!-- Print Button -->
  <button onclick="window.print()" class="print-button no-print">
    🖨️ Imprimir DC-3
  </button>

  <!-- 1️⃣ HEADER -->
  <div class="header-container">
    <div class="header-logo">
      <strong>ENFORCER ACADEMY</strong><br>
      <span style="font-size: 8pt;">Profesionales en consultoría</span>
    </div>
    
    <div class="header-title">
      <h1>Formato DC-3</h1>
      <h2>Constancia de Competencia o Habilidades Laborales</h2>
      <p class="header-subtitle">Secretaría del Trabajo y Previsión Social (STPS)</p>
    </div>
    
    <div class="header-seal">
      <strong>Folio:</strong><br>
      ${data.folioInterno}<br>
      <span style="font-size: 7pt;">Válido oficialmente</span>
    </div>
  </div>

  <!-- 2️⃣ DATOS DEL TRABAJADOR -->
  <div class="section">
    <div class="section-title">DATOS DEL TRABAJADOR</div>
    <div class="section-content">
      <div class="field-row">
        <span class="field-label">Nombre (Anotar apellido paterno, apellido materno y nombre(s)):</span>
        <div class="field-value">${data.nombreCompleto.toUpperCase()}</div>
      </div>
      
      <div class="field-row">
        <span class="field-label">Clave Única de Registro de Población:</span>
        <div class="field-value no-border">
          <div class="char-boxes">
            ${curpBoxes}
          </div>
        </div>
      </div>
      
      <div class="grid-2">
        <div class="field-row">
          <span class="field-label">Ocupación específica (Catálogo Nacional de Ocupaciones) 04.6:</span>
          <div class="field-value">${data.ocupacionEspecifica}</div>
        </div>
        
        <div class="field-row">
          <span class="field-label">Puesto:</span>
          <div class="field-value">${data.puesto}</div>
        </div>
      </div>
    </div>
  </div>

  <!-- 3️⃣ DATOS DE LA EMPRESA -->
  <div class="section">
    <div class="section-title">DATOS DE LA EMPRESA</div>
    <div class="section-content">
      <div class="field-row">
        <span class="field-label">Nombre o razón social (En caso de persona física, anotar apellido paterno, apellido materno y nombre(s)):</span>
        <div class="field-value">${data.nombreEmpresa.toUpperCase()}</div>
      </div>
      
      <div class="field-row">
        <span class="field-label">Registro Federal de Contribuyentes con homoclave (SHCP):</span>
        <div class="field-value no-border">
          <div class="char-boxes">
            ${rfcBoxes}
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- 4️⃣ DATOS DEL PROGRAMA DE CAPACITACIÓN Y ADIESTRAMIENTO -->
  <div class="section">
    <div class="section-title">DATOS DEL PROGRAMA DE CAPACITACIÓN Y ADIESTRAMIENTO</div>
    <div class="section-content">
      <div class="field-row">
        <span class="field-label">Nombre del curso:</span>
        <div class="field-value">${data.nombreCurso}</div>
      </div>
      
      <div class="grid-2">
        <div class="field-row">
          <span class="field-label">Duración en horas:</span>
          <div class="field-value">${data.duracionHoras} horas</div>
        </div>
        
        <div class="field-row">
          <span class="field-label">Área temática del curso 2/:</span>
          <div class="field-value">${data.areaTematica}</div>
        </div>
      </div>
      
      <div class="field-row">
        <span class="field-label">Período de ejecución De:</span>
        <div class="field-value no-border">
          <div class="date-group">
            <span class="date-label">Año</span>
            <div class="date-boxes">
              ${data.periodoEjecucion.inicio.año.toString().split('').map(d => 
                `<div class="date-box">${d}</div>`).join('')}
            </div>
            
            <span class="date-label">Mes</span>
            <div class="date-boxes">
              ${data.periodoEjecucion.inicio.mes.toString().padStart(2, '0').split('').map(d => 
                `<div class="date-box">${d}</div>`).join('')}
            </div>
            
            <span class="date-label">Día</span>
            <div class="date-boxes">
              ${data.periodoEjecucion.inicio.dia.toString().padStart(2, '0').split('').map(d => 
                `<div class="date-box">${d}</div>`).join('')}
            </div>
            
            <span style="margin: 0 8px; font-weight: bold;">a</span>
            
            <span class="date-label">Año</span>
            <div class="date-boxes">
              ${data.periodoEjecucion.fin.año.toString().split('').map(d => 
                `<div class="date-box">${d}</div>`).join('')}
            </div>
            
            <span class="date-label">Mes</span>
            <div class="date-boxes">
              ${data.periodoEjecucion.fin.mes.toString().padStart(2, '0').split('').map(d => 
                `<div class="date-box">${d}</div>`).join('')}
            </div>
            
            <span class="date-label">Día</span>
            <div class="date-boxes">
              ${data.periodoEjecucion.fin.dia.toString().padStart(2, '0').split('').map(d => 
                `<div class="date-box">${d}</div>`).join('')}
            </div>
          </div>
        </div>
      </div>
      
      <div class="field-row">
        <span class="field-label">Nombre del Agente capacitador o STPS3/:</span>
        <div class="field-value">${data.nombreAgenteCapacitador}</div>
      </div>
    </div>
  </div>

  <!-- 5️⃣ DECLARACIÓN Y FIRMAS -->
  <div class="section">
    <div class="section-content">
      <div class="declaration">
        Los datos se asientan en esta constancia bajo protesta de decir verdad, 
        apercibidos de la responsabilidad en que incurre todo aquel que no se conduce con verdad.
      </div>
      
      <div class="signatures">
        <div class="signature-box">
          <div class="signature-line"></div>
          <div class="signature-label">Instructor/a tutor</div>
          <div class="signature-name">${data.nombreAgenteCapacitador}</div>
          <div class="signature-label" style="margin-top: 10px;">Nombre y firma</div>
        </div>
        
        <div class="signature-box">
          <div class="signature-line"></div>
          <div class="signature-label">Patrón o representante<br>Legal 4/</div>
          <div class="signature-name">&nbsp;</div>
          <div class="signature-label" style="margin-top: 10px;">Nombre y firma</div>
        </div>
        
        <div class="signature-box">
          <div class="signature-line"></div>
          <div class="signature-label">Representante de los<br>trabajadores 5/</div>
          <div class="signature-name">&nbsp;</div>
          <div class="signature-label" style="margin-top: 10px;">Nombre y firma</div>
        </div>
      </div>
    </div>
  </div>

  <!-- 6️⃣ INSTRUCCIONES -->
  <div class="instructions">
    <h3>INSTRUCCIONES</h3>
    <ol>
      <li>Llenar a máquina o con letra de molde.</li>
      <li>Deberá entregarse al trabajador dentro de los veinte días hábiles siguientes al término del curso de capacitación aprobado.</li>
      <li>1.Las áreas y subáreas ocupacionales del Catálogo Nacional de Ocupaciones se encuentran disponibles en el reverso de este formato y en la página www.stps.gob.mx</li>
      <li>2.Las áreas temáticas de los cursos se encuentran disponibles en el reverso de este formato y en la página www.stps.gob.mx</li>
      <li>3.Cursos impartidos por el área competente de la Secretaría del trabajo y previsión Social.</li>
      <li>4.Para empresas de 51 trabajadores. Para empresas con más de 50 trabajadores: firmarále el representante del patrón ante la Comisión mixta de capacitación, adiestramiento y productividad.</li>
      <li>5.Sólo para empresas con más de 50 trabajadores</li>
      <li>*Dato no obligatorio</li>
    </ol>
  </div>

  <div class="footer">
    DC-3 ANVERSO
  </div>

  <!-- Metadata -->
  <div class="metadata no-print">
    <strong>Información del Certificado</strong><br>
    Folio Interno: ${data.folioInterno} | 
    Fecha de Emisión: ${currentDate} | 
    Status: ${data.status.toUpperCase()} |
    Generado por: Enforcer Academy
  </div>
</body>
</html>`;
  }

  /**
   * Generate unique folio number
   */
  static generateFolio(prefix: string = 'EA-DC3'): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `${prefix}-${timestamp}-${random.toString().padStart(3, '0')}`;
  }

  /**
   * Validate DC-3 data before generation
   */
  static validateDC3Data(data: Partial<DC3Data>): {
    valid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    // Validate required fields
    if (!data.nombreCompleto || data.nombreCompleto.trim().length === 0) {
      errors.push('El nombre completo del trabajador es requerido');
    }

    if (!data.curp || data.curp.length !== 18) {
      errors.push('La CURP debe tener exactamente 18 caracteres');
    }

    if (!data.puesto || data.puesto.trim().length === 0) {
      errors.push('El puesto es requerido');
    }

    if (!data.ocupacionEspecifica || data.ocupacionEspecifica.trim().length === 0) {
      errors.push('La ocupación específica es requerida');
    }

    if (!data.nombreEmpresa || data.nombreEmpresa.trim().length === 0) {
      errors.push('El nombre de la empresa es requerido');
    }

    if (!data.rfc || (data.rfc.length !== 12 && data.rfc.length !== 13)) {
      errors.push('El RFC debe tener 12 o 13 caracteres');
    }

    if (!data.nombreCurso || data.nombreCurso.trim().length === 0) {
      errors.push('El nombre del curso es requerido');
    }

    if (!data.duracionHoras || data.duracionHoras < 1) {
      errors.push('La duración en horas debe ser mayor a 0');
    }

    if (!data.areaTematica || data.areaTematica.trim().length === 0) {
      errors.push('El área temática es requerida');
    }

    if (!data.nombreAgenteCapacitador || data.nombreAgenteCapacitador.trim().length === 0) {
      errors.push('El nombre del agente capacitador es requerido');
    }

    // Validate dates
    if (!data.periodoEjecucion) {
      errors.push('El período de ejecución es requerido');
    } else {
      const { inicio, fin } = data.periodoEjecucion;

      if (!inicio || !fin) {
        errors.push('Las fechas de inicio y fin son requeridas');
      } else {
        const inicioDate = new Date(inicio.año, inicio.mes - 1, inicio.dia);
        const finDate = new Date(fin.año, fin.mes - 1, fin.dia);

        if (inicioDate > finDate) {
          errors.push('La fecha de inicio no puede ser posterior a la fecha de fin');
        }
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Preview DC-3 in new window
   */
  static previewDC3(data: DC3Data): void {
    const html = this.generateDC3HTML(data);
    const previewWindow = window.open('', '_blank');

    if (previewWindow) {
      previewWindow.document.write(html);
      previewWindow.document.close();
    } else {
      alert('Por favor, habilita las ventanas emergentes para previsualizar el DC-3');
    }
  }

  /**
   * Download DC-3 as HTML file
   */
  static downloadDC3(data: DC3Data): void {
    const html = this.generateDC3HTML(data);
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `DC3-${data.nombreCompleto.replace(/\s+/g, '_')}-${data.folioInterno}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}
