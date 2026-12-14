/**
 * @título
 * PALETA DE INTEGRACIÓN
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Mapa general
 *
 * @Descripción
 * Define y exporta paletteC4Int, una lista que contiene la paleta de colores de las clases de
 * integración. La posición de cada color corresponde al código de la clase.
 * Posee los colores reales mostrados en la plataforma y productos.
 * 
 * @parámetros_de_usuario
 * Parámetros de configuración del procesamiento:
 * No requiere parámetros de ejecución. Exporta paletteC4Int {Array<Array<String>>}.
 *
 * @notas_adicionales
 * No se requieren geometrías dibujadas adicionales en la configuración documentada.
 *
 * @autor
 * Desconocido
 *
 * @actualización
 * Desconocido
 *
 * @versión
 * Colección 4
 */

/**
 * DEPENDENCIAS, RECURSOS E INSUMOS
 * ------------------------------------------------------------------------------------------------------------------
 */

var paletteC4Int = [
  [
    "#ffffff", "#1f8d49", "#1f8d49", "#1f8d49", "#7dc975", "#04381d", "#007785",  // 0 - 6
    "#1d7782", "#000000", "#7a6c00", "#d6bc74", "#519799", "#d6bc74", "#d89f5c",  // 7 - 13
    "#ffefc3", "#edde8e", "#000000", "#000000", "#f5b3c8", "#C27BA0", "#db7093",  // 14 - 20
    "#ffefc3", "#db4d4f", "#ffa07a", "#d4271e", "#db4d4f", "#0000FF", "#000000",  // 21 - 27
    "#000000", "#ffaa5f", "#9c0027", "#091077", "#fc8114", "#2532e4", "#93dfe6",  // 28 - 34
    "#9065d0", "#d082de", "#000000", "#000000", "#f5b3c8", "#c71585", "#f54ca9",  // 35 - 41
    "#cca0d4", "#dbd26b", "#807a40", "#e04cfa", "#d68fe2", "#9932cc", "#e6ccff",  // 42 - 48
    "#02d659", "#ad5100", "#5FAF92", "#F0B4A8", "#000000", "#000000", "#000000",  // 49 - 55
    "#000000", "#f99fff", "#d84690", "#006400", "#8d9e8b", "#f5d5d5", "#ff69b4",  // 56 - 62
    "#C7E0AB", "#000000", "#b9158a", "#a89358", "#7dc975", "#e97a7a", "#0fffe3",  // 63 - 69
    "#be9e00", "#000000", "#000000", "#000000", "#000000", "#757272", "#000000",  // 70 - 76
    "#000000", "#000000", "#8a680c", "#99771c", "#000000", "#26abab", "#a88831",  // 77 - 83
    "#81dbbf", "#000000", "#000000", "#000000", "#329c5a", "#6bd46c", "#3ddb40",  // 84 - 90
    "#403d3e", "#d98a45"                                                          // 91 - 92
  ]
];

/**
 * EXPORTACIÓN Y PRODUCTOS
 * ------------------------------------------------------------------------------------------------------------------
 */

exports.paletteC4Int = paletteC4Int;