/**
 * @título
 * PALETA DE CLASIFICACIÓN
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Mapa general
 *
 * @Descripción
 * Define y exporta paletteC4 para visualizar las clases de cobertura y uso de suelo. La posición de
 * cada color corresponde al código de la clase.
 * Posee los colores derivados de colección 3. 
 *
 * @parámetros_de_usuario
 * Parámetros de configuración del procesamiento:
 *
 * No requiere parámetros de ejecución. Exporta paletteC4 {Array<String>}.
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

var paletteC4 = [
  
  //  Empieza desde el número 0 hasta el 72
  "ffffff", "32a65e", "32a65e", "1f8d49", "7dc975", "04381d", "026975", "000000",  //  7
  "000000", "7a5900", "ad975a", "519799", "d6bc74", "d89f5c", "ffefc3", "edde8e",  // 15
  "000000", "000000", "e974ed", "c27ba0", "db7093", "ffefc3", "d4271e", "ffa07a",  // 23
  "d4271e", "db4d4f", "0000ff", "bcbcbc", "000000", "ffaa5f", "9c0027", "091077",  // 31
  "fc8114", "2532e4", "93dfe6", "9065d0", "d082de", "000000", "000000", "f5b3c8",  // 39
  "c71585", "f54ca9", "cca0d4", "dbd26b", "807a40", "e04cfa", "d68fe2", "9932cc",  // 47
  "e6ccff", "02d659", "ad5100", "000000", "000000", "000000", "000000", "000000",  // 55
  "000000", "cc66ff", "ff6666", "006400", "8d9e8b", "f5d5d5", "ff69b4", "ebf8b5",  // 63
  "ffffff", "b9158a", "a89358", "c8ffb4", "e97a7a", "ffffff", "#be9e00","ffffff",  // 71
  "910046"                                                                         // 72

    ] 
  
/**
 * EXPORTACIÓN Y PRODUCTOS
 * ------------------------------------------------------------------------------------------------------------------
 */

exports.paletteC4 = paletteC4;
