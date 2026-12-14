/**
 * @título
 * MEZCLA ESPECTRAL E ÍNDICES DE FRACCIONES
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Mosaicos
 *
 * @Descripción
 * Define firmas espectrales de referencia y calcula fracciones de mezcla espectral e índices
 * derivados, incluido NDFI.
 *
 * @parámetros_de_usuario
 * Parámetros de configuración del procesamiento:
 *
 *   - image {ee.Image}: Imagen de entrada para calcular fracciones o índices.
 *   - endmembers {Array}: Firmas espectrales utilizadas en la mezcla espectral.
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
 * 1. Definir las firmas espectrales de referencia para cada sensor.
 * 2. Calcular las fracciones espectrales de la imagen mediante getFractions.
 * 3. Obtener los índices de fracciones solicitados, como NDFI, SEFI, WEFI o FNS.
 * 4. Añadir las bandas calculadas y devolver las imágenes resultantes.
 */

/**
 * EXPORTACIÓN Y PRODUCTOS
 * ------------------------------------------------------------------------------------------------------------------
 */

exports.endmembers = {
    'landsat-4': [
        [119.0, 475.0, 169.0, 6250.0, 2399.0, 675.0], /*gv*/
        [1514.0, 1597.0, 1421.0, 3053.0, 7707.0, 1975.0], /*npv*/
        [1799.0, 2479.0, 3158.0, 5437.0, 7707.0, 6646.0], /* suelo */
        [4031.0, 8714.0, 7900.0, 8989.0, 7002.0, 6607.0] /* nube */
    ],
    'landsat-5': [
        [119.0, 475.0, 169.0, 6250.0, 2399.0, 675.0], /*gv*/
        [1514.0, 1597.0, 1421.0, 3053.0, 7707.0, 1975.0], /*npv*/
        [1799.0, 2479.0, 3158.0, 5437.0, 7707.0, 6646.0], /* suelo */
        [4031.0, 8714.0, 7900.0, 8989.0, 7002.0, 6607.0] /* nube */
    ],
    'landsat-7': [
        [119.0, 475.0, 169.0, 6250.0, 2399.0, 675.0], /*gv*/
        [1514.0, 1597.0, 1421.0, 3053.0, 7707.0, 1975.0], /*npv*/
        [1799.0, 2479.0, 3158.0, 5437.0, 7707.0, 6646.0], /* suelo */
        [4031.0, 8714.0, 7900.0, 8989.0, 7002.0, 6607.0] /* nube */
    ],
    'landsat-8': [
        [119.0, 475.0, 169.0, 6250.0, 2399.0, 675.0], /*gv*/
        [1514.0, 1597.0, 1421.0, 3053.0, 7707.0, 1975.0], /*npv*/
        [1799.0, 2479.0, 3158.0, 5437.0, 7707.0, 6646.0], /* suelo */
        [4031.0, 8714.0, 7900.0, 8989.0, 7002.0, 6607.0] /* nube */
    ],
    'landsat-9': [
        [119.0, 475.0, 169.0, 6250.0, 2399.0, 675.0], /*gv*/
        [1514.0, 1597.0, 1421.0, 3053.0, 7707.0, 1975.0], /*npv*/
        [1799.0, 2479.0, 3158.0, 5437.0, 7707.0, 6646.0], /* suelo */
        [4031.0, 8714.0, 7900.0, 8989.0, 7002.0, 6607.0] /* nube */
    ],
    'sentinel-2': [
        [119.0, 475.0, 169.0, 6250.0, 2399.0, 675.0], /*gv*/
        [1514.0, 1597.0, 1421.0, 3053.0, 7707.0, 1975.0], /*npv*/
        [1799.0, 2479.0, 3158.0, 5437.0, 7707.0, 6646.0], /* suelo */
        [4031.0, 8714.0, 7900.0, 8989.0, 7002.0, 6607.0] /* nube */
    ],
};

/**
 *
 */
