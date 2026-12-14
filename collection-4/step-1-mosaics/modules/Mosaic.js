/**
 * @título
 * GENERACIÓN DE MOSAICOS
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Mosaicos
 *
 * @Descripción
 * Construye mosaicos con estadísticas espectrales y composiciones de periodos secos y húmedos a partir
 * de una colección de imágenes.
 *
 * @parámetros_de_usuario
 * Parámetros de configuración del procesamiento:
 *
 *   - obj {Object}: Configuración recibida por getMosaic.
 *       - collection {ee.ImageCollection}: Colección de imágenes de entrada.
 *       - percentileDry {Number}: Percentil para seleccionar el periodo seco.
 *       - percentileWet {Number}: Percentil para seleccionar el periodo húmedo.
 *       - dateStart {String}: Fecha inicial de la composición por mediana.
 *       - dateEnd {String}: Fecha final de la composición por mediana.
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
 * 1. Obtener los nombres de bandas de la colección de entrada.
 * 2. Calcular los percentiles de NDVI que delimitan los periodos seco y húmedo.
 * 3. Seleccionar las observaciones de cada periodo mediante sus máscaras.
 * 4. Calcular medianas y estadísticas adicionales, incluidos mínimos, máximos, amplitud y desviación
 *    estándar.
 * 5. Combinar las bandas estadísticas y devolver el mosaico.
 */

/** 
 *
 * @param obj
 *
 * @example
 *      var obj = {
 *          'collection': collection,
 *          'dateStart': '2018-01-01',
 *          'dateEnd': '2018-12-31',
 *          'medianList': ['image_1', 'image_2'],
 *          'bandReference': 'ndvi',
 *          'percentilDry': 25,
 *          'percentilWet': 75,
 *      };
 *
 *      var mosaic = getMosaic(obj);
 */
/**
 * EXPORTACIÓN Y PRODUCTOS
 * ------------------------------------------------------------------------------------------------------------------
 */

/**
 * Función que genera medianas generales, secas y húmedas, mínimos, máximos, amplitud y desviación estándar.
 *
 * @param {Object} obj - Opciones utilizadas: collection, percentileDry, percentileWet, dateStart,
 * dateEnd.
 * @param {ee.ImageCollection} obj.collection - Imágenes con bandas homogéneas e índice ndvi.
 * @param {number} obj.percentileDry - Percentil de NDVI para la máscara seca.
 * @param {number} obj.percentileWet - Percentil de NDVI para la máscara húmeda.
 * @param {string} obj.dateStart - Inicio del periodo de la mediana general.
 * @param {string} obj.dateEnd - Fin exclusivo del periodo de la mediana general.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
exports.getMosaic = function (obj) {

    //  Obtiene los nombres de bandas y crea sus sufijos.
    var bands = ee.Image(obj.collection.first()).bandNames();

    //  Función que añade el sufijo _median_dry al nombre de la banda.
    var bandsDry = bands.map(function (band) {
        return ee.String(band).cat('_median_dry');
    });

    //  Función que añade el sufijo _median_wet al nombre de la banda.
    var bandsWet = bands.map(function (band) {
        return ee.String(band).cat('_median_wet');
    });

    //  Función que añade el sufijo _amp al nombre de la banda.
    var bandsAmp = bands.map(function (band) {
        return ee.String(band).cat('_amp');
    });

    //  Obtiene la colección de la estación seca.
    var ndviDry = obj.collection
        .select(['ndvi'])
        .reduce(ee.Reducer.percentile([obj.percentileDry]));

    var collectionDry = obj.collection.map(
        //  Función que conserva los píxeles cuyo NDVI no supera el percentil seco.
        function (image) {
            return image.mask(image.select(['ndvi']).lte(ndviDry));
        }
    );

    //  Obtiene la colección de la estación húmeda.
    var ndviWet = obj.collection
        .select(['ndvi'])
        .reduce(ee.Reducer.percentile([obj.percentileWet]));

    var collectionWet = obj.collection.map(
        //  Función que conserva los píxeles cuyo NDVI alcanza el percentil húmedo.
        function (image) {
            return image.mask(image.select(['ndvi']).gte(ndviWet));
        }
    );

    //  Reduce la colección a un mosaico de medianas.
    var mosaic = obj.collection.filter(
        ee.Filter.date(obj.dateStart, obj.dateEnd)
    ).reduce(ee.Reducer.median());

    //  Obtiene el mosaico de medianas de la estación seca.
    var mosaicDry = collectionDry.reduce(ee.Reducer.median())
        .rename(bandsDry);

    //  Obtiene el mosaico de medianas de la estación húmeda.
    var mosaicWet = collectionWet.reduce(ee.Reducer.median())
        .rename(bandsWet);

    //  Obtiene el mosaico de valores mínimos.
    var mosaicMin = obj.collection.reduce(ee.Reducer.min());

    //  Obtiene el mosaico de valores máximos.
    var mosaicMax = obj.collection.reduce(ee.Reducer.max());

    //  Obtiene el mosaico de amplitud.
    var mosaicAmp = mosaicMax.subtract(mosaicMin)
        .rename(bandsAmp);

    //  Obtiene el mosaico de desviaciones estándar.
    var mosaicStdDev = obj.collection.reduce(ee.Reducer.stdDev());

    mosaic = mosaic
        .addBands(mosaicDry)
        .addBands(mosaicWet)
        .addBands(mosaicMin)
        .addBands(mosaicMax)
        .addBands(mosaicAmp)
        .addBands(mosaicStdDev)

    return mosaic;
};
