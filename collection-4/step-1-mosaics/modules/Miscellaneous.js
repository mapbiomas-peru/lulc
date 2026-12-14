/**
 * @título
 * VARIABLES AUXILIARES DE MOSAICOS
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Mosaicos
 *
 * @Descripción
 * Añade bandas de pendiente y textura por entropía de la banda verde a las imágenes de mosaico.
 *
 * @parámetros_de_usuario
 * Parámetros de configuración del procesamiento:
 *
 *   - image {ee.Image}: Imagen a la que se agregan las bandas de pendiente o textura.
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

/*
 * @procesamiento
 * El flujo del módulo incluye:
 *
 * 1. Recibir una imagen desde el script de mosaicos.
 * 2. Calcular la pendiente a partir del modelo de elevación cuando se llama a getSlope.
 * 3. Calcular la textura por entropía de la banda verde cuando se llama a getEntropyG.
 * 4. Escalar, renombrar y añadir la banda calculada a la imagen de entrada.
 */

/**
 * EXPORTACIÓN Y PRODUCTOS
 * ------------------------------------------------------------------------------------------------------------------
 */

/**
 * Función que añade slope calculada desde ALOS, multiplicada por 100 y convertida a int16.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
exports.getSlope = function (image) {

    var terrain = ee.Image("JAXA/ALOS/AW3D30_V1_1").select("AVE");

    var slope = ee.Terrain.slope(terrain)
        .multiply(100)
        .int16()
        .rename('slope');

    return image.addBands(slope);
};

/**
 *
 */
/**
 * Función que añade la entropía de green_median en un vecindario cuadrado de radio 5, escalada por 100.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
exports.getEntropyG = function (image) {

    var square = ee.Kernel.square({ radius: 5 });

    var entropyG = image.select('green_median')
        .int32()
        // .divide(10000)
        .entropy(square)
        .multiply(100)
        .rename("green_median_texture");

    return image.addBands(entropyG);
};