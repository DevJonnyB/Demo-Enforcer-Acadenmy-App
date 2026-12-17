// ====================================================================
// ENFORCER ACADEMY - Quiz Questions Data
// Preguntas de evaluación diagnóstica por categoría de curso
// ====================================================================

import { QuizQuestion } from '../features/guest/components/PrePaymentQuiz';

export const quizQuestionsByCategory: Record<string, QuizQuestion[]> = {
  "Geología y Geoquímica": [
    {
      id: 1,
      question: "¿Qué es una trampa estratigráfica en geología petrolera?",
      options: [
        "Una estructura donde el petróleo queda atrapado por cambios laterales en la porosidad o permeabilidad",
        "Un tipo de roca metamórfica que contiene hidrocarburos",
        "Una falla geológica que impide el flujo de agua",
        "Una capa de sal que sella un yacimiento"
      ],
      correctAnswer: 0,
      explanation: "Las trampas estratigráficas se forman por cambios laterales en las propiedades de las rocas, como porosidad y permeabilidad."
    },
    {
      id: 2,
      question: "¿Cuál es la roca madre más común para la generación de petróleo?",
      options: [
        "Arenisca",
        "Caliza",
        "Lutita rica en materia orgánica",
        "Granito"
      ],
      correctAnswer: 2,
      explanation: "Las lutitas ricas en materia orgánica son las rocas generadoras más comunes de hidrocarburos."
    },
    {
      id: 3,
      question: "¿Qué propiedad de una roca determina su capacidad de almacenar fluidos?",
      options: [
        "Permeabilidad",
        "Porosidad",
        "Densidad",
        "Dureza"
      ],
      correctAnswer: 1,
      explanation: "La porosidad es la propiedad que determina la capacidad de almacenamiento de fluidos en una roca."
    },
    {
      id: 4,
      question: "¿Qué es la ventana de petróleo en el contexto de la madurez térmica?",
      options: [
        "El rango de profundidad donde se genera petróleo",
        "El rango de temperatura (60-120°C) donde se genera petróleo",
        "El período geológico de formación del petróleo",
        "La zona de fracturamiento de la roca"
      ],
      correctAnswer: 1,
      explanation: "La ventana de petróleo es el rango de temperatura entre 60-120°C donde la materia orgánica se convierte en petróleo."
    },
    {
      id: 5,
      question: "¿Cuál es la principal diferencia entre petróleo y gas natural en términos de composición?",
      options: [
        "El color",
        "La longitud de las cadenas de hidrocarburos",
        "El contenido de agua",
        "La presión de yacimiento"
      ],
      correctAnswer: 1,
      explanation: "El petróleo tiene cadenas de hidrocarburos más largas (C5+) mientras que el gas natural tiene cadenas más cortas (C1-C4)."
    },
    {
      id: 6,
      question: "¿Qué tipo de cuenca sedimentaria es más propensa a contener hidrocarburos?",
      options: [
        "Cuenca glaciar",
        "Cuenca de rift",
        "Cuenca de margen pasivo",
        "Cuenca volcánica"
      ],
      correctAnswer: 2,
      explanation: "Las cuencas de margen pasivo son ideales por su subsidencia prolongada y acumulación de sedimentos orgánicos."
    },
    {
      id: 7,
      question: "¿Qué es el TOC (Total Organic Carbon) y por qué es importante?",
      options: [
        "El carbono total en el aire, importante para la combustión",
        "El contenido de carbono orgánico en roca, indicador de potencial generador",
        "El carbono inorgánico total en agua de formación",
        "La temperatura óptima de cocción del kerógeno"
      ],
      correctAnswer: 1,
      explanation: "El TOC mide el contenido de carbono orgánico en la roca y es clave para evaluar su potencial como roca madre."
    },
    {
      id: 8,
      question: "¿Cuál es la función de una roca sello en un sistema petrolero?",
      options: [
        "Generar hidrocarburos",
        "Almacenar hidrocarburos",
        "Impedir la migración vertical de hidrocarburos",
        "Permitir el flujo horizontal de fluidos"
      ],
      correctAnswer: 2,
      explanation: "La roca sello (generalmente lutitas o evaporitas) impide la migración vertical y mantiene los hidrocarburos atrapados."
    },
    {
      id: 9,
      question: "¿Qué representa el API gravity del petróleo?",
      options: [
        "La presión del yacimiento",
        "La densidad relativa del petróleo comparada con el agua",
        "La temperatura de ebullición",
        "El contenido de azufre"
      ],
      correctAnswer: 1,
      explanation: "El API gravity es una medida de densidad: valores altos indican petróleos más ligeros (menos densos)."
    },
    {
      id: 10,
      question: "¿Qué es la diagénesis en el contexto de formación de rocas?",
      options: [
        "El proceso de erosión de rocas",
        "La transformación de sedimentos en roca sólida",
        "La fusión de rocas por calor extremo",
        "La fracturación hidráulica de rocas"
      ],
      correctAnswer: 1,
      explanation: "La diagénesis es el conjunto de procesos físicos y químicos que transforman los sedimentos en rocas sedimentarias consolidadas."
    }
  ],
  
  "Registros y Petrofísica": [
    {
      id: 11,
      question: "¿Qué mide el registro de rayos gamma en un pozo?",
      options: [
        "La densidad de la roca",
        "La radioactividad natural de las formaciones",
        "La porosidad efectiva",
        "La saturación de agua"
      ],
      correctAnswer: 1,
      explanation: "El registro de rayos gamma mide la radioactividad natural, útil para identificar lutitas (alto gamma) y arenas (bajo gamma)."
    },
    {
      id: 12,
      question: "¿Qué representa la ecuación de Archie en petrofísica?",
      options: [
        "La relación entre porosidad y permeabilidad",
        "La relación entre resistividad y saturación de agua",
        "El cálculo de presión de poros",
        "La estimación de temperatura de fondo"
      ],
      correctAnswer: 1,
      explanation: "La ecuación de Archie relaciona la resistividad de la formación con la saturación de agua en la roca."
    },
    {
      id: 13,
      question: "¿Cuál es la diferencia entre porosidad total y porosidad efectiva?",
      options: [
        "No hay diferencia, son lo mismo",
        "La porosidad efectiva excluye poros no interconectados",
        "La porosidad total solo considera poros grandes",
        "La porosidad efectiva incluye fracturas"
      ],
      correctAnswer: 1,
      explanation: "La porosidad efectiva considera solo los poros interconectados que pueden almacenar y transmitir fluidos."
    },
    {
      id: 14,
      question: "¿Qué principio físico utiliza el registro sónico (sonic log)?",
      options: [
        "Absorción de neutrones",
        "Tiempo de tránsito de ondas acústicas",
        "Emisión de rayos gamma",
        "Conductividad eléctrica"
      ],
      correctAnswer: 1,
      explanation: "El registro sónico mide el tiempo que tarda una onda acústica en atravesar la formación, relacionado con porosidad y litología."
    },
    {
      id: 15,
      question: "¿Qué indica un alto valor de resistividad en una formación?",
      options: [
        "Alta saturación de agua salada",
        "Presencia probable de hidrocarburos",
        "Alta porosidad",
        "Alta permeabilidad"
      ],
      correctAnswer: 1,
      explanation: "Los hidrocarburos son no conductores, por lo que una alta resistividad generalmente indica su presencia."
    },
    {
      id: 16,
      question: "¿Qué es el factor de cementación (m) en la ley de Archie?",
      options: [
        "El tipo de cemento usado en el pozo",
        "Un exponente que caracteriza la tortuosidad de los poros",
        "La profundidad de la cementación",
        "El volumen de cemento por metro"
      ],
      correctAnswer: 1,
      explanation: "El factor de cementación (m) describe la geometría y tortuosidad del espacio poroso, típicamente entre 1.8-2.0 para arenas."
    },
    {
      id: 17,
      question: "¿Qué registro es más efectivo para determinar porosidad en formaciones carbonatadas?",
      options: [
        "Registro de rayos gamma",
        "Registro de densidad (RHOB)",
        "Registro de calibre",
        "Registro de potencial espontáneo"
      ],
      correctAnswer: 1,
      explanation: "El registro de densidad es particularmente efectivo en carbonatos donde los registros de neutrón pueden ser engañosos."
    },
    {
      id: 18,
      question: "¿Qué es la saturación residual de hidrocarburos (Sor)?",
      options: [
        "La saturación inicial de hidrocarburos",
        "El hidrocarburo que permanece atrapado después de la producción",
        "La saturación de agua congénita",
        "El punto de burbuja del petróleo"
      ],
      correctAnswer: 1,
      explanation: "Sor es la saturación de hidrocarburos que queda atrapada en los poros y no puede ser producida por métodos convencionales."
    },
    {
      id: 19,
      question: "¿Qué representa el término 'Sw' en cálculos petrofísicos?",
      options: [
        "Saturación de petróleo (oil saturation)",
        "Saturación de agua (water saturation)",
        "Salinidad del agua (water salinity)",
        "Presión de agua (water pressure)"
      ],
      correctAnswer: 1,
      explanation: "Sw es la saturación de agua, el porcentaje del espacio poroso ocupado por agua, fundamental para estimar hidrocarburos in-situ."
    },
    {
      id: 20,
      question: "¿Qué es el índice de resistividad (IR) y qué indica?",
      options: [
        "La resistencia del cable de registro",
        "La relación entre resistividad de zona virgen y zona invadida",
        "El índice de productividad del pozo",
        "La impedancia acústica de la formación"
      ],
      correctAnswer: 1,
      explanation: "El IR compara resistividades para identificar zonas con hidrocarburos móviles y evaluar invasión de filtrado de lodo."
    }
  ],

  "Perforación y Operaciones": [
    {
      id: 21,
      question: "¿Cuál es la función principal del lodo de perforación?",
      options: [
        "Solo enfriar la broca",
        "Controlar presión de formación, limpiar el pozo y estabilizar las paredes",
        "Lubricar únicamente",
        "Aumentar la velocidad de penetración"
      ],
      correctAnswer: 1,
      explanation: "El lodo tiene múltiples funciones: control de presión, limpieza, estabilización, enfriamiento y transporte de recortes."
    },
    {
      id: 22,
      question: "¿Qué es el kick en operaciones de perforación?",
      options: [
        "Un aumento repentino en la velocidad de penetración",
        "Una entrada no planeada de fluidos de formación al pozo",
        "Una falla en la bomba de lodo",
        "Un cambio de dirección del pozo"
      ],
      correctAnswer: 1,
      explanation: "Un kick ocurre cuando fluidos de formación entran al pozo debido a presión diferencial, es un evento de control de pozo crítico."
    },
    {
      id: 23,
      question: "¿Qué representa el WOB (Weight on Bit)?",
      options: [
        "El peso total de la sarta de perforación",
        "El peso aplicado sobre la broca para perforar",
        "El peso del lodo de perforación",
        "La capacidad de carga del equipo"
      ],
      correctAnswer: 1,
      explanation: "WOB es el peso efectivo aplicado sobre la broca, parámetro clave para optimizar la tasa de penetración."
    },
    {
      id: 24,
      question: "¿Qué es el BOP (Blowout Preventer)?",
      options: [
        "Un tipo de broca especial",
        "Un equipo de seguridad para cerrar el pozo en emergencias",
        "Una bomba de lodo de alta presión",
        "Un sensor de presión de fondo"
      ],
      correctAnswer: 1,
      explanation: "El BOP es un conjunto de válvulas de seguridad que permite cerrar el pozo y controlar presiones anormales o kicks."
    },
    {
      id: 25,
      question: "¿Qué tipo de broca es más adecuada para formaciones duras?",
      options: [
        "Broca de conos (roller cone)",
        "Broca PDC (Polycrystalline Diamond Compact)",
        "Broca de diamante natural",
        "Broca tricónica de insertos de tungsteno"
      ],
      correctAnswer: 3,
      explanation: "Las brocas tricónicas con insertos de tungsteno o diamante son ideales para formaciones duras y abrasivas."
    },
    {
      id: 26,
      question: "¿Qué es la circulación inversa en perforación?",
      options: [
        "Bombear lodo por el espacio anular y retorno por la sarta",
        "Cambiar la dirección de perforación",
        "Rotar la sarta en sentido contrario",
        "Cerrar las bombas de lodo"
      ],
      correctAnswer: 0,
      explanation: "En circulación inversa, el lodo se bombea por el anular y regresa por dentro de la tubería, contrario a lo convencional."
    },
    {
      id: 27,
      question: "¿Qué indica un torque excesivo durante la perforación?",
      options: [
        "Buena limpieza del pozo",
        "Posible pega diferencial o acumulación de recortes",
        "Alta velocidad de penetración",
        "Lodo de densidad óptima"
      ],
      correctAnswer: 1,
      explanation: "El torque excesivo puede indicar pega diferencial, acumulación de recortes, o problemas con la geometría del pozo."
    },
    {
      id: 28,
      question: "¿Qué es el efecto de surgencia (swab) en operaciones de pozo?",
      options: [
        "Aumento de presión al bajar tubería rápidamente",
        "Reducción de presión al sacar tubería rápidamente",
        "La vibración de la sarta de perforación",
        "El desgaste de la broca"
      ],
      correctAnswer: 1,
      explanation: "El swab es una reducción de presión causada por el movimiento ascendente rápido de la tubería, que puede inducir un kick."
    },
    {
      id: 29,
      question: "¿Cuál es el objetivo principal del mud logging?",
      options: [
        "Solo medir la densidad del lodo",
        "Monitorear parámetros de perforación y detectar hidrocarburos en tiempo real",
        "Registrar la profundidad del pozo",
        "Controlar la velocidad de la bomba"
      ],
      correctAnswer: 1,
      explanation: "El mud logging monitorea parámetros de perforación, analiza recortes y detecta indicios de hidrocarburos para decisiones operativas."
    },
    {
      id: 30,
      question: "¿Qué es la presión de fractura de formación?",
      options: [
        "La presión necesaria para romper la broca",
        "La presión a la cual la formación se fractura y acepta fluido",
        "La presión del gas en el yacimiento",
        "La presión de las bombas de lodo"
      ],
      correctAnswer: 1,
      explanation: "Es la presión mínima necesaria para fracturar hidráulicamente la formación, límite superior para la densidad del lodo."
    }
  ],

  "Estratigrafía y Modelado": [
    {
      id: 31,
      question: "¿Qué es una secuencia estratigráfica?",
      options: [
        "Una capa individual de roca",
        "Un conjunto de estratos relacionados genéticamente limitados por discontinuidades",
        "La edad absoluta de una formación",
        "El espesor total de una cuenca"
      ],
      correctAnswer: 1,
      explanation: "Una secuencia estratigráfica es un paquete de estratos depositados durante un ciclo completo de cambio del nivel del mar."
    },
    {
      id: 32,
      question: "¿Qué representa una discordancia en el registro geológico?",
      options: [
        "Una zona de alta permeabilidad",
        "Una interrupción en la depositación representando tiempo no registrado",
        "Un cambio de color en la roca",
        "Una falla geológica activa"
      ],
      correctAnswer: 1,
      explanation: "Una discordancia es una superficie que representa un hiato en la depositación, con erosión o no depositación."
    },
    {
      id: 33,
      question: "¿Cuál es el objetivo principal del modelado geoestadístico?",
      options: [
        "Predecir el precio del petróleo",
        "Interpolar propiedades petrofísicas entre pozos considerando incertidumbre",
        "Calcular la edad de las rocas",
        "Medir la presión de yacimiento"
      ],
      correctAnswer: 1,
      explanation: "El modelado geoestadístico distribuye propiedades (porosidad, permeabilidad) en el modelo 3D considerando correlación espacial."
    },
    {
      id: 34,
      question: "¿Qué es el variograma en geoestadística?",
      options: [
        "Un tipo de roca sedimentaria",
        "Una función que describe la correlación espacial de una propiedad",
        "Un método de perforación direccional",
        "Un tipo de registro de pozo"
      ],
      correctAnswer: 1,
      explanation: "El variograma cuantifica cómo varía la similitud de una propiedad con la distancia, base del kriging."
    },
    {
      id: 35,
      question: "¿Qué representa el Systems Tract en estratigrafía secuencial?",
      options: [
        "El sistema de tubería del pozo",
        "Conjunto de depósitos formados durante una etapa del ciclo del nivel del mar",
        "La trayectoria del pozo horizontal",
        "El sistema de producción de petróleo"
      ],
      correctAnswer: 1,
      explanation: "Los Systems Tracts (LST, TST, HST) son conjuntos de depósitos asociados con diferentes etapas del cambio del nivel del mar."
    },
    {
      id: 36,
      question: "¿Qué es el upscaling en modelado de yacimientos?",
      options: [
        "Aumentar la producción del campo",
        "Aumentar el tamaño de las celdas del modelo para simulación",
        "Profundizar los pozos existentes",
        "Actualizar el software de modelado"
      ],
      correctAnswer: 1,
      explanation: "El upscaling es el proceso de promediar propiedades de un modelo geológico fino a celdas más grandes para simulación numérica."
    },
    {
      id: 37,
      question: "¿Cuál es la diferencia entre un modelo determinístico y uno estocástico?",
      options: [
        "No hay diferencia",
        "El determinístico da un resultado único, el estocástico genera múltiples realizaciones",
        "El determinístico es siempre más preciso",
        "El estocástico no usa datos de pozo"
      ],
      correctAnswer: 1,
      explanation: "Los modelos estocásticos generan múltiples escenarios equiprobables para cuantificar incertidumbre."
    },
    {
      id: 38,
      question: "¿Qué es el object-based modeling?",
      options: [
        "Modelar solo objetos geológicos grandes",
        "Técnica que modela cuerpos geológicos con formas y dimensiones definidas",
        "Modelado orientado a objetos en programación",
        "Simulación de objetos en el pozo"
      ],
      correctAnswer: 1,
      explanation: "El object-based modeling coloca cuerpos geológicos (canales, barras) con geometrías realistas en el modelo 3D."
    },
    {
      id: 39,
      question: "¿Qué representa el GRV (Gross Rock Volume) en modelado?",
      options: [
        "El volumen total de roca en el yacimiento sin considerar porosidad",
        "El volumen de petróleo recuperable",
        "El volumen de gas en condiciones estándar",
        "La gravedad de la roca"
      ],
      correctAnswer: 0,
      explanation: "GRV es el volumen total de roca del yacimiento, base para calcular volúmenes de hidrocarburos in-situ."
    },
    {
      id: 40,
      question: "¿Qué es la facies sedimentaria?",
      options: [
        "El color de la roca",
        "Unidad de roca con características distintivas que reflejan su ambiente deposicional",
        "El espesor de un estrato",
        "La edad de la formación"
      ],
      correctAnswer: 1,
      explanation: "Una facies es un cuerpo de roca con características específicas que indican su ambiente y proceso de depositación."
    }
  ],

  "Micropaleontología y Bioestratigrafía": [
    {
      id: 41,
      question: "¿Cuál es la principal aplicación de la bioestratigrafía en la industria petrolera?",
      options: [
        "Medir la temperatura del yacimiento",
        "Correlacionar y datar formaciones geológicas usando fósiles",
        "Determinar la densidad del petróleo",
        "Calcular la porosidad de la roca"
      ],
      correctAnswer: 1,
      explanation: "La bioestratigrafía usa fósiles índice para establecer edades relativas y correlacionar estratos entre pozos."
    },
    {
      id: 42,
      question: "¿Qué son los foraminíferos y por qué son importantes en exploración petrolera?",
      options: [
        "Bacterias que degradan petróleo",
        "Microorganismos marinos cuyas conchas fósiles ayudan en datación y correlación",
        "Compuestos químicos del petróleo",
        "Herramientas de perforación"
      ],
      correctAnswer: 1,
      explanation: "Los foraminíferos son protistas marinos con conchas preservables, excelentes indicadores bioestratigráficos."
    },
    {
      id: 43,
      question: "¿Qué es un fósil índice ideal?",
      options: [
        "Un fósil muy grande y visible",
        "Un fósil abundante, de amplia distribución geográfica y corto rango temporal",
        "Un fósil muy antiguo",
        "Un fósil que solo existe en tierra"
      ],
      correctAnswer: 1,
      explanation: "Un fósil índice ideal tiene amplia distribución geográfica, corta duración temporal y es fácilmente identificable."
    },
    {
      id: 44,
      question: "¿Qué información proporciona el análisis de palinomorfos (polen y esporas fósiles)?",
      options: [
        "La presión del yacimiento",
        "Edad relativa, ambiente deposicional y correlaciones estratigráficas",
        "El tipo de broca a usar",
        "La densidad del lodo de perforación"
      ],
      correctAnswer: 1,
      explanation: "Los palinomorfos son resistentes y abundantes, útiles para datación, paleoclima y ambiente deposicional."
    },
    {
      id: 45,
      question: "¿Qué son los nanofósiles calcáreos?",
      options: [
        "Fósiles muy antiguos",
        "Microorganismos marinos microscópicos con esqueletos de calcita",
        "Fósiles encontrados en cavernas",
        "Restos de plantas terrestres"
      ],
      correctAnswer: 1,
      explanation: "Los nanofósiles calcáreos (cocolitóforos) son algas marinas microscópicas, excelentes para bioestratigrafía marina."
    },
    {
      id: 46,
      question: "¿Qué es la zona bioestratigráfica?",
      options: [
        "Una zona de alta producción",
        "Intervalo estratigráfico definido por la presencia de ciertos fósiles",
        "Una zona de fracturamiento",
        "El área geográfica de un campo petrolero"
      ],
      correctAnswer: 1,
      explanation: "Una zona bioestratigráfica es un cuerpo de estratos caracterizado por un conjunto específico de fósiles."
    },
    {
      id: 47,
      question: "¿Cómo ayuda la micropaleontología en la perforación de pozos?",
      options: [
        "Aumenta la velocidad de perforación",
        "Identifica tops de formaciones en tiempo real y previene perforaciones más allá del objetivo",
        "Reduce el costo del lodo",
        "Mejora la estabilidad del pozo"
      ],
      correctAnswer: 1,
      explanation: "El análisis en tiempo real de microfósiles en recortes permite identificar formaciones y optimizar la perforación."
    },
    {
      id: 48,
      question: "¿Qué son los biofacies?",
      options: [
        "Tipos de brocas biológicas",
        "Asociaciones de fósiles que caracterizan un ambiente deposicional específico",
        "Fracturas biogénicas",
        "Bacterias del yacimiento"
      ],
      correctAnswer: 1,
      explanation: "Los biofacies son grupos de organismos fósiles indicativos de condiciones ambientales particulares (batimetría, salinidad)."
    },
    {
      id: 49,
      question: "¿Qué información paleoclimática pueden proporcionar los microfósiles?",
      options: [
        "Solo la temperatura del agua",
        "Temperatura, salinidad, productividad oceánica y circulación",
        "Únicamente la profundidad del agua",
        "No proporcionan información paleoclimática"
      ],
      correctAnswer: 1,
      explanation: "Los microfósiles son sensibles a condiciones ambientales, sus asociaciones revelan condiciones paleoclimáticas."
    },
    {
      id: 50,
      question: "¿Qué es el retrabajo (reworking) en micropaleontología?",
      options: [
        "El proceso de preparación de muestras",
        "La re-depositación de fósiles más antiguos en sedimentos más jóvenes",
        "La reparación de equipos de laboratorio",
        "La actualización de la taxonomía"
      ],
      correctAnswer: 1,
      explanation: "El retrabajo ocurre cuando fósiles antiguos son erosionados y re-depositados, complicando la datación."
    }
  ]
};

// Función helper para obtener preguntas por categoría
export const getQuizByCategory = (category: string): QuizQuestion[] => {
  const questions = quizQuestionsByCategory[category];
  if (!questions || questions.length === 0) {
    // Retornar preguntas generales si no existe la categoría
    return quizQuestionsByCategory["Geología y Geoquímica"].slice(0, 10);
  }
  return questions;
};

// Función para obtener un subconjunto aleatorio de preguntas
export const getRandomQuestions = (category: string, count: number = 10): QuizQuestion[] => {
  const allQuestions = getQuizByCategory(category);
  const shuffled = [...allQuestions].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
};