exports.ndfiColors =
    'ffffff,fffcff,fff9ff,fff7ff,fff4ff,fff2ff,ffefff,ffecff,ffeaff,ffe7ff,' +
    'ffe5ff,ffe2ff,ffe0ff,ffddff,ffdaff,ffd8ff,ffd5ff,ffd3ff,ffd0ff,ffceff,' +
    'ffcbff,ffc8ff,ffc6ff,ffc3ff,ffc1ff,ffbeff,ffbcff,ffb9ff,ffb6ff,ffb4ff,' +
    'ffb1ff,ffafff,ffacff,ffaaff,ffa7ff,ffa4ff,ffa2ff,ff9fff,ff9dff,ff9aff,' +
    'ff97ff,ff95ff,ff92ff,ff90ff,ff8dff,ff8bff,ff88ff,ff85ff,ff83ff,ff80ff,' +
    'ff7eff,ff7bff,ff79ff,ff76ff,ff73ff,ff71ff,ff6eff,ff6cff,ff69ff,ff67ff,' +
    'ff64ff,ff61ff,ff5fff,ff5cff,ff5aff,ff57ff,ff55ff,ff52ff,ff4fff,ff4dff,' +
    'ff4aff,ff48ff,ff45ff,ff42ff,ff40ff,ff3dff,ff3bff,ff38ff,ff36ff,ff33ff,' +
    'ff30ff,ff2eff,ff2bff,ff29ff,ff26ff,ff24ff,ff21ff,ff1eff,ff1cff,ff19ff,' +
    'ff17ff,ff14ff,ff12ff,ff0fff,ff0cff,ff0aff,ff07ff,ff05ff,ff02ff,ff00ff,' +
    'ff00ff,ff0af4,ff15e9,ff1fdf,ff2ad4,ff35c9,ff3fbf,ff4ab4,ff55aa,ff5f9f,' +
    'ff6a94,ff748a,ff7f7f,ff8a74,ff946a,ff9f5f,ffaa55,ffb44a,ffbf3f,ffc935,' +
    'ffd42a,ffdf1f,ffe915,fff40a,ffff00,ffff00,fffb00,fff700,fff300,fff000,' +
    'ffec00,ffe800,ffe400,ffe100,ffdd00,ffd900,ffd500,ffd200,ffce00,ffca00,' +
    'ffc600,ffc300,ffbf00,ffbb00,ffb700,ffb400,ffb000,ffac00,ffa800,ffa500,' +
    'ffa500,f7a400,f0a300,e8a200,e1a200,d9a100,d2a000,ca9f00,c39f00,bb9e00,' +
    'b49d00,ac9c00,a59c00,9d9b00,969a00,8e9900,879900,7f9800,789700,709700,' +
    '699600,619500,5a9400,529400,4b9300,439200,349100,2d9000,258f00,1e8e00,' +
    '168e00,0f8d00,078c00,008c00,008c00,008700,008300,007f00,007a00,007600,' +
    '007200,006e00,006900,006500,006100,005c00,005800,005400,005000,004c00';

/**
 *
 * @param {*} image
 * @param {*} endmembers
 */
/**
 * Función que descompone las bandas ópticas en gv, npv, soil y cloud; añade shade y escala las fracciones por
 * 100.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {Array<Array<number>>} endmembers - Firmas espectrales en el orden blue, green, red,
 * nir, swir1 y swir2.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
exports.getFractions = function (image, endmembers) {

    var outBandNames = ['gv', 'npv', 'soil', 'cloud'];

    var fractions = ee.Image(image)
        .select(['blue', 'green', 'red', 'nir', 'swir1', 'swir2'])
        .unmix(endmembers)
        .max(0)
        .multiply(100)
        .byte();

    fractions = fractions.rename(outBandNames);

    var summed = fractions.expression('b("gv") + b("npv") + b("soil")');

    var shade = summed
        .subtract(100)
        .abs()
        .byte()
        .rename("shade");

    image = image.addBands(fractions);
    image = image.addBands(shade);

    return image;
};

/**
 *
 * @param {*} image
 * @param {*} endmembers
 */
