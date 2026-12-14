/**
 * @título
 * COLECCIONES DE IMÁGENES
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Mosaicos
 *
 * @Descripción
 * Normaliza propiedades de imágenes Landsat y Sentinel-2 y proporciona funciones para obtener
 * colecciones de imágenes con filtros de selección.
 *
 * @parámetros_de_usuario
 * Parámetros de configuración del procesamiento:
 *
 *   - obj {Object}: Configuración recibida por getCollection.
 *       - collectionid {String}: Identificador de la colección de imágenes.
 *       - geometry {ee.Geometry}: Área utilizada para el filtro espacial.
 *       - dateStart {String}: Fecha inicial del filtro temporal.
 *       - dateEnd {String}: Fecha final del filtro temporal.
 *       - cloudCover {Number}: Umbral máximo de cobertura nubosa.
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
 * 1. Cargar la colección indicada en el objeto de configuración.
 * 2. Normalizar las propiedades de fecha, sensor, nubosidad y geometría solar de las imágenes.
 * 3. Filtrar la colección por geometría, fechas y cobertura nubosa.
 * 4. Devolver la colección preparada al script que llama al módulo.
 */

/** 
 * @name
 *      setProperties
 * @description
 *      Normaliza algunas propiedades de las imágenes Landsat y Sentinel-2.
 * @argument
 *      ee.Image
 * @returns
 *      ee.Image
 */
/**
 * Función que unifica los metadatos de fecha, satélite, nubosidad, reflectancia y geometría solar.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
var setProperties = function (image) {

    var cloudCover = ee.Algorithms.If(image.get('SPACECRAFT_NAME'),
        image.get('CLOUDY_PIXEL_PERCENTAGE'),
        image.get('CLOUD_COVER')
    );

    var date = ee.Algorithms.If(image.get('DATE_ACQUIRED'),
        image.get('DATE_ACQUIRED'),
        ee.Algorithms.If(image.get('SENSING_TIME'),
            image.get('SENSING_TIME'),
            image.get('GENERATION_TIME')
        )
    );

    var satellite = ee.Algorithms.If(image.get('SPACECRAFT_ID'),
        image.get('SPACECRAFT_ID'),
        ee.Algorithms.If(image.get('SATELLITE'),
            image.get('SATELLITE'),
            image.get('SPACECRAFT_NAME')
        )
    );

    var azimuth = ee.Algorithms.If(image.get('SUN_AZIMUTH'),
        image.get('SUN_AZIMUTH'),
        ee.Algorithms.If(image.get('SOLAR_AZIMUTH_ANGLE'),
            image.get('SOLAR_AZIMUTH_ANGLE'),
            image.get('MEAN_SOLAR_AZIMUTH_ANGLE')
        )
    );

    var elevation = ee.Algorithms.If(image.get('SUN_ELEVATION'),
        image.get('SUN_ELEVATION'),
        ee.Algorithms.If(image.get('SOLAR_ZENITH_ANGLE'),
            ee.Number(90).subtract(image.get('SOLAR_ZENITH_ANGLE')),
            ee.Number(90).subtract(image.get('MEAN_SOLAR_ZENITH_ANGLE'))
        )
    );

    var reflectance = ee.Algorithms.If(
        ee.String(ee.Dictionary(ee.Algorithms.Describe(image)).get('id')).match('SR').length(),
        'SR',
        'TOA'
    );

    return image
        .set('image_id', image.id())
        .set('cloud_cover', cloudCover)
        .set('satellite_name', satellite)
        .set('sun_azimuth_angle', azimuth)
        .set('sun_elevation_angle', elevation)
        .set('reflectance', reflectance)
        .set('date', ee.Date(date).format('Y-MM-dd'));
}; 

/**
 * @name
 *      getCollection
 * @description
 *      Cria uma coleção de imagens aplicando filtros de metadados
 * @argument
 *      Objeto que contiene los atributos
 *          @attribute collectionid {String}
 *          @attribute geometry {ee.Geometry}
 *          @attribute dateStart {String 'yyyy-mm-dd'}
 *          @attribute dateEnd {String 'yyyy-mm-dd'}
 *          @attribute cloud_cover {Float}
 * @example
 *      var obj = {
 *          'collectionid': 'LANDSAT/LC08/C01/T1_TOA', // COPERNICUS/S2
 *          'geometry': geometry,
 *          'dateStart': '2017-01-01',
 *          'dateEnd': '2017-12-31',
 *          'cloudCover': 70,
 *      };
 *
 *      var collection = getCollection(obj);
 * @returns
 *      ee.ImageCollection
 */
/**
 * EXPORTACIÓN Y PRODUCTOS
 * ------------------------------------------------------------------------------------------------------------------
 */

/**
 * Función que carga una colección, unifica sus metadatos y filtra por geometría, fechas y nubosidad.
 *
 * Dependencias externas: setProperties.
 *
 * @param {Object} obj - Opciones utilizadas: geometry, dateStart, dateEnd, cloudCover,
 * collectionid.
 * @param {string} obj.collectionid - Identificador de la colección.
 * @param {ee.Geometry} obj.geometry - Área para filtrar las escenas.
 * @param {string} obj.dateStart - Fecha inicial del periodo.
 * @param {string} obj.dateEnd - Fecha final exclusiva del periodo.
 * @param {number} obj.cloudCover - Porcentaje máximo de nubosidad.
 * @returns {ee.ImageCollection} Colección preparada con los filtros, bandas y máscaras indicados.
 */
exports.getCollection = function (obj) {

    var filters = ee.Filter.and(
        ee.Filter.bounds(obj.geometry),
        ee.Filter.date(obj.dateStart, obj.dateEnd),
        ee.Filter.lte('cloud_cover', obj.cloudCover)
    );

    var collection = ee.ImageCollection(obj.collectionid)
        .map(setProperties)
        .filter(filters);

    return collection;
};