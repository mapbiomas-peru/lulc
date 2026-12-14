/**** Start of imports. If edited, may not auto-convert in the playground. ****/
var geometry_11 = 
    /* color: #d63000 */
    /* shown: false */
    ee.FeatureCollection(
        [ee.Feature(
            ee.Geometry.Polygon(
                [[[-70.30947571356651, 2.294272817961065],
                  [-70.32870178778526, 2.2949589128903582],
                  [-70.3307617243087, 2.279178646414297],
                  [-70.31153565008995, 2.2771203380086624]]]),
            {
              "id": 11,
              "system:index": "0"
            }),
        ee.Feature(
            ee.Geometry.Polygon(
                [[[-70.10691528876183, 2.128914570681864],
                  [-70.13026123602745, 2.1296007420964234],
                  [-70.12545471747276, 2.1069569246605337],
                  [-70.1110351618087, 2.109015467176341]]]),
            {
              "id": 11,
              "system:index": "1"
            }),
        ee.Feature(
            ee.Geometry.Point([-77.51789436162298, -9.908292525168555]),
            {
              "id": 11,
              "system:index": "2"
            })]),
    complementarias = ee.FeatureCollection("projects/mapbiomas-raisg/MAPBIOMAS-PERU/COLECCION2/MUESTRAS/GEOMETRIAS_COMPLEMENTARIAS/ESTABLES/polygons-1985-2022-70401-PERU-1"),
    geometry_21 = 
    /* color: #81d626 */
    /* shown: false */
    ee.FeatureCollection(
        [ee.Feature(
            ee.Geometry.Polygon(
                [[[-79.52777321715466, -5.071791998137953],
                  [-79.52605660338513, -5.07132177746659],
                  [-79.52592785735241, -5.069184406462861],
                  [-79.52685053725354, -5.068564567548685],
                  [-79.52800925154797, -5.067923354252988],
                  [-79.52976878066174, -5.066897411656213],
                  [-79.53043396849743, -5.067346261742747],
                  [-79.53135664839856, -5.068414951169944],
                  [-79.52880318541638, -5.070808809070891]]]),
            {
              "id": 21,
              "system:index": "0"
            }),
        ee.Feature(
            ee.Geometry.Polygon(
                [[[-79.53321589662923, -5.106888533240103],
                  [-79.53167094423665, -5.106952650716243],
                  [-79.53164948656453, -5.106354220689604],
                  [-79.52978266909017, -5.106503828248629],
                  [-79.52967538072957, -5.108555585535434],
                  [-79.52727212145223, -5.108662447714179],
                  [-79.52737940981282, -5.107294610480678],
                  [-79.5278085632552, -5.107187748073887],
                  [-79.52787293627156, -5.1038108868460865],
                  [-79.53345193102254, -5.10385363203603],
                  [-79.53334464266194, -5.106482455742338]]]),
            {
              "id": 21,
              "system:index": "1"
            })]);
/***** End of imports. If edited, may not auto-convert in the playground. *****/
/**
 * @título
 * CLASIFICACIÓN CONDICIONAL
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Mapa general
 *
 * @Descripción
 * Genera una clasificación preliminar de cobertura y uso de suelo
 * para una región de clasificación definida mediante un clasificador
 * bosques aleatorios.
 *
 * El proceso utiliza mosaicos anuales, muestras de entrenamiento,
 * muestras complementarias y un conjunto de variables espectrales,
 * índices espectrales, variables topográficas y espaciales.
 *
 * Se pueden aplicar filtros opcionales de postclasificación basados
 * en pendiente y altitud para ajustar determinadas clases, usado generalmente en bioma Andes.
 *
 * @parámetros_de_usuario {Object} param
 * Parámetros de configuración del procesamiento:
 *
 *   - theme {String}: Nombre del producto de cobertura y uso de suelo.
 *   - regionId {Number}: Identificador de la región de clasificación.
 *   - numberOfTrees {Number}: Número de árboles utilizados por el clasificador bosques aleatorios.
 *   - sampleVersion {Number}: Versión de las muestras de entrenamiento de entrada.
 *   - outputVersion {Number}: Versión de la clasificación de salida.
 *   - tileScale {Number}: Escala de procesamiento utilizada en las operaciones de muestreo.
 *
 *   - additionalStableSamples {Object}: Configuración opcional de muestras complementarias.
 *       - geometryEdits {Array<ee.FeatureCollection>}: Polígonos utilizados para generar muestras de entrenamiento adicionales.
 *       - classIds {Array<Number>}: Clase asignada a cada polígono.
 *       - pointsPerPolygon {Array<Number>}: Número de muestras generadas por polígono.
 *
 *   - previewYears {Array<Number>}: Años seleccionados para visualizar en el mapa.
 *   - processingYears {Array<Number>}: Años que serán procesados y clasificados.
 *   - driveFolder {String}: Carpeta de Google Drive utilizada para las exportaciones.
 *
 *   - exportOptions {Object}: Configuración de exportaciones.
 *       - variableImportance {Boolean}: Habilita la exportación de las tablas de importancia de variables del clasificador bosques aleatorios.
 *       - toDrive {Boolean}: Habilita la exportación de la imagen de clasificación a Google Drive.
 *
 *   - enabled {Boolean}: Habilita una zona de influencia de 250 m alrededor de la región de clasificación.
 *
 *   - fillMissingMosaicValues {Boolean}: Habilita el relleno de valores faltantes de los mosaicos antes de la clasificación.
 *
 *   - statisticsExportOptions {Object}: Configuración de exportación de estadísticas de área.
 *       - enabled {Boolean}: Habilita la exportación de estadísticas de área por clase y año.
 *       - driveFolder {String}: Carpeta de Google Drive para las estadísticas de área.
 *
 *   - slopefilter {Object}: Filtro opcional de postclasificación basado en pendiente.
 *       - enabled {Boolean}: Habilita el filtro de pendiente.
 *       - slopeThreshold {Number}: Umbral mínimo de pendiente utilizado por el filtro.
 *       - sourceClassId {Number}: Clase original afectada por el filtro.
 *       - targetClassId {Number}: Clase asignada cuando se cumple la condición
 *         de pendiente.
 *
 *   - wetlandSlopeFilter {Object}: Filtro opcional basado en pendiente para las clases de humedales y bosques.
 *       - enabled {Boolean}: Habilita el filtro.
 *       - wetlandSlopeThreshold {Number}: Umbral de pendiente utilizado para reclasificar las áreas de humedales.
 *       - forestSlopeThreshold {Number}: Umbral de pendiente utilizado para reclasificar las áreas de bosque.
 *
 *   - AltitudeFilter {Object}: Filtro opcional de postclasificación basado en altitud.
 *       - enabled {Boolean}: Habilita el filtro de altitud.
 *       - altitudeThreshold {Number}: Umbral de altitud.
 *       - sourceClassId {Number}: Clase original afectada por el filtro.
 *       - targetClassId {Number}: Clase asignada cuando se cumple la condición de altitud.
 *
 *   - inverseAltitudeFilter {Object}: Filtro opcional inverso basado en altitud.
 *       - enabled {Boolean}: Habilita el filtro inverso de altitud.
 *       - altitudeThreshold {Number}: Umbral de altitud.
 *       - sourceClassId {Number}: Clase original afectada por el filtro.
 *       - targetClassId {Number}: Clase asignada cuando se cumple la condición inversa de altitud.
 *
 * @notas_adicionales
 * geometry_11: colección de polígonos para generar muestras complementarias. Requiere la propiedad id;
 * additionalSamples define la clase y cantidad de puntos de cada colección.
 * geometry_21: colección de polígonos para generar muestras complementarias. Requiere la propiedad id;
 * additionalSamples define la clase y cantidad de puntos de cada colección.
 * Geometrías importadas sin uso en el procesamiento actual: complementarias.
 *
 * @autor
 * VPLL
 *
 * @actualización
 * Valeria Llactayo - 02/2024 - Actualización de la Colección 3.
 * Lucy Flores - 11/2025 - Actualización para la Colección 4.
 * Valeria Llactayo - 11/2025 - Actualización de la Colección 4.
 *
 * @versión
 * Colección 4
 */

/**
 * PARÁMETROS DE USUARIO
 * ------------------------------------------------------------------------------------------------------------------
 */

var param = {
  theme                   : 'land-cover-classification',  //  Nombre del producto de cobertura y uso de suelo.
  regionId                : 70508,                        //  ID de región a clasificar.
  numberOfTrees           : 60,                           //  Número de árboles.
  sampleVersion           : 3,                            //  Versión de entrada.
  outputVersion           : 1,                            //  Versión de salida.
  tileScale               : 4,                            //  Escala de procesamiento utilizada en las operaciones de muestreo.
  additionalStableSamples : {                             //  Muestras complementarias. Deben ser de tipo FeatureCollection y la propiedad debe ser 'id'
    //  Polígonos donde se crearán los nuevos puntos
    polygons         : [geometry_11, geometry_21],
    //  Clase que se asignará a cada polígono (mismo orden que los polígonos)
    classIds         : [ 11, 21],
    //  Cantidad de muestras para cada polígono, en el mismo orden.
    pointsPerPolygon : [500,700]
  },
  //  Coloque los años a visualizar en el mapa.
  previewYears            : [
    1986, 1990, 2000, 2010, 2017, 2018, 2022,2024,2025
    ],
  exportOptions           : {                             //  Opciones para exportar los resultados.
    driveFolder        : 'RF-PRELIMINAR-CLASSIFICATION',  //  Nombre de la carpeta de exportación en Drive.
    variableImportance : false,                           //  Exporta la importancia de las variables del clasificador.
    toDrive            : false                            //  Exporta los resultados a Google Drive.
  },
  regionBuffer            : {                             //  Ampliación del límite de la región de trabajo.
    enabled: false  //  Si se pone true se va a generar una zona de influencia de 250m en la region de clasificación.
  },
  fillMissingMosaicValues : false,                        //  Habilita el relleno de valores faltantes de los mosaicos antes de la clasificación.
  statisticsExportOptions : {                             //  Habilita la opción de exporta el área de la clasificación preliminar.
    enabled     : true,         //  Activa esta opción; usa false para desactivarla.
    driveFolder : 'MB-C3-Area'  //  Nombre de la carpeta de exportación en Drive.
  },
  slopeFilter             : {                             //  Condicional de reclasificación usando un valor mínimo de pendiente (slope).
    enabled        : false,  //  Activa esta opción; usa false para desactivarla.
    slopeThreshold : 10,     //  Si la pendiente es mayor a 10 se remapea
    sourceClassId  : 33,     //  Por defecto para la clase agua
    targetClassId  : 25      //  Clase que cambiara los píxeles de agua en zonas de zombra
  },
  wetlandSlopeFilter      : {                             //  Condicional de reclasificación para dos clases usndo dos valores referencial de pendiente
    enabled               : false,  //  Activa esta opción; usa false para desactivarla.
    wetlandSlopeThreshold : 17,     //  Por debajo de este valor, la clase 3 se reclasifica a 11
    forestSlopeThreshold  : 20      //  Por encima de este valor, la clase 11 se reclasifica a 3
  },
  altitudeFilter          : {                             //  Condicional de altitud
    enabled           : false,  //  Activa esta opción; usa false para desactivarla.
    altitudeThreshold : 2100,   //  Si la class_origin esta a mas del Altitude_thr, se remapea a class_reclass
    sourceClassId     : 4,      //  Clase original que se reclasificará.
    targetClassId     : 12      //  Clase de reemplazo para los píxeles seleccionados.
  },
  inverseAltitudeFilter   : {                             //  Si la class_origin esta a menos del Altitude_thr, se remapea a class_reclass
    enabled           : false,  //  Activa esta opción; usa false para desactivarla.
    altitudeThreshold : 3800,   //  Altitud de referencia para la reclasificación.
    sourceClassId     : 12,     //  Clase original que se reclasificará.
    targetClassId     : 25      //  Clase de reemplazo para los píxeles seleccionados.
  },
  //  Años a procesar
  processingYears         : [
    1985, 1986, 1987, 1988, 1989, 1990, 1991, 1992, 1993, 1994, 1995,
    1996, 1997, 1998, 1999, 2000, 2001, 2002, 2003, 2004, 2005, 2006, 
    2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017,
    2018, 2019, 2020, 2021, 2022, 2023, 2024,2025
    ]
};

var variables= [
  "blue_median",
  "green_dry",
  "green_median",
  "green_min",
  "red_dry",
  "red_median",
  "red_min",
  "red_wet",
  "nir_dry",
  "nir_median",
  "nir_min",
  "nir_stdDev",
  "nir_wet",
  "swir1_dry",
  "swir1_median",
  "swir1_min",
  "swir1_wet",
  "swir2_dry",
  "swir2_median",
  "swir2_min",
  "swir2_wet",
  "ndfi_amp",
  "ndfi_dry",
  "ndfi_median",
  "ndfi_stdDev",
  "ndfi_wet",
  "ndfib_amp",
  "ndfib_median",
  "gv_amp",
  "gv_median",
  "gv_stdDev",
  "gvs_dry",
  "gvs_median",
  "gvs_stdDev",
  "gvs_wet",
  "npv_median",
  "npv_stdDev",
  "shade_median",
  "snow_median",
  "snow_min",
  "soil_amp",
  "soil_median",
  "soil_stdDev",
  "fns_dry",
  "fns_stdDev",
  "gcvi_dry",
  "gcvi_median",
  "gcvi_wet",
  "pri_dry",
  "pri_median",
  "evi2_amp",
  "evi2_dry",
  "evi2_median",
  "evi2_stdDev",
  "evi2_wet",
  "ndvi_amp",
  "ndvi_dry",
  "ndvi_median",
  "ndvi_stdDev",
  "ndvi_wet",
  "ndsi_min",
  "ndwi_gao_amp",
  "ndwi_gao_dry",
  "ndwi_gao_wet",
  "ndwi_mcfeeters_amp",
  "ndwi_mcfeeters_median",
  "savi_dry",
  "savi_median",
  "savi_stdDev",
  "savi_wet",
  "sefi_dry",
  "sefi_median",
  "sefi_stdDev",
  "wefi_amp",
  "wefi_stdDev",
  "wefi_wet",
  "hallcover_median",
  "textG_median",
  "cai_max",
  "cai_median",
  "cai_min",
  "gli_dry",
  "gli_max",
  "gli_median",
  "gli_min",
  "mndwi_dry",
  "mndwi_max",
  "mndwi_median",
  "mndwi_wet",
  "ndbi_dry",
  "ndbi_max",
  "ndbi_median",
  "ndbi_min",
  "ndgb_dry",
  "ndgb_max",
  "ndgb_median",
  "ndgb_stdDev",
  "ndgb_wet",
  "ndmi_dry",
  "ndrb_min",
  "ndrb_stdDev",
  "ndrb_wet",
  "ndsi2_dry",
  "ndsi2_max",
  "ndsi2_min",
  "ndsi2_wet",
  "cloud_median",
  "cai_wet_min",
  "green_dry_qmo",
  "green_wet_min",
  "green_wet_qmo",
  "ndwi_gao_dry_min",
  "ndwi_gao_wet_max",
  "ndwi_gao_wet_min",
  "ndwi_gao_wet_qmo",
  "nir_dry_qmo",
  "nir_wet_qmo",
  "red_dry_max",
  "red_dry_min",
  "red_dry_qmo",
  "red_wet_max",
  "swir1_dry_max",
  "swir1_dry_qmo",
  "swir1_wet_max",
  "swir1_wet_min",
  "swir1_wet_qmo",
  "swir2_dry_min",
  "swir2_dry_qmo",
  "swir2_wet_max",
  "swir2_wet_qmo",
  "altitude",
  "slope",
  "longitude",
  "latitude",
  //"hand30_100",
  //"hand30_1000",
  //"hand30_5000",
  //"hand90_1000",
  //"water_HAND_0m",
  //"water_HAND_1m",
  //"water_HAND_2m",
  //"water_HAND_5m",
  //"water_HAND_10m",
  "slppost",
  "shademask2"
  //"ndmi_max",
  //"ndmi_median",
  //"ndmir_max",
  //"ndmir_median",
  //"ndmir_min",
  //"ndmir_stdDev",
  //"ndmir_wet",
  //"ndsi_median",
  //"ndwi_gao_median",
  //"nuaci_median",
  //"ndsi2_median",
  ];
  
/**
 * DEPENDENCIAS, RECURSOS E INSUMOS
 * ------------------------------------------------------------------------------------------------------------------
 */

/**
 * Importación del módulo CollectionDirectories
 */
var dirs = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/CollectionDirectories.js');
var paths = dirs.listpaths('PERU');

/**
 * Importa las muestras adicionales de la colección anterior.
 */
 
/**
 * FILTROS, REMAPEOS Y CORRECCIONES
 * ------------------------------------------------------------------------------------------------------------------
 */

//  Función para remapear las geometrías según idFrom y remapTo
/**
 * Función que actualiza el atributo id según las listas de equivalencia y conserva los códigos no incluidos.
 *
 * @param {ee.Feature} geometry - Entidad cuyo atributo id se remapea.
 * @param {Array<number>|ee.List} idFrom - Códigos originales de la tabla de equivalencias.
 * @param {Array<number>|ee.List} remapTo - Códigos de destino en el mismo orden que los
 * originales.
 * @returns {ee.Feature} Entidad con los atributos actualizados.
 */
var remapGeometries = function(geometry, idFrom, remapTo) {
    var newId = ee.Algorithms.If(
        ee.List(idFrom).indexOf(geometry.get('id')).neq(-1),                //  Comprueba si «id» está en idFrom.
        ee.List(remapTo).get(ee.List(idFrom).indexOf(geometry.get('id'))),  
        geometry.get('id')                                                  
    );
    
    newId = ee.Number(newId).int();
    
    return geometry.set('id', newId);
};

/**
 * Obtiene el vector de la región y la máscara.
 */
var region = ee.FeatureCollection(paths.regionVector);
region = region.filterMetadata("id_regionC", "equals", param.regionId);

if(param.regionBuffer.enabled){
  //  Función que expande la geometría de la entidad con una zona de influencia de 250 metros.
  region = region.map(function(fea){
    return fea.buffer(250)
  })
}

/**
 * PREPARACIÓN DE DATOS Y FUNCIONES AUXILIARES
 * ------------------------------------------------------------------------------------------------------------------
 */

var regionMask = region
  //  Función que asigna version = 1 para rasterizar la cobertura de la entidad.
  .map(function(item) {
    return item.set('version', 1);
  })
  .reduceToImage(['version'], ee.Reducer.first());

var geom = ee.FeatureCollection(
    region.geometry().bounds()
  )
  //  Función que asigna version = 1 para rasterizar la cobertura de la entidad.
  .map(function(item) {
    return item.set('version', 1);
  })
  .reduceToImage(['version'], ee.Reducer.first());
 
/**
 * Datos de entrada
 */
//  Parámetros
var country = 'peru';
var regionId = param.regionId;
var nBands = variables.length;
var versionOutput = param.outputVersion;
var trees = param.numberOfTrees;
var additionalSamples = param.additionalStableSamples;
var yearsPreview = param.previewYears;
var driveFolder = param.driveFolder;
var samplesVersion = param.sampleVersion;

//  Rutas
var basePath = paths.classification;
var samplesPath = paths.trainingPoints
var trainingSamples = samplesPath + 'samples-' + country + '-' + regionId;
 
//  Importaciones
var palette = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/Col4-palette.js').paletteC4;
var GenaPalettes = require('users/gena/packages:palettes');
var paletteFABDEM = GenaPalettes.crameri.lajolla[50] 

//  Constantes
var years = param.processingYears

//  Inicialización de resultados
var variablesImportance = ee.FeatureCollection([]);
var classified = ee.Image(0);

/**
 * Configuración de mosaicos
 */
var mosaicRegion = param.regionId.toString().slice(0, 3);
var joinedMosaics;

  joinedMosaics = ee.ImageCollection(paths.mosaics_c4_nexgen).merge(ee.ImageCollection(paths.mosaics_c4_raisg)).merge(ee.ImageCollection(paths.mosaics_c3_v2))  // C3_v2
    .filterMetadata('region_code', 'equals', Number(mosaicRegion));


/**
 * Función que rellena cada banda con ceros donde blue_median es cero, conservando sus nombres.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
var unmaskMosaic = function(image) {
    var blue = image.select('blue_median').rename(['constant']);
    var bluemask = blue.updateMask(blue.eq(0));
    var bands = image.bandNames();
    
    return ee.ImageCollection(
        bands
        //  Función que rellena la banda con la máscara azul y conserva su nombre.
        .map(function(band) {
          var imgBand = image.select([band]).rename(['constant']);
          return bluemask.blend(imgBand).rename([band]);  
        })
      )
      .toBands()
      .rename(bands);

  };

/**
 * Función que extrae muestras adicionales de los polígonos y asigna la clase reference correspondiente.
 *
 * Dependencias externas: param.
 *
 * @param {ee.Image} mosaic - Mosaico anual con las variables que se muestrean.
 * @param {Object} additionalSamples - Listas paralelas polygons, classes y points para el
 * muestreo adicional.
 * @returns {ee.FeatureCollection} Colección de entidades resultante del cálculo o muestreo.
 */
var resampleCover = function(mosaic, additionalSamples) {
  
  var polygons = additionalSamples.polygons,
      classIds = additionalSamples.classIds,
      points = additionalSamples.pointsPerPolygon,
      newSamples = [];
  
  //  Función que muestrea el polígono y agrega sus puntos a las muestras adicionales.
  polygons.forEach(function(polygon, i) {
    
    var newSample = mosaic.sample({
      numPixels: points[ i ],
      region: polygon,
      scale: 30,
      projection: 'EPSG:4326',
      seed: 1,
      geometries: true,
      tileScale:param.tileScale
    })
    //  Función que asigna la clase de referencia correspondiente al polígono.
    .map(function(item) {
       return item.set('reference', classIds[ i ]) 
    });
    
    newSamples.push(newSample);

  });
  
  return ee.FeatureCollection(newSamples).flatten();

};

/**
 * Función que extrae muestras adicionales según additionalSamples y asigna reference a cada punto.
 *
 * Dependencias externas: param.
 *
 * @param {ee.Image} mosaic - Mosaico anual con las variables que se muestrean.
 * @param {Object} additionalSamples - Listas paralelas polygons, classes y points para el
 * muestreo adicional.
 * @param {*} npoint - Parámetro de la firma que esta implementación no utiliza.
 * @returns {ee.FeatureCollection} Colección de entidades resultante del cálculo o muestreo.
 */
  var resampleCover_lastColl = function(mosaic, additionalSamples, npoint) {
    
    var polygons = additionalSamples.polygons,
        classIds = additionalSamples.classIds,
        points = additionalSamples.pointsPerPolygon,
        newSamples = [];
    
    polygons.forEach(function(polygon, i) {
      
      var newSample = mosaic.sample({
        numPixels : points[i],
        region    : polygon,
        scale     : 30,
        projection: 'EPSG:4326',
        seed      : 1,
        geometries: true,
        tileScale : param.tileScale
      })
      .map(function(item) {
        return item.set('reference', classIds[i]);
      });
      
      newSamples.push(newSample);
    });
    
    return ee.FeatureCollection(newSamples).flatten();
  };

  //  Importar datos de altitud
  var altitude = ee.Image('JAXA/ALOS/AW3D30_V1_1')
    .select('AVE')
    .rename('altitude');
      
  var slope = ee.Terrain.slope(altitude).int8()
    .rename('slope');
    
    /**
     * Hand
     */

    var hand30_100 = ee.ImageCollection('users/gena/global-hand/hand-100');
    var srtm = ee.Image("USGS/SRTMGL1_003");
    var hand30_1000 =  ee.Image("users/gena/GlobalHAND/30m/hand-1000");
    var hand90_1000 = ee.Image("users/gena/GlobalHAND/90m-global/hand-1000");
    var hand30_5000 = ee.Image("users/gena/GlobalHAND/30m/hand-5000");
    var fa = ee.Image("users/gena/GlobalHAND/90m-global/fa");
    var jrc = ee.Image("JRC/GSW1_0/GlobalSurfaceWater");
    var HS_fa = ee.Image("WWF/HydroSHEDS/15ACC");
    var HS_fa30 = ee.Image("WWF/HydroSHEDS/30ACC");
    var demUk = ee.Image("users/gena/HAND/test_uk_DSM");

    hand30_100 = hand30_100.mosaic().focal_mean(0.1);
    
    //  Potencial de agua
    var thresholds = [0,1,2,5,10];
    var HANDm = ee.List([]);
    //  Función que añade la máscara de agua derivada del umbral HAND.
    thresholds.map(function(th) {
      var water = hand30_100.lte(th)
        .focal_max(1)
        .focal_mode(2, 'circle', 'pixels', 5).mask(swbdMask);
        
      HANDm = HANDm.add(water.mask(water).set('hand', 'water_HAND_<_' + th + 'm'));
    });
    
    var swbd = ee.Image('MODIS/MOD44W/MOD44W_005_2000_02_24').select('water_mask');
    //Map.addLayer(swbd, {}, 'swbd mask', false);
    var swbdMask = swbd.unmask().not().focal_median(1);
    
    //  Water_hand: agua (HAND < 5 m).
    var HAND_water = ee.ImageCollection(HANDm);
    
    hand30_100  =hand30_100.rename('hand30_100');
    hand30_1000 =hand30_1000.rename('hand30_1000');
    hand30_5000 =hand30_5000.rename('hand30_5000');
    hand90_1000 =hand90_1000.rename('hand90_1000');
    HAND_water  =HAND_water.toBands().rename(['water_HAND_0m',
                                                  'water_HAND_1m',
                                                  'water_HAND_2m',
                                                  'water_HAND_5m',
                                                  'water_HAND_10m']);
            
    var Hand_bands =  hand30_100.addBands(hand30_1000)
                                .addBands(hand30_5000)
                                .addBands(hand90_1000)
                                .addBands(HAND_water);
                                
  /**
   * Latitud Longitud
   */

  var longLat = ee.Image.pixelLonLat();
  
  /**
   * ShadeMask2
   */

  var shademask2 = ee.Image("projects/mapbiomas-raisg/MOSAICOS/shademask2_v3").rename('shademask2');
  
  /**
   * slppost
   */

  var slppost = ee.Image("projects/mapbiomas-raisg/MOSAICOS/slppost2_30_v3").rename('slppost');

  /** 
   * Pendiente de FABDEM para el filtrado
   *
   */
   
  var FABDEM = ee.ImageCollection("projects/sat-io/open-datasets/FABDEM");
  var proj_FABDEM = FABDEM.first().select(0).projection();  
  var slopeFABDEM = ee.Terrain.slope(FABDEM.mosaic()
                               .setDefaultProjection(proj_FABDEM))
                               .rename('slope')

  /**
   * VISUALIZACIÓN, CONTROL DE CALIDAD Y ESTADÍSTICAS
   * ------------------------------------------------------------------------------------------------------------------
   */

  Map.addLayer(slopeFABDEM, {palette: paletteFABDEM}, 'slopeFABDEM', false)                             
  //  print(slopeFABDEM, 'slopeFABDEM')
 
  /** 
   * Altitud de FABDEM para el filtrado
   *
   */
   
  var AltFabdem = FABDEM.mosaic().setDefaultProjection(proj_FABDEM)
  Map.addLayer(AltFabdem, {palette: paletteFABDEM}, 'AltitudeFABDEM', false)
  
  /** 
   * Orientación de FABDEM para el filtrado
   *
   */
   
  var aspect = ee.Terrain.aspect(AltFabdem);
  var AspViz = { min: 0, max: 360, palette: ['00FFFF', '0000FF', 'FF00FF', 'FFFF00', 'FF0000', '00FF00'] };
  Map.addLayer(aspect, AspViz, 'Aspect', false);


/**
 * Implementación de la clasificación bosques aleatorios
 */
 
//  Función que procesa los años evaluados y prepara clasificaciones, importancia de variables y estadísticas.
ee.List(years).evaluate(function(years, error){
  
  if(error) print(error.message);
  
  var variablesImportance = ee.FeatureCollection([]);

  //  Función que prepara el mosaico anual, entrena el clasificador y acumula la clasificación obtenida.
  years.forEach(function(year) {

    var yearMosaic = joinedMosaics
      .filterMetadata('year', 'equals', year)
      .median();
      
    if(param.fillMissingMosaicValues){
      yearMosaic = unmaskMosaic(yearMosaic);
     }
     
    yearMosaic = yearMosaic
                  .addBands(altitude)
                  .addBands(slope)
                  .addBands(longLat)
                  .addBands(Hand_bands)
                  .addBands(slppost)
                  .addBands(shademask2)
                  .updateMask(regionMask);
      
    var yearMosaicRGB = yearMosaic;
    
    if(variables.length > 0) yearMosaic = yearMosaic.select(variables);
    
    var bands = yearMosaic.bandNames();
    
    var contained = bands.containsAll(ee.List(variables));

    var yearTrainingSamples = ee.FeatureCollection(
      ee.Algorithms.If(
        contained,
        ee.FeatureCollection(
          trainingSamples + '-' + year + '-' + param.sampleVersion),
        null
      )
    );

    var nClasSample = ee.List(
      ee.Algorithms.If(
        contained,
        yearTrainingSamples
          .reduceColumns(ee.Reducer.toList(), ['reference'])
          .get('list'),
        null
      )
    );

    //  Identifica el número de clases de las muestras.
    nClasSample = nClasSample.reduce(ee.Reducer.countDistinct());

    //  Incorpora las muestras adicionales.
    if(additionalSamples.polygons.length > 0){
      
      var insidePolygons = ee.FeatureCollection(additionalSamples.polygons)
        .flatten()
        .reduceToImage(['id'], ee.Reducer.first());
      
      var outsidePolygons = insidePolygons.mask().eq(0).selfMask();
      outsidePolygons = geom.updateMask(outsidePolygons);

      var outsideVector = outsidePolygons.reduceToVectors({
        reducer: ee.Reducer.countEvery(),
        geometry: region.geometry().bounds(),
        scale: 30,
        maxPixels: 1e13
      });

      var newSamples = resampleCover(yearMosaic, additionalSamples);

      yearTrainingSamples = yearTrainingSamples.filterBounds(outsideVector)
        .merge(newSamples);
    }

    //  Define el clasificador y calcula las tablas de importancia de las variables.
    var classifier = ee.Classifier.smileRandomForest({
        numberOfTrees: trees, 
        variablesPerSplit: 1
    });

    classifier = ee.Classifier(
      ee.Algorithms.If(
        contained,
        ee.Algorithms.If(
          //  Solución al problema de una única clase
          ee.Algorithms.IsEqual(nClasSample, 1),
          null,
          classifier.train(yearTrainingSamples, 'reference', bands)
        ),
        null
      )
    );

    var explainer = ee.Dictionary(
      ee.Algorithms.If(
        contained,
        ee.Algorithms.If(
          ee.Algorithms.IsEqual(nClasSample, 1) ,
          null,
          classifier.explain()
        ),
        null
      )
    );

    //  Tabla de importancia de las variables
    var importances = ee.Feature(
      ee.Algorithms.If(
        contained,
        ee.Algorithms.If(
          ee.Algorithms.IsEqual(nClasSample, 1),
          null,
          ee.Feature( null, 
            ee.Dictionary(explainer.get('importance')))
              .set('_trees', explainer.get('numberOfTrees'))
              .set('_oobError', explainer.get('outOfBagErrorEstimate'))
              .set('_year', year)
        ),
        null
      )
    );
    
    variablesImportance = variablesImportance
        .merge( ee.FeatureCollection( [ importances ] ));

    //  Calcula la clasificación.
    var img = yearMosaic.classify(classifier)
      .select(['classification'], ['classification_' + year]);
      
    var maskBand = ee.Image(27).rename('classification_' + year);

    //  Filtro de agua por pendiente
    if(param.slopeFilter.enabled){
      var steepSlopes = slopeFABDEM.gte(param.slopeFilter.slopeThreshold);
      
      img = img.where(img.eq(param.slopeFilter.sourceClassId).and(steepSlopes.eq(1)), param.slopeFilter.targetClassId).selfMask()
    }
    
    //  Filtro de humedales por pendiente
    if(param.wetlandSlopeFilter.enabled){
      var WetlandSlopes = slopeFABDEM.lte(param.wetlandSlopeFilter.wetlandSlopeThreshold);
      
      var ForestSlope = slopeFABDEM.gte(param.wetlandSlopeFilter.wetlandSlopeThreshold)
      
      img = img.where(img.eq(3).and(WetlandSlopes.eq(1)), 11)
                .where(img.eq(11).and(ForestSlope).eq(1), 3).selfMask()
    }   

    //  Filtro por altitud
    
    if(param.altitudeFilter.enabled){
      var altitudeCond = AltFabdem.gte(param.altitudeFilter.altitudeThreshold);
      
      img = img.where(img.eq(param.altitudeFilter.sourceClassId)
                .and(altitudeCond.eq(1)), param.altitudeFilter.targetClassId)
                .selfMask();
    }

    //  Filtro inverso por altitud
    
    if(param.inverseAltitudeFilter.enabled){
      var altitudeInvCond = AltFabdem.lte(param.inverseAltitudeFilter.altitudeThreshold);
      
      img = img.where(img.eq(param.inverseAltitudeFilter.sourceClassId)
                .and(altitudeInvCond.eq(1)), param.inverseAltitudeFilter.targetClassId)
                .selfMask();
    }

    classified = ee.Image(
      ee.Algorithms.If(
        contained,
        ee.Algorithms.If(
          //  Solución al problema de una única clase
          ee.Algorithms.IsEqual(nClasSample, 1),
          classified.addBands(maskBand),
          classified.addBands(img)
        ),
        classified.addBands(maskBand)
      )
    ).unmask(27).updateMask(regionMask).toByte();

    //  Muestra el mosaico y la clasificación.
    if(yearsPreview.indexOf(year) > -1) {
      
      Map.addLayer(
        yearMosaicRGB,
        {
          bands: ['swir1_median', 'nir_median', 'red_median'],
          gain: [0.08, 0.06, 0.2]
        },
        'MOSAICO ' + year.toString(), false
      );

      Map.addLayer(
        img.select('classification_' + year)
           .unmask(27).updateMask(regionMask),
        {
          min: 0,
          max: 72,
          palette: palette
        },
        'CLASIFICACIÓN ' + year, false
      );
    }
    
    return classified;

  });

  classified = classified.slice(1).toInt8()
    .set({
      cover: param.theme,
      country: country,
      step: 'classification',
      code_region: regionId,
      version: versionOutput,
    });
    
  print('Para Exportar: ',classified);

  //  Exportar recursos a GEE y Google Drive
  var filename = 'classif-'+country.toLowerCase() + '-' + regionId + '-' + versionOutput;
  var imageId = basePath + '/' + filename;  
  var tableName = 'IMPORTANCE-TABLE-' + country + '-';
  tableName = tableName + regionId + '-' + versionOutput;
  
  Export.image.toAsset({
    image: classified,
    description: filename,
    assetId: imageId,
    scale: 30,
    pyramidingPolicy: {
      '.default': 'mode'
    },
    maxPixels: 1e13,
    region: region.geometry().bounds()
  });
  
if(param.exportOptions.toDrive){
  Export.image.toDrive({
    image: classified,
    description: filename + '-DRIVE',
    folder: driveFolder,
    scale: 30,
    maxPixels: 1e13,
    region: region.geometry().bounds()
  });
  }
if(param.exportOptions.variableImportance){
  Export.table.toDrive({
    collection: variablesImportance, 
    description: tableName,
    folder: driveFolder,
    fileFormat: 'CSV',
  });
}

//  Función para generar las estadísticas de cobertura por año y clase.

var pixelArea = ee.Image.pixelArea().divide(1e4);
var YearStat=1985;
/**
 * Función que convierte un grupo de área en una entidad con clase, área, año, región y país.
 *
 * Dependencias externas: YearStat, country, param.
 *
 * @param {ee.Dictionary} item - Grupo con los campos classe y sum del reductor de áreas.
 * @returns {ee.Feature} Entidad con los atributos actualizados.
 */
var convert2featCollection = function (item) {

    item = ee.Dictionary(item);

    var feature = ee.Feature(null)
        .set('Clase_id', item.get('classe'))
        .set("area", item.get('sum'))
        .set("year", YearStat)
        .set("region", param.regionId)
        .set("country",country)
    return feature;

};
/**
 * Función que suma el área de píxel por clase y convierte los grupos resultantes en una tabla.
 *
 * Dependencias externas: convert2featCollection, pixelArea.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {ee.Geometry|ee.FeatureCollection} geometry - Geometría o colección que delimita el
 * cálculo.
 * @returns {ee.FeatureCollection} Colección de entidades resultante del cálculo o muestreo.
 */
var calculateArea = function (image, geometry) {

    var reducer = ee.Reducer.sum().group(1, 'classe').group(1, 'featureid');
    var reg = image.reduce('max').gt(0);
    reg = reg.mask(reg.gt(0))
    var pixelAreaTemp = pixelArea.clip(geometry);
    image = image.clip(geometry).selfMask()
    
    var res= ee.FeatureCollection([])
    var imgTemp;
    var areas;
    imgTemp = image
    areas = pixelAreaTemp.addBands(reg).addBands(imgTemp)
          .reduceRegion({
              reducer: reducer,
              geometry: geometry.geometry().bounds(),
              scale: 30,
              maxPixels: 1e12
          });
  
      areas = ee.FeatureCollection(
          ee.List(ee.Dictionary(ee.List(areas.get('groups')).get(0)).get('groups'))
          .map(convert2featCollection)
      );
      res = res.merge(areas)
    return res;
};

  if (param.statisticsExportOptions.enabled){
    var resArea = ee.FeatureCollection([])
    var tab,nomb;
    //  Función que calcula las áreas del año y las agrega a la tabla estadística.
    param.processingYears.forEach(function(y){
      YearStat = y
      tab = calculateArea(classified.select('classification_'+y), region)
      resArea = resArea.merge(tab)
    })
    //  Exportamos el resultado de las superficies
    nomb = 'area-'+country+'-'+param.regionId+'-'+versionOutput
    Export.table.toDrive({
      collection:resArea, 
      description:nomb, 
      folder:param.statisticsExportOptions.driveFolder, 
      fileNamePrefix:nomb, 
      fileFormat:'CSV', 
    })
  }

});
  
  //  Geometrías
  var GeometriesIE = ee.FeatureCollection(param.additionalStableSamples.polygons).flatten()
  print('Aditional samples:', GeometriesIE.size());
  
  //  Años estables
  var year_t0 = param.processingYears[0]
  var year_t1 = param.processingYears[param.processingYears.length - 1]
  
  //  Exportación del recurso
  var fileName = 'polygons' + '-' +year_t0 + '-' + year_t1 + '-' +country+'-'+param.regionId  + '-' +versionOutput;
  var assetIdG = 'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/GENERAL/SAMPLES/GEOMETRIAS_COMPLEMENTARIAS/' + fileName;
  
  /**
   * EXPORTACIÓN Y PRODUCTOS
   * ------------------------------------------------------------------------------------------------------------------
   */

  Export.table.toAsset(GeometriesIE, fileName, assetIdG);

