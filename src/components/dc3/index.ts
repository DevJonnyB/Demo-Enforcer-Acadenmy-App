/**
 * DC-3 System - Punto de entrada principal
 * Sistema completo STPS 2024 + CONOCER
 */

// Componentes principales
export { FormularioDC3Completo } from './FormularioDC3Completo';
export { GeneradorDC3Wizard } from './GeneradorDC3Wizard';

// Tabs individuales
export { TrabajadorTab } from './tabs/TrabajadorTab';
export { EmpresaTab } from './tabs/EmpresaTab';
export { ProgramaTab } from './tabs/ProgramaTab';
export { InstructorTab } from './tabs/InstructorTab';
export { FirmasTab } from './tabs/FirmasTab';

// Generador PDF completo
export { DC3PDFGeneratorCompleto } from './utils/pdfGeneratorCompleto';

// Tipos
export type {
  DC3FormData,
  DC3FormDataLegacy,
  CatalogoOcupacion,
  AreaTematica,
  EstandarCompetencia,
  EntidadFederativa,
  Municipio,
  ValidationError
} from './types';

// Catálogos oficiales
export {
  AREAS_TEMATICAS,
  OCUPACIONES_PETROLERAS,
  ESTANDARES_COMPETENCIA,
  ENTIDADES_FEDERATIVAS,
  MODALIDADES,
  TIPOS_EVENTO,
  NIVELES_ESCOLARIDAD,
  TAMANOS_EMPRESA,
  RESULTADOS_EVALUACION,
  buscarOcupacion,
  buscarAreaTematica,
  validarCURP as validarCURPCatalogo,
  validarRFC as validarRFCCatalogo,
  generarFolio as generarFolioCatalogo
} from './data/catalogos';

// Validaciones STPS/CONOCER
export {
  validarCURP,
  validarRFC,
  validarCodigoPostal,
  validarConsistenciaFechas,
  validarFechaNacimiento,
  validarCodigoCNO,
  validarEstandarCONOCER,
  validarFormularioCompleto,
  validarSeccion,
  trabajadorSchema,
  empresaSchema,
  programaSchema,
  instructorSchema
} from './validaciones';
