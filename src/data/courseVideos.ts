// ====================================================================
// ENFORCER ACADEMY - courseVideos.ts
// Mapeo de videos de YouTube para cursos
// ====================================================================

export const courseVideos: Record<string, string> = {
  // Geología y Geoquímica
  "geología del petróleo": "hLsvZ4lWadc",
  "geoquímica de rocas sedimentarias": "L81TngQz3DI",
  "geoquímica del petróleo": "wW_axuqYmBE",
  "petrología sedimentaria": "S216nC1zUGA",
  
  // Registros y Petrofísica
  "registros geofísicos de pozos": "7h-9u5qP8pQ",
  "interpretación petrofísica": "Kr4X6qoNevA",
  "caracterización petrofísica": "QAtJqBkNOgg",
  "modelo de petrofasies": "gMCXXQ74zvk",
  "parametrización de modelos petrofísicos": "26x-k8uQ500",
  
  // Micropaleontología y Bioestratigrafía
  "micropaleontología": "LXMvAegKE5U",
  "bioestratigrafía": "dn6dN8ExWng",
  "microfósiles del cretácico": "P_XfT_L766Q",
  
  // Estratigrafía y Modelado
  "estratigrafía y sedimentología": "92c3R_O6Skc",
  "geomodelado": "7uKj49YqQhY",
  "shale gas": "wX-0R6NlU7g",
  "análisis de sistemas depositacionales": "L6fbfmveHiY",
  "modelos diagenéticos": "s56tB9pQJg8",
  "modelos de distribución capilar": "26x-k8uQ500",
  "inversión sísmica": "TLpijFokV5Y",
  "secuencialidad diagenética": "V6Rb_shwfWU",
  
  // Perforación y Operaciones
  "cromatografía de gases": "KZTuXYKIL1s",
  "registro de hidrocarburos": "7jT8r5zX7zY",
  "control geológico": "8Vz9c8x9Y3M",
  "diseño de sartas": "dJk9NcCpn4Y",
  "hidráulica del fluido": "tg1TUq96W80",
  "cementaciones": "BItKEkNDBCY",
  "geomecánica": "aRqDKGpkL5w",
  "equipos y herramientas de perforación": "5Yrlcvix8bE",
  "matemáticas para perforación": "UKiAFUbhuYI",
  "cabezales y preventores": "wZj1C_OJB78",
  "viajes de tubería": "K3fT9vX8J9E",
};

/**
 * Busca el video ID de YouTube para un curso dado
 * @param courseTitle - Título del curso
 * @returns Video ID de YouTube o null si no se encuentra
 */
export function getYouTubeVideoId(courseTitle: string): string | null {
  const normalizedTitle = courseTitle.toLowerCase();
  
  // Buscar coincidencia exacta o parcial
  for (const [key, videoId] of Object.entries(courseVideos)) {
    if (normalizedTitle.includes(key) || key.includes(normalizedTitle.substring(0, 20))) {
      return videoId;
    }
  }
  
  return null;
}

/**
 * Genera la URL completa de embed de YouTube
 * @param videoId - ID del video de YouTube
 * @returns URL de embed completa
 */
export function getYouTubeEmbedUrl(videoId: string): string {
  return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
}
