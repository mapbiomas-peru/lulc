/**
 * @título
 * INSPECCIÓN Y EXCLUSIÓN DE ESCENAS LANDSAT
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Mosaicos
 *
 * @Descripción
 * Permite revisar escenas Landsat por carta, región y periodo, configurar umbrales de nubes y sombras
 * y definir una lista de imágenes excluidas del procesamiento.
 *
 * @parámetros_de_usuario {Object} param
 * Parámetros de configuración del procesamiento:
 *
 *   - gridName {String}: Nombre de la carta Landsat seleccionada.
 *   - startYear {String}: Inicio del periodo configurado.
 *   - endYear {String}: Fin del periodo configurado.
 *   - satellite {String}: Sensor o combinación de sensores Landsat.
 *   - cloudCoverThreshold {Number}: Umbral de cobertura nubosa para seleccionar escenas.
 *   - country {String}: Nombre del país utilizado para seleccionar los insumos.
 *   - regionMosaic {Number}: Identificador de la región de mosaico.
 *   - shadowThreshold {Number}: Umbral utilizado para detectar sombras.
 *   - cloudThreshold {Number}: Umbral utilizado para detectar nubes.
 *
 * @notas_adicionales
 * No se requieren geometrías dibujadas adicionales en la configuración documentada.
 *
 * @autor
 * Desconocido
 *
 * @actualización
 * Joao et - 2019 - Actualización.
 * Efraín Turpo - 2022/01/01 - Creación del módulo GetImages para blacklist.
 * Efraín Turpo - 2023/03/14 - Opción Landsat 9.
 * KTBM - 2023/03/21 - Visualización L8/L9 y cambio de fondo.
 * Valeria Llactayo - 2025 - Actualización a Colección 4
 * Lucy Flores - 2026 - limpieza y estandarización
 * 
 * @versión
 * Colección 4
 */

/**
 * PARÁMETROS DE USUARIO
 * ------------------------------------------------------------------------------------------------------------------
 */

var param = {
  gridName            : 'SB-17-Z-B',   //  Nombre de la carta Landsat seleccionada.
  startYear           : '2025-01-01',  //  Inicio del periodo configurado.
  endYear             : '2025-06-30',  //  Fin del periodo configurado.
  satellite           : 'LY',          //  L4, L5, L7, L8, L9, LX, LY (8y9)
  cloudCoverThreshold : 30,            //  Umbral de cobertura nubosa para seleccionar escenas.
  country             : 'Perú',        //  Opciones: 'Colombia'
  regionMosaic        : 705,           //  Identificador de la región de mosaico.
  shadowThreshold     : 3500,          // 0 - 10000  Valor predeterminado: 3500
  cloudThreshold      : 75             //  Umbral utilizado para detectar nubes.
};

/**
 * EXCLUSIÓN DE IMÁGENES
 * ------------------------------------------------------------------------------------------------------------------
 */

/**
 * Definición de imágenes que serán excluidas del procesamiento (Blacklist)
 */
var blackList = [
     'LC09_005058_20230129','LC09_005058_20221025','LC09_005058_20221110',

];

/**
 * Importa geometría: carta y region
 */
var layers = {
  regions: 'projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/VECTOR/per-clasificacion-mosaicos-5',
  grids : 'projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/VECTOR/grid-world'
};

var region = ee.FeatureCollection(layers.regions)
  .filterMetadata('id_region', 'equals', param.regionMosaic);

var grid =  ee.FeatureCollection(layers.grids)
  .filterMetadata('name', 'equals', param.gridName);

/**  
 * @name
 *      reescale
 * @description
 *      Aplica el reescalado a una imagen.
 * @argument
 *      Objeto que contiene los atributos
 *          @attribute image {ee.Image}
 *          @attribute min {Integer}
 *          @attribute max {Integer}
 * @example
 *      var obj = {
 *          'image': image.expression('b(red) + b(green) + b(blue)'),
 *          'min': 2000,
 *          'max': 8000
 *      };
 *
 *      var reescaled = reescale(obj);
 * @returns
 *      ee.Image
 */