/**
 * Función que añade gvs y NDFI a las fracciones espectrales; almacena NDFI como byte tras escalarlo por 100 y
 * sumar 100.
 *
 * @param {ee.Image} imageFractions - Imagen con las fracciones gv, npv y soil.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
exports.getNDFI = function (imageFractions) {

    var summed = imageFractions.expression('b("gv") + b("npv") + b("soil")');

    var gvs = imageFractions.select("gv")
        .divide(summed)
        .multiply(100)
        .byte()
        .rename("gvs");

    var npvSoil = imageFractions.expression('b("npv") + b("soil")');

    var ndfi = ee.Image.cat(gvs, npvSoil)
        .normalizedDifference()
        .rename('ndfi');

    //  Reescala NDFI al intervalo de 0 a 200.
    ndfi = ndfi.expression('byte(b("ndfi") * 100 + 100)');

    imageFractions = imageFractions.addBands(gvs);
    imageFractions = imageFractions.addBands(ndfi);

    return imageFractions;

};

/**
 * Función que calcula SEFI a partir de gv, npv y soil y lo añade como byte escalado por 100 más 100.
 *
 * @param {ee.Image} imageFractions - Imagen con las fracciones gv, npv y soil.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
exports.getSEFI = function (imageFractions) {

    var summed = imageFractions.expression('b("gv") + b("npv") + b("soil")');
    var soil = imageFractions.select('soil');
    var npv = imageFractions.select('npv');
    var gv = imageFractions.select('gv');
    var gvnpv_s = (gv.add(npv).divide(summed)).multiply(100);

    //  Calcula SEFI.
    var sefi = ee.Image.cat(gvnpv_s, soil)
        .normalizedDifference()
        .rename('sefi');

    //  Reescala SEFI al intervalo de 0 a 200.
    sefi = sefi.expression('byte(b("sefi") * 100 + 100)');

    imageFractions = imageFractions.addBands(sefi);

    return imageFractions;

};

/**
 * Función que calcula WEFI combinando gv, npv, soil y sombra y lo añade como byte escalado por 100 más 100.
 *
 * @param {ee.Image} imageFractions - Imagen con las fracciones gv, npv y soil.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
exports.getWEFI = function (imageFractions) {

    var summed = imageFractions.expression('b("gv") + b("npv") + b("soil")');
    var soil = imageFractions.select('soil');
    var npv = imageFractions.select('npv');
    var gv = imageFractions.select('gv');
    var shd = summed.subtract(100).abs().byte();
    var gvnpv = gv.add(npv);
    var soilshade = soil.add(shd);

    //  Calcula WEFI.
    var wefi = ee.Image.cat(gvnpv, soilshade)
        .normalizedDifference()
        .rename('wefi');

    //  Reescala WEFI al intervalo de 0 a 200.
    wefi = wefi.expression('byte(b("wefi") * 100 + 100)');

    imageFractions = imageFractions.addBands(wefi);

    return imageFractions;

};

/**
 * Función que calcula FNS a partir de vegetación, suelo y sombra y lo añade como byte escalado por 100 más
 * 100.
 *
 * @param {ee.Image} imageFractions - Imagen con las fracciones gv, npv y soil.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
exports.getFNS = function (imageFractions) {

    var summed = imageFractions.expression('b("gv") + b("npv") + b("soil")');
    var soil = imageFractions.select('soil');
    var gv = imageFractions.select('gv');
    var shd = summed.subtract(100).abs().byte();
    var gvshade = gv.add(shd);

    //  Calcula FNS.
    var fns = ee.Image.cat(gvshade, soil)
        .normalizedDifference()
        .rename('fns');

    //  Reescala FNS al intervalo de 0 a 200.
    fns = fns.expression('byte(b("fns") * 100 + 100)');

    imageFractions = imageFractions.addBands(fns);

    return imageFractions;

};