/**
 * Función que normaliza obj.image mediante (valor - min) / (max - min), sin limitar el resultado.
 *
 * @param {Object} obj - Opciones utilizadas: image, min, max.
 * @param {ee.Image} obj.image - Imagen o banda que se normaliza.
 * @param {number} obj.min - Límite inferior del escalado.
 * @param {number} obj.max - Límite superior; debe ser distinto de min.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
var rescale = function (obj) {

  var image = obj
    .image
    .subtract(obj.min)
    .divide(ee.Number(obj.max)
    .subtract(obj.min));

  return image;
    
};

/**
 *
 */
/**
 * Función que aplica los factores de Landsat C02 y reemplaza las bandas ópticas y térmicas escaladas.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
var scaleFactors = function(image) {
  var optical = [
    'blue',  'green', 'red', 'nir', 'swir1', 'swir2'
  ];
  
  var opticalBands = image
    .select(optical).multiply(0.0000275).add(-0.2).multiply(10000);
  
  var thermalBand = image
    .select('temp*').multiply(0.00341802).add(149.0).multiply(10);
  
  return image
    .addBands(opticalBands, null, true)
    .addBands(thermalBand, null, true);
};

/**
 * @name
 *      cloudScore
 * @description
 *      Constroi uma máscara de nuvens usando varios indicadores de presença de nuvens
 * @argument
 *      @attribute image {ee.Image}
 * @example
 *      var image = cloudScore(image);
 * @returns
 *      ee.Image
 */
/**
 * Función que agrega cloudScoreMask combinando brillo, temperatura y nieve con el umbral configurado.
 *
 * Dependencias externas: param, rescale.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
var cloudScore = function (image) {

  var cloudThresh = param.cloudThreshold;

  //  Calcula varios indicadores de nubosidad y toma su valor mínimo.
  var score = ee.Image(1.0);

  //  Las nubes presentan un brillo relativamente alto en la banda azul.
  score = score.min(
    rescale(
      {
        'image': image.select(['blue']),
        'min': 1000,
        'max': 3000
      }
    )
  );

  //  Las nubes presentan un brillo relativamente alto en todas las bandas visibles.
  score = score.min(
    rescale(
      {
        'image': image.expression("b('red') + b('green') + b('blue')"),
        'min': 2000,
        'max': 8000
      }
    )
  );

  //  Las nubes presentan un brillo relativamente alto en todas las bandas infrarrojas.
  score = score.min(
    rescale(
      {
        'image': image.expression("b('nir') + b('swir1') + b('swir2')"),
        'min': 3000,
        'max': 8000
      }
    )
  );

  //  Las nubes presentan temperaturas relativamente bajas.
  var temperature = image.select(['temp']);
  
  score = score.where(temperature.mask(),
      score.min(rescale({
          'image': temperature,
          'min': 3000,
          'max': 2900
      })));

  //  However, clouds are not snow.
  var ndsi = image.normalizedDifference(['green', 'swir1']);

  score = score.min(
    rescale(
      {
      'image': ndsi,
      'min': 0.8,
      'max': 0.6
      }
    )
  )
  .multiply(100)
  .byte();

  score = score.gte(cloudThresh).rename('cloudScoreMask');

  return image.addBands(score);
  
};

/**
 * @name
 *      tdom
 * @description
 *      El método TDOM calcula primero la media y la desviación estándar de las bandas del infrarrojo cercano (NIR) y
 *      del infrarrojo de onda corta (SWIR1) de una colección de imágenes. Para cada imagen, el algoritmo
 *      calcula la puntuación z de las bandas NIR y SWIR1 (z(Mb); ecuación 5; figura 2). También calcula una
 *      medida de oscuridad como la suma de las bandas NIR y SWIR1. Identifica las sombras de nubes
 *      si el píxel tiene una puntuación z inferior a −1 en ambas bandas y una medida de oscuridad
 *      inferior a 0,35 (ecuación 8). Estos umbrales se eligieron tras una amplia evaluación cualitativa de
 *      los resultados de TDOM en todo el territorio continental de Estados Unidos (CONUS).
 *
 * https:// www.mdpi.com/2072-4292/10/8/1184/htm
 * @argument
 *      Objeto que contiene los atributos
 *          @attribute collection {ee.ImageCollection}
 *          @attribute zScoreThresh {Float}
 *          @attribute shadowSumThresh {Float}
 *          @attribute dilatePixels {Integer}
 * @example
 *      var obj = {
 *          'collection': collection,
 *          'zScoreThresh': -1,
 *          'shadowSumThresh': 0.5,
 *          'dilatePixels': 2,
 *      };
 *
 *      collection = tdom(obj);
 * @returns
 *      ee.ImageCollection
 */
/**
 * Función que agrega tdomMask a la colección a partir de anomalías oscuras en nir y swir1.
 *
 * @param {Object} obj - Opciones utilizadas: collection, zScoreThresh, shadowSumThresh,
 * dilatePixels.
 * @returns {ee.ImageCollection} Colección preparada con los filtros, bandas y máscaras indicados.
 */
var tdom = function (obj) {

    var shadowSumBands = ['nir', 'swir1'];

    //  Obtiene estadísticas por píxel de la serie temporal.
    var irStdDev = obj.collection
        .select(shadowSumBands)
        .reduce(ee.Reducer.stdDev());

    var irMean = obj.collection
        .select(shadowSumBands)
        .mean();

    //  Enmascara los valores atípicos oscuros.
    var collection = obj.collection.map(
        //  Función que añade la máscara TDOM de anomalías oscuras a la imagen.
        function (image) {
            var zScore = image.select(shadowSumBands)
                .subtract(irMean)
                .divide(irStdDev);

            var irSum = image.select(shadowSumBands)
                .reduce(ee.Reducer.sum());

            var tdomMask = zScore.lt(obj.zScoreThresh)
                .reduce(ee.Reducer.sum())
                .eq(2)
                .and(irSum.lt(obj.shadowSumThresh))
                .not();

            tdomMask = tdomMask.focal_min(obj.dilatePixels);

            return image.addBands(tdomMask.rename('tdomMask'));
        }
    );

    return collection;
};

/**
 * @name
 *      cloudProject
 * @description
 *
 * @argument
 *      Objeto que contiene los atributos
 *          @attribute image {ee.Image}
 *          @attribute cloudHeights {ee.List}
 *          @attribute shadowSumThresh {Float}
 *          @attribute dilatePixels {Integer}
 *          @attribute cloudBand {String}
 * @example
 *      var obj = {
 *          'image': image,
 *          'cloudHeights': ee.List.sequence(200, 10000, 500),
 *          'shadowSumThresh': 0.5,
 *          'dilatePixels': 2,
 *          'cloudBand': 'cloudScoreMask',
 *      };
 *
 *      image = cloudProject(obj);
 * @returns
 *      ee.Image
 */
/**
 * Función que agrega shadowTdomMask proyectando nubes según altura y ángulos solares sobre píxeles oscuros.
 *
 * @param {Object} obj - Opciones utilizadas: image, cloudBand, shadowSumThresh, cloudHeights,
 * dilatePixels.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
var cloudProject = function (obj) {

    //  Obtiene la máscara de nubes.
    var cloud = obj.image
        .select(obj.cloudBand);

    //  Obtiene la máscara TDOM.
    var tdomMask = obj.image
        .select(['tdomMask']);

    //  Proyecta la sombra e identifica los píxeles oscuros de la máscara TDOM que están
    //  dentro del área esperada según la geometría solar.
    //  Identifica los píxeles oscuros.
    var darkPixels = obj.image.select(['nir', 'swir1', 'swir2'])
        .reduce(ee.Reducer.sum())
        .lt(obj.shadowSumThresh);

    //  Obtiene la escala de la imagen.
    var nominalScale = cloud
        .projection()
        .nominalScale();

    //  Identifica la ubicación esperada de las sombras de nubes según la geometría solar.
    //  Convierte a radianes.
    var meanAzimuth = obj.image.get('sun_azimuth_angle');
    var meanElevation = obj.image.get('sun_elevation_angle');

    var azR = ee.Number(meanAzimuth)
        .multiply(Math.PI)
        .divide(180.0)
        .add(ee.Number(0.5).multiply(Math.PI));

    var zenR = ee.Number(0.5)
        .multiply(Math.PI)
        .subtract(ee.Number(meanElevation).multiply(Math.PI).divide(180.0));

    //  Identifica las sombras.
    var shadows = obj.cloudHeights.map(
        //  Función que proyecta la máscara de nubes a la distancia de sombra de esta altura.
        function (cloudHeight) {

            cloudHeight = ee.Number(cloudHeight);

            var shadowCastedDistance = zenR.tan()
                .multiply(cloudHeight);  // Distancia de proyección de la sombra

            var x = azR.cos().multiply(shadowCastedDistance)
                .divide(nominalScale).round();  // Distancia de la sombra en el eje X

            var y = azR.sin().multiply(shadowCastedDistance)
                .divide(nominalScale).round();  // Distancia de la sombra en el eje Y

            return cloud.changeProj(cloud.projection(), cloud.projection()
                .translate(x, y));
        }
    );

    var shadow = ee.ImageCollection.fromImages(shadows).max().unmask();

    //  Crea la máscara de sombras.
    shadow = shadow.focal_max(obj.dilatePixels);
    shadow = shadow.and(darkPixels).and(tdomMask.not().and(cloud.not()));

    var shadowMask = shadow
        .rename(['shadowTdomMask']);

    return obj.image.addBands(shadowMask);
};

/**
 * @name
 *      cloudBQAMaskSr
 * @description
 *
 * @argument
 *
 * @example
 *
 * @returns
 *      ee.Image
 */
/**
 * Función que extrae una máscara de nubes de los bits 1, 2 y 3 de pixel_qa.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
var cloudBQAMaskSr = function (image) {

    var qaBand = image.select(['pixel_qa']);

    var cloudMask = qaBand.bitwiseAnd(Math.pow(2, 3))
                          .or(qaBand.bitwiseAnd(Math.pow(2, 2)))
                          .or(qaBand.bitwiseAnd(Math.pow(2, 1)))
                          .neq(0)
                          .rename('cloudBQAMask');

    return ee.Image(cloudMask);
};

/**
 * @name
 *      cloudBQAMask
 * @description
 *
 * @argument
 *
 * @example
 *
 * @returns
 *      ee.Image
 */
/**
 * Función que incorpora la banda cloudBQAMask a la imagen de entrada.
 *
 * Dependencias externas: cloudBQAMaskSr.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
var cloudBQAMask = function (image) {

    var cloudMask = cloudBQAMaskSr(image);

    return image.addBands(ee.Image(cloudMask));
};

/**
 * @name
 *      shadowBQASrLX
 * @description
 *
 * @argument
 *
 * @example
 *
 * @returns
 *      ee.Image
 */
/**
 * Función que extrae la máscara de sombra del bit 4 de pixel_qa.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
var shadowBQAMaskSrLX = function (image) {

    var qaBand = image.select(['pixel_qa']);

    var cloudShadowMask = qaBand.bitwiseAnd(Math.pow(2, 4))
                                .neq(0)
                                .rename('shadowBQAMask');

    return ee.Image(cloudShadowMask);
};

/**
 * @name
 *      cloudBQAMask
 * @description
 *
 * @argument
 *
 * @example
 *
 * @returns
 *      ee.Image
 */
/**
 * Función que agrega shadowBQAMask según el satélite; para Sentinel-2 usa una banda de ceros.
 *
 * Dependencias externas: shadowBQAMaskSrLX.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
var shadowBQAMask = function (image) {

    var cloudShadowMask = ee.Algorithms.If(
        ee.String(image.get('satellite_name')).slice(0, 10).compareTo('Sentinel-2').not(),
        //  Verdadero
        ee.Image(0).mask(image.select(0)).rename('shadowBQAMask'),
        //  Falso
        shadowBQAMaskSrLX(image)
    );

    return image.addBands(ee.Image(cloudShadowMask));
    
};

/**
 * @name
 *      getMasks
 * @description
 *
 * @argument
 *      Objeto que contiene los atributos
 *          @attribute collection {ee.ImageCollection}
 *          @attribute cloudBQA {Boolean}
 *          @attribute cloudScore {Boolean}
 *          @attribute shadowBQA {Boolean}
 *          @attribute shadowTdom {Boolean}
 *          @attribute zScoreThresh { Float}
 *          @attribute shadowSumThresh { Float}
 *          @attribute dilatePixels { Integer}
 *          @attribute cloudHeights {ee.List}
 *          @attribute cloudBand {String}
 * @example
 *      var obj = {
 *          'collection': collection,
 *          'cloudBQA': true,
 *          'cloudScore': true,
 *          'shadowBQA': true,
 *          'shadowTdom': true,
 *          'zScoreThresh': -1,
 *          'shadowSumThresh': 0.5,
 *          'dilatePixels': 2,
 *          'cloudHeights': ee.List.sequence(200, 10000, 500),
 *          'cloudBand': 'cloudScoreMask'
 *      };
 *
 *      var collectionWithMasks = getMasks(obj);
 * @returns
 *      ee.ImageCollection
 */
/**
 * Función que añade las máscaras de nubes y sombras seleccionadas mediante QA, cloudScore y TDOM.
 *
 * Dependencias externas: cloudBQAMask, cloudProject, cloudScore, shadowBQAMask, tdom.
 *
 * @param {Object} obj - Opciones utilizadas: cloudBQA, cloudScore, collection, shadowBQA,
 * shadowTdom, zScoreThresh, shadowSumThresh, dilatePixels, cloudHeights, cloudBand.
 * @returns {ee.ImageCollection} Colección preparada con los filtros, bandas y máscaras indicados.
 */
var getMasks = function (obj) {

    //  Máscara de nubes
    var collection = ee.Algorithms.If(obj.cloudBQA,
        ee.Algorithms.If(obj.cloudScore,
            //  cloudBQA y cloudScore son true.
            obj.collection.map(cloudBQAMask).map(cloudScore),
            //  cloudBQA es true y cloudScore es false.
            obj.collection.map(cloudBQAMask)),
        //  cloudBQA es false y cloudScore es true.
        obj.collection.map(cloudScore));

    collection = ee.ImageCollection(collection);

    //  Máscara de sombras de nubes
    collection = ee.Algorithms.If(obj.shadowBQA,
        ee.Algorithms.If(obj.shadowTdom,
            //  shadowBQA y shadowTdom son true.
            tdom({
                'collection': collection.map(shadowBQAMask),
                'zScoreThresh': obj.zScoreThresh,
                'shadowSumThresh': obj.shadowSumThresh,
                'dilatePixels': obj.dilatePixels,
            }),
            //  shadowBQA es true y shadowTdom es false.
            collection.map(shadowBQAMask)),
        //  shadowBQA es false y shadowTdom es true.
        tdom({
            'collection': collection,
            'zScoreThresh': obj.zScoreThresh,
            'shadowSumThresh': obj.shadowSumThresh,
            'dilatePixels': obj.dilatePixels,
        }));

    collection = ee.ImageCollection(collection);  //.map(scaleFactors);

    /**
     * Función que proyecta las sombras de una imagen usando las opciones del bloque getMasks.
     *
     * Dependencias externas: cloudProject, obj.
     *
     * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
     * @returns {ee.Image} Imagen resultante de las operaciones descritas.
     */
    var getShadowTdomMask = function (image) {

        image = cloudProject({
            'image': image,
            'shadowSumThresh': obj.shadowSumThresh,
            'dilatePixels': obj.dilatePixels,
            'cloudHeights': obj.cloudHeights,
            'cloudBand': obj.cloudBand,
        });

        return image;
    };

    collection = ee.Algorithms.If(
        obj.shadowTdom,
        collection.map(getShadowTdomMask),
        collection);

    return ee.ImageCollection(collection);

};

/**
 * DEPENDENCIAS, RECURSOS E INSUMOS
 * ------------------------------------------------------------------------------------------------------------------
 */

// ****
var bns = require('users/mapbiomasperu/mapbiomas-lulc:collection-3/step-1-mosaics/modules/BandNames.js');
var col = require('users/mapbiomasperu/mapbiomas-lulc:collection-3/step-1-mosaics/modules/Collection.js');
var dtp = require('users/mapbiomasperu/mapbiomas-lulc:collection-3/step-1-mosaics/modules/DataType.js');
var ind = require('users/mapbiomasperu/mapbiomas-lulc:collection-3/step-1-mosaics/modules/SpectralIndexes.js');
var mis = require('users/mapbiomasperu/mapbiomas-lulc:collection-3/step-1-mosaics/modules/Miscellaneous.js');
var mos = require('users/mapbiomasperu/mapbiomas-lulc:collection-3/step-1-mosaics/modules/Mosaic.js');
var sma = require('users/mapbiomasperu/mapbiomas-lulc:collection-3/step-1-mosaics/modules/SmaAndNdfi.js');

/**
 * Función que prepara las escenas Landsat del periodo y carta, excluye la lista negra y añade índices.
 *
 * Dependencias externas: bns, col, getMasks, ind, scaleFactors, sma.
 *
 * @param {Object} param - Opciones utilizadas: startYear, endYear, regionMosaic, gridName,
 * cloudCoverThreshold, shadowThreshold, cloudThreshold, satellite.
 * @param {Array<string>} blackList - Identificadores system:index de las escenas que se excluyen.
 * @param {ee.Feature|ee.FeatureCollection} grid - Carta Landsat usada para limitar las escenas.
 * @returns {ee.ImageCollection} Colección preparada con los filtros, bandas y máscaras indicados.
 */
var getImages = function (param, blackList, grid) {
    var options = {

        dates: {
            t0: param.startYear,
            t1: param.endYear
        },

        collection: null,

        regionMosaic: param.regionMosaic,
        gridName: param.gridName,
        cloudCover: param.cloudCoverThreshold,
        shadowSum: param.shadowThreshold,
        cloudThresh: param.cloudThreshold,
        
        blackList: blackList,

        imageList: [],

        collectionid: param.satellite.toLowerCase(),

        collectionIds: {
            'l4': [
                'LANDSAT/LT04/C02/T1_L2'
            ],
            'l5': [
                'LANDSAT/LT05/C02/T1_L2'
            ],
            'l7': [
                'LANDSAT/LE07/C02/T1_L2'
            ],
            'l8': [
                'LANDSAT/LC08/C02/T1_L2'
            ],
            'l9': [
                'LANDSAT/LC09/C02/T1_L2'
            ],
            'lx': [
                'LANDSAT/LT05/C02/T1_L2',
                'LANDSAT/LE07/C02/T1_L2'
            ],
            'ly': [
                'LANDSAT/LC08/C02/T1_L2',
                'LANDSAT/LC09/C02/T1_L2'
            ],
        },

        endmembers: {
            'l4': sma.endmembers['landsat-4'],
            'l5': sma.endmembers['landsat-5'],
            'l7': sma.endmembers['landsat-7'],
            'l8': sma.endmembers['landsat-8'],
            'l9': sma.endmembers['landsat-9'],
            'lx': sma.endmembers['landsat-5'],
            'ly': sma.endmembers['landsat-8'],
        },

        bqaValue: {
            'l4': ['QA_PIXEL', Math.pow(2, 5)],
            'l5': ['QA_PIXEL', Math.pow(2, 5)],
            'l7': ['QA_PIXEL', Math.pow(2, 5)],
            'l8': ['QA_PIXEL', Math.pow(2, 5)],
            'l9': ['QA_PIXEL', Math.pow(2, 5)],
            'lx': ['QA_PIXEL', Math.pow(2, 5)],
            'ly': ['QA_PIXEL', Math.pow(2, 5)],
        },
        bandIds: {
            'LANDSAT/LT04/C02/T1_L2': 'l4_sr2',
            'LANDSAT/LT05/C02/T1_L2': 'l5_sr2',
            'LANDSAT/LE07/C02/T1_L2': 'l7_sr2',
            'LANDSAT/LC08/C02/T1_L2': 'l8_sr2',
            'LANDSAT/LC09/C02/T1_L2': 'l9_sr2',
        },
        visParams: {
            bands: 'swir1,nir,red',
            gain: '0.008,0.006,0.02',
            gamma: 0.75
        }
    }
    
    /**
     * Función que enmascara los píxeles señalados por cualquiera de las máscaras de nubes o sombras.
     *
     * Dependencias externas: getMasks, options.
     *
     * @param {ee.ImageCollection} collection - Colección de imágenes de entrada.
     * @returns {ee.ImageCollection} Colección preparada con los filtros, bandas y máscaras
     * indicados.
     */
    var applyCloudAndSahdowMask = function (collection) {

        var collectionWithMasks = getMasks({
            'collection': collection,
            'cloudBQA': true,                                                            //  Máscara de nubes mediante los indicadores de calidad del píxel
            'cloudScore': true,                                                          //  Máscara de nubes mediante una puntuación simple de nubosidad
            'shadowBQA': true,                                                           //  Máscara de sombras de nubes mediante los indicadores de calidad del píxel
            'shadowTdom': true,                                                          //  Sombras de nubes mediante TDOM
            'zScoreThresh': -1,
            'shadowSumThresh': options.shadowSum,
            'cloudThresh':options.cloudThresh,
            'dilatePixels': 4,
            'cloudHeights': [200, 700, 1200, 1700, 2200, 2700, 3200, 3700, 4200, 4700],  // ee.List.sequence(2000, 10000, 500),
            'cloudBand': 'cloudScoreMask'                                                //'cloudScoreMask' o 'cloudBQAMask'
        });

        //  Obtiene la colección sin nubes.
        var collectionWithoutClouds = collectionWithMasks.map(
            //  Función que conserva los píxeles que ninguna máscara identifica como nube o sombra.
            function (image) {
                return image.mask(
                    image.select([
                        'cloudBQAMask',
                        'cloudScoreMask',
                        'shadowBQAMask',
                        'shadowTdomMask'
                    ]).reduce(ee.Reducer.anyNonZero()).eq(0)
                );
            }
        );

        return collectionWithoutClouds;
    };

    /**
     * Función que enmascara la imagen usando el bit QA configurado para el sensor.
     *
     * Dependencias externas: options.
     *
     * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
     * @returns {ee.Image} Imagen resultante de las operaciones descritas.
     */
    var applySingleCloudMask = function (image) {

        return image.mask(
            image.select(options.bqaValue[options.collectionid][0])
                .bitwiseAnd(options.bqaValue[options.collectionid][1]).not());
                
    };

    /**
     * Función que carga un sensor, normaliza bandas, excluye escenas y calcula fracciones e índices.
     *
     * Dependencias externas: applyCloudAndSahdowMask, bns, col, grid, ind, options, scaleFactors,
     * sma.
     *
     * @param {string} collectionid - Identificador de la colección del sensor.
     * @returns {ee.ImageCollection} Colección preparada con los filtros, bandas y máscaras
     * indicados.
     */
    var processCollection =  function (collectionid) {

        var spectralBands = ['blue', 'red', 'green', 'nir', 'swir1', 'swir2'];

        var objLandsat = {
            'collectionid': collectionid,
            'geometry':     grid.geometry(),
            'dateStart':    options.dates.t0.slice(0, 4)+'-01-01',
            'dateEnd':      options.dates.t1.slice(0, 4)+'-12-31',
            'cloudCover':   options.cloudCover,
        };

        var bands = bns.get(options.bandIds[collectionid]);

        var collection = col.getCollection(objLandsat)
            .select(bands.bandNames, bands.newNames)
            .filter(ee.Filter.inList('system:index', options.blackList).not());
            
         collection = collection.map(scaleFactors);
         collection = applyCloudAndSahdowMask(collection)
                     .select(spectralBands);

        //  Aplica el análisis de mezclas espectrales (SMA).
        collection = collection.map(
            //  Función que añade las fracciones espectrales del sensor seleccionado.
            function (image) {
                return sma.getFractions(image,
                    options.endmembers[options.collectionid]);
            }
        );

        //  Calcula los índices de mezclas espectrales.
        collection = collection
            .map(sma.getNDFI)
            .map(sma.getSEFI)
            .map(sma.getWEFI)
            .map(sma.getFNS);

        //  Calcula los índices espectrales.
        collection = collection
            .map(ind.getCAI)
            .map(ind.getEVI2)
            .map(ind.getGCVI)
            .map(ind.getHallCover)
            .map(ind.getHallHeigth)
            .map(ind.getNDVI)
            .map(ind.getNDWI)
            .map(ind.getPRI)
            .map(ind.getSAVI);

        return collection
    }
    
    /**
     * Función que combina las colecciones procesadas de los sensores seleccionados en options.
     *
     * Dependencias externas: options, processCollection.
     *
     * @returns {ee.ImageCollection} Colección preparada con los filtros, bandas y máscaras
     * indicados.
     */
    var makeCollection = function () {

        var collection = processCollection(
                     options.collectionIds[options.collectionid][0]);

        //  Rellena los datos enmascarados con el mosaico secundario (+L5 o +L7).
        if (options.collectionIds[options.collectionid].length == 2) {
            var collection2 = processCollection(
                options.collectionIds[options.collectionid][1]);

            collection = collection.merge(collection2);
        }

      return collection;
    };

    var coll = makeCollection();

    var coll_median = coll.filterDate(options.dates.t0, options.dates.t1);
    //  print(coll_median)
    
    return coll_median
}

// ****

var collection_without_blacklist = getImages(param, [],grid);
var collection_with_blacklist = getImages(param, blackList,grid);

print('collection sin blackList:', collection_without_blacklist);
print('collection con blackList:', collection_with_blacklist);

//  Map.centerObject(grid, 10);

/**
 * VISUALIZACIÓN, CONTROL DE CALIDAD Y ESTADÍSTICAS
 * ------------------------------------------------------------------------------------------------------------------
 */

/**
 * Despliega en el mapa los mosaicos y polígonos necesarios
 * para la visualización
 */

Map.addLayer(
    grid.style({ fillColor: 'f8fc03', color: 'f8fc0300'}), 
    {}, 'Background'
);

Map.addLayer(
  collection_without_blacklist.median().clip(region).clip(grid),
  { 
    bands: 'swir1,nir,red',
    gain: '0.08,0.06,0.2'
  },
  'MOSAIC',
  true
);
                    
Map.addLayer(
  collection_with_blacklist.median().clip(region).clip(grid),
  {
    bands: 'swir1,nir,red',
    gain: '0.08,0.06,0.2'
  },
  'MOSAIC BLACK LIST',
  true 
);

Map.addLayer(
    region.style({ fillColor: '#ff000000', color: 'f59e42'}),
    {}, 'Regions ' + param.country, false
);

/**
 * Despliega las escenas landsat disponibles para cada mosaico, de manera que
 * se puede visualizar cómo afecta la calidad del mosaico
 */
collection_with_blacklist.reduceColumns(ee.Reducer.toList(), ['system:index'])
  .get('list')
  .evaluate(
      //  Función que muestra las escenas seleccionadas por identificador para inspeccionar la lista negra.
      function(ids){
          ids.forEach(
              //  Función que muestra las escenas seleccionadas por identificador para inspeccionar la lista
              //  negra.
              function(imageid){
                  var image = collection_with_blacklist.filterMetadata('system:index', 'equals', imageid);
                  image = image.mosaic()  //.clip(paises);
                  Map.addLayer(image,
                    {
                      bands: 'swir1,nir,red',
                      gain: '0.08,0.06,0.2'
                    },
                    imageid,
                    false
                  );
                  print(imageid);
              }
          );
      }  
  );
  