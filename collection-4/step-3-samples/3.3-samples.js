/**
 * @título
 * GENERACIÓN DE MUESTRAS DE ENTRENAMIENTO
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Mapa general
 *
 * @Descripción
 * Genera muestras de entrenamiento por clase y año y extrae las variables de los mosaicos
 * seleccionadas para la clasificación.
 *
 * @parámetros_de_usuario {Object} param
 * Parámetros de configuración del procesamiento:
 *
 *   - regionId {Number}: Identificador de la región de trabajo.
 *   - sampleSize {Number}: Cantidad total de muestras de entrenamiento solicitadas.
 *   - minSamples {Number}: Cantidad mínima de muestras por clase.
 *   - processingYears {Array}: Años que serán procesados.
 *   - previewYears {Array}: Año o años seleccionados para visualizar o analizar.
 *   - predictorVariables {Array}: Bandas o variables utilizadas en el muestreo y la clasificación.
 *   - inputversion {Number}: Versión del producto de entrada.
 *   - stablePixelsVersion {Number}: Versión de los píxeles estables de entrada.
 *   - outputversion {Number}: Versión del producto de salida.
 *   - tileScale {Number}: Factor de ajuste del tamaño de teselas en las operaciones de Earth Engine.
 *
 * @notas_adicionales
 * No se requieren geometrías dibujadas adicionales en la configuración documentada.
 *
 * @autor
 * EFRAÍN
 *
 * @actualización
 * Valeria Llactayo - 02/24 - Actualización de la Colección 3.
 * Lucy Flores - 11/25 - Actualización de la Colección 4.
 *
 * @versión
 * Colección 4
 */

/**
 * PARÁMETROS DE USUARIO
 * ------------------------------------------------------------------------------------------------------------------
 */

var param = {
  regionId            : 70102,  //  Región.
  sampleSize          : 4000,   //5000, //  Número de muestras para cada año.
  minSamples          : 600,    //1000, //  Número mínimo de muestras, útil para clases con menor extensión.
  //  Años que serán procesados.
  processingYears     : [
    1985, 1986, 1987, 1988, 1989, 1990, 1991, 1992, 1993, 1994, 1995,
    1996, 1997, 1998, 1999, 2000, 2001, 2002, 2003, 2004, 2005, 2006, 
    2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017,
    2018, 2019, 2020, 2021, 2022, 2023, 2024,2025
    ],
  //  Años a visualizar.
  previewYears        : [
    2000,2025
  ],
  //  Bandas e índices, de preferencia dejar vacío
  predictorVariables  : [ ],
  inputversion        : 1,      //  Versión de entrada de paso 3.2 area-balance.
  stablePixelsVersion : 1,      //  Versión de entrada de paso 3.1 stable-pixels.
  outputversion       : 1,      //  Versión de salida.
  tileScale           : 8       //  Factor de ajuste del tamaño de teselas en las operaciones de Earth Engine.
};

/**
 * DEPENDENCIAS, RECURSOS E INSUMOS
 * ------------------------------------------------------------------------------------------------------------------
 */

/**
 * Importación del módulo CollectionDirectories
 */
var dirs = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/CollectionDirectories.js');
var paths = dirs.listpaths('peru');

/**
 * VISUALIZACIÓN, CONTROL DE CALIDAD Y ESTADÍSTICAS
 * ------------------------------------------------------------------------------------------------------------------
 */

//  INICIALIZACIÓN DE LA APLICACIÓN
//  Expresión autoejecutable que ejecuta el paso 3 de la metodología

/**
 * Función que distribuye muestras por clase, extrae variables anuales y prepara su visualización y
 * exportación.
 *
 * Dependencias externas: addLayersToMap, exportSamples, getMosaic, getPointsByArea, getRegion,
 * getSamples, paths.
 *
 * @param {Object} param - Opciones utilizadas: previewYears, gridName, regionId, inputversion,
 * stablePixelsVersion, predictorVariables, sampleSize, minSamples, outputversion.
 * @returns {void} No devuelve un valor; aplica las acciones descritas.
 */
(function init(param) {

  var assets = {
    grids: paths.grids,
    regions: paths.regionVectorBuffer,
    mosaics:[ paths.mosaics_c4_nexgen, paths.mosaics_c4_raisg, paths.mosaics_c3_v2],
    stablePixels:paths.pixelesEstables ,
    classAreas: paths.AreasClass,
    outputs: paths.trainingPoints
  };

  var rgb = ['swir1_median', 'nir_median', 'red_median'];
  var years = param.previewYears;
  var grid = param.gridName;
  var regionId = param.regionId;
  
  //  Obtiene la version de salida
  //  var version = param.inputversion;
  var vMuestras = param.stablePixelsVersion;
  var vAreas = param.inputversion;

  //  Crear máscara con base en el vector de región y carta
  var region = getRegion(assets.regions, assets.grids, regionId, grid);
  var vector = region.vector;

  //  Importar recursos con base en la región
  var mosaicPath = assets.mosaics;
  var mosaic = getMosaic(mosaicPath, regionId, param.predictorVariables, grid, vector);

  var country = region.vector.first().get('pais').getInfo().toLowerCase();
  country = country .replace('ú', 'u').replace(' ', '_');
  var countryRegion = country + '-' + regionId;

  var stablePixels = ee.Image(
    assets.stablePixels + 'stable-pixels-' + countryRegion + '-' + vMuestras)
    .updateMask(region.rasterMask).rename('reference');

  var classAreas = ee.FeatureCollection(
    assets.classAreas + 'area-balance-' +countryRegion + '-' + vAreas);

  var classAreasDictionary = classAreas.first().toDictionary();
  
    print('Áreas (ha) y otras propiedades de la región:',classAreasDictionary);

  var classNames = classAreasDictionary.keys()
    .filter(ee.Filter.stringContains('item', 'ID'))
    .filter(ee.Filter.notEquals('item', 'ORIG_FID'));

  //  Generar muestras de entrenamiento con base en el área de cada clase de cobertura
  var classIds = classNames.map(
    //  Función que extrae el código numérico de una propiedad ID de clase.
    function(name) {
      var classId = ee.String(name).split('D').get(1);
      return ee.Number.parse(classId);
    }
  );
  
  //  Calcular áreas de cada clase y total
  //  Función que consulta el área almacenada para esta propiedad.
  var areas = classNames.map( function(name) {
    return classAreasDictionary.get(name);
  });
  
  var totalArea = areas.reduce(ee.Reducer.sum());

  //  Calcular número ponderado de muestras y generar puntos de entrenamiento
  var pointsPerClass = areas.map(
    //  Función que calcula la cantidad de muestras proporcional al área, respetando el mínimo.
    function(area) {
      return getPointsByArea(
        area, totalArea, param.sampleSize, param.minSamples);
    });
  
  var training = getSamples(stablePixels, mosaic, classIds, pointsPerClass);
  var points = training.points;
  
  //print(  'IDs únicos en los puntos:', points.aggregate_array('reference').distinct() );
  
  //  Enviar imágenes al mapa
  var rgbMosaic = getMosaic(mosaicPath, regionId, rgb, grid, vector);
  addLayersToMap(points, stablePixels, rgbMosaic, years, vector);

  /**
   * EXPORTACIÓN Y PRODUCTOS
   * ------------------------------------------------------------------------------------------------------------------
   */

  //  Exportar recursos y estadísticas a GEE y Drive
  if(grid && grid !== '') regionId = regionId + '-' + grid;
  var outputs = assets.outputs;
  var data = training.data;
  exportSamples(data, outputs, country, regionId, param.outputversion);

  //  Mostrar información en consola
  var zipped = classNames.zip(areas).zip(pointsPerClass);

  //  Función que construye el texto con clase, área y número de muestras.
  zipped = zipped.map(function(item){
    item = ee.List(item);
    var item0 = ee.List(item.get(0));
    var id = ee.String(item0.get(0)).replace('ID', 'Clase '); 
    var area = ee.String(item0.get(1));
    var points = ee.String(item.get(1));
    
    return ee.String(id)
      .cat(', Área: ').cat(area)
      .cat(', Muestras: ').cat(points);
  });
  
  zipped = zipped.filter(ee.Filter.stringContains('item', ': 0.0,').not());

  //  Función que extrae el número de muestras del texto de resumen.
  var samples = zipped.map(function(item){
    var points = ee.String(item).split('Muestras: ');
    points = ee.List(points).get(1);
    return ee.Number.parse(points);
  });
  
  var global = ee.Dictionary.fromLists(
    ['Área total', 'Muestras totales: '],
    [totalArea, samples.reduce(ee.Reducer.sum())]
  );
  
  print('Vector de áreas:', classAreas.first());
  print('Estadísticas generales:', global);
  print('Estadísticas por clase:', zipped);
  print('Imagen de píxeles estables:', stablePixels);
  print('Conjunto de mosaicos:', mosaic);
})(param);

/**
 * PREPARACIÓN DE DATOS Y FUNCIONES AUXILIARES
 * ------------------------------------------------------------------------------------------------------------------
 */

//  A continuación se definen las funcionalidades que se usan en la aplicación.
//  Estas features se inyectan en la función init() que las ejecuta y genera los
//  resultados.
/**
 * Constantes globales
 */
/**
 * Función que devuelve los años de procesamiento definidos en param.processingYears.
 *
 * Dependencias externas: param.
 *
 * @returns {Array} Lista JavaScript de años o clases seleccionados.
 */
function ALL_YEARS() {
  return param.processingYears;
}

/**
 * Función para generar región de interés (ROI) con base en
 * las región de clasificación o una grilla millonésima contenida en ella
 */
/**
 * Función que carga los límites territoriales y devuelve su vector y la máscara ráster asociada.
 *
 * @param {string} regionPath - Ruta del recurso o directorio de entrada o salida.
 * @param {string} gridPath - Ruta del recurso o directorio de entrada o salida.
 * @param {number|string} regionId - Identificador de la región de clasificación.
 * @param {string} gridName - Nombre de la carta; vacío permite todas las cartas de la región.
 * @returns {Object} Objeto con vector (ee.FeatureCollection) y rasterMask (ee.Image).
 */
function getRegion(regionPath, gridPath, regionId, gridName){
  
  var region = ee.FeatureCollection(regionPath)
        .filterMetadata("id_regionC", "equals", regionId);
  
  if(gridName && gridName !== '') {
    var grid = ee.FeatureCollection(gridPath)
      .filterMetadata("name", "equals", gridName)
      .first();
      
    grid = grid.set('pais', region.first().get('pais'));
    
    region = ee.FeatureCollection(ee.Feature(grid));
  }
  
  //  Generar el ráster
  /**
   * Función que asigna version = 1 a cada entidad para poder rasterizar su cobertura.
   *
   * @param {ee.Feature} item - Entidad a la que se asigna la propiedad version.
   * @returns {ee.Feature} Entidad con los atributos actualizados.
   */
  var setVersion = function(item) {
     return item.set('version', 1) 
  };
  
  var regionMask = region
    .map(setVersion)
    .reduceToImage(['version'], ee.Reducer.first());
    
  return {
    vector: region,
    rasterMask: regionMask
  };

}

/**
 * Función para filtrar mosaicos
 * Permite filtrar los mosaicos por código de región y grilla 250.000,
 * También gestiona la selección de índices que serán utilizados para generar los
 * puntos de entrenamiento.
 */
 
/**
 * Función que carga y combina las colecciones de mosaicos aplicando los filtros y bandas definidos en esta
 * función.
 *
 * @param {Array<string>} paths - Rutas de las colecciones de mosaicos que se combinarán.
 * @param {number|string} regionId - Identificador de la región de clasificación.
 * @param {Array<string>} variables - Bandas que se seleccionarán; una lista vacía conserva todas.
 * @param {*} gridName - Parámetro de la firma que esta implementación no utiliza.
 * @param {*} regionVector - Parámetro de la firma que esta implementación no utiliza.
 * @returns {ee.ImageCollection} Colección preparada con los filtros, bandas y máscaras indicados.
 */
function getMosaic(paths, regionId, variables, gridName,regionVector) {
  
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
    
    //  Suaviza ligeramente HAND; la escala varía un poco entre las teselas.
    hand30_100 = hand30_100.mosaic().focal_mean(0.1);
    
    //  Agua potencial
    var thresholds = [0,1,2,5,10];
    var HANDm = ee.List([]);
    //  Función que añade la máscara de agua derivada del umbral HAND.
    thresholds.map(function(th) {
      var water = hand30_100.lte(th)
        .focal_max(1)
        .focal_mode(2, 'circle', 'pixels', 5).mask(swbdMask);
        
      HANDm = HANDm.add(water.mask(water).set('hand', 'water_HAND_<_' + th + 'm'));
    });
    
    //  Excluye el agua de SWBD.
    var swbd = ee.Image('MODIS/MOD44W/MOD44W_005_2000_02_24').select('water_mask');
    
    var swbdMask = swbd.unmask().not().focal_median(1);
    
    //  Water_hand: agua (HAND < 5 m).
    var HAND_water = ee.ImageCollection(HANDm);
    
    //  Exports.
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
   * Slppost
   */

  var slppost = ee.Image("projects/mapbiomas-raisg/MOSAICOS/slppost2_30_v3").rename('slppost');

  //  Gestionar mosaicos Landsat
  var mosaicRegion = regionId.toString().slice(0, 3);
  
  var workspace_c3_v2 = ee.ImageCollection(paths[0]).merge(ee.ImageCollection(paths[1])).merge(ee.ImageCollection(paths[2]));
  //  Función que agrega las variables auxiliares de relieve, ubicación y sombra al mosaico.
  var joinedMosaics = workspace_c3_v2.map(function(image){
                      return ee.Image.cat(image, altitude, slope,longLat,Hand_bands,slppost,shademask2)});
  joinedMosaics = joinedMosaics.filterMetadata('region_code', 'equals', Number(mosaicRegion))
  
  //  Seleccionar variables
  if(variables.length > 0) return joinedMosaics.select(variables);
  
  else return joinedMosaics;
}
 
/**
 * Función para calcular número de muestras de entrenamiento con base en el área
 * que ocupa cada clase
 */
/**
 * Función que distribuye muestras proporcionalmente al área y garantiza el mínimo solicitado por clase.
 *
 * @param {number|ee.Number} singleArea - Área de la clase o área total, expresadas en la misma
 * unidad.
 * @param {number|ee.Number} totalArea - Área de la clase o área total, expresadas en la misma
 * unidad.
 * @param {number} sampleSize - Cantidad total de muestras o mínimo exigido por clase.
 * @param {number} minSamples - Cantidad total de muestras o mínimo exigido por clase.
 * @returns {ee.Number} Cantidad calculada y ajustada a los límites de la función.
 */
function getPointsByArea(singleArea, totalArea, sampleSize, minSamples) {
  return ee.Number(singleArea)
    .divide(totalArea)
    .multiply(sampleSize)
    .round()
    .int16()
    .max(minSamples);
}

/**
 * Función para implementar la colecta de puntos todos los años de la lista param.previewYears
 * definida en los parámetros de usuario.
 */
/**
 * Función que genera puntos estratificados y extrae las variables de los mosaicos para cada año.
 *
 * Dependencias externas: ALL_YEARS, param.
 *
 * @param {ee.Image} stablePixels - Imagen de píxeles estables; reference identifica la clase de
 * muestreo.
 * @param {ee.ImageCollection} mosaic - Colección de mosaicos con la propiedad year.
 * @param {Array<number>|ee.List} classIds - Códigos de clase que se procesarán, en el orden
 * indicado.
 * @param {Array<number>|ee.List} pointsPerClass - Número de muestras por clase, alineado con
 * classIds.
 * @returns {Object} Objeto con data (diccionario de muestras por año) y points (puntos
 * estratificados).
 */
function getSamples(stablePixels, mosaic, classIds, pointsPerClass) {
  
  var years = ee.List(ALL_YEARS());
  
  //  Función que construye la clave samples-AAAA del año.
  var keys = years.map( function(year) {
    var stringYear = ee.String(year);
    return ee.String('samples-').cat(stringYear);
  });
  
  var points = stablePixels
    .addBands(ee.Image.pixelLonLat())
    .stratifiedSample({
        numPoints: 0,
        classBand: 'reference',
        region: stablePixels.geometry(),
        scale: 30,
        seed: 1,
        geometries: true,
        dropNulls: true,
        classValues: classIds, 
        classPoints: pointsPerClass,
        tileScale: param.tileScale
    });
 
  var yearMosaic;
  
  //  Función que extrae las variables del mosaico anual en los puntos estratificados.
  var trainingSamples = years.map( function(year) {
    yearMosaic = mosaic
      .filterMetadata('year', 'equals', year)
      .mosaic();
    
    var training = stablePixels
      .addBands(yearMosaic)
      .sampleRegions({
        collection: points,
        properties: ['reference'],
        scale: 30,
        geometries: true,
        tileScale: param.tileScale
      });
    
    return training;
    
  });
  
  return {
    data: ee.Dictionary.fromLists(keys, trainingSamples),
    points: points
  };

}

/**
 * Función para enviar visualización al mapa
 *
 */
/**
 * Función que añade al mapa los mosaicos y capas de referencia de los años seleccionados.
 *
 * @param {ee.FeatureCollection} training - Entidades o puntos que se exportan, visualizan o
 * muestrean.
 * @param {ee.Image} stablePixels - Imagen de píxeles estables; reference identifica la clase de
 * muestreo.
 * @param {ee.ImageCollection} mosaic - Colección de mosaicos con la propiedad year.
 * @param {Array<number>} years - Años incluidos en el procesamiento.
 * @param {ee.FeatureCollection} region - Entidades que delimitan la región de cálculo o
 * exportación.
 * @returns {void} No devuelve un valor; aplica las acciones descritas.
 */
function addLayersToMap(training, stablePixels, mosaic, years, region) {

  var palette = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/Col4-palette.js').paletteC4;
  
  Map.addLayer(
      region.style({
        color: 'red',
        fillColor: '00000066'
      }), {}, 'REGIÓN');
          
  //  Función que visualiza el mosaico anual recortado a la región.
  years.forEach(function(year) {
    var filtered = mosaic.filterMetadata('year', 'equals', year)
      .mosaic()
      .clip(region);
      
    Map.addLayer(
      filtered,
      {
        bands: ['swir1_median', 'nir_median', 'red_median'],
        gain: [0.08, 0.06, 0.2]
      },
      'MOSAICO ' + year.toString(), false
    );
  });

  var styledPoints = ee.FeatureCollection(training).map(
    //  Función que asigna al punto el color de su clase de referencia.
    function(point) {
      var classId = point.get('reference'),
          color = ee.List(palette).get(classId);
      
      return point.set({ style: { color: color } });
    }
  );
  
  Map.addLayer(stablePixels, {
    min: 0,
    max: 72,
    palette: palette
  }, 'PIXELES ESTABLES', false);

  Map.addLayer(
    styledPoints.style({
      styleProperty: "style",
      width: 1.5,
    }), {}, 'MUESTRAS DE ENTRENAMIENTO', false
  );

}

/**
 * Función para exportar las muestras de entrenamiento como recursos de GEE
 */
/**
 * Función que crea una tarea de exportación de muestras por año e incorpora la propiedad year.
 *
 * Dependencias externas: ALL_YEARS.
 *
 * @param {ee.Dictionary} samples - Muestras anuales almacenadas bajo claves samples-AAAA.
 * @param {string} outputDir - Ruta del recurso o directorio de entrada o salida.
 * @param {string} country - Nombre o código del país.
 * @param {number|string} regionId - Identificador de la región de clasificación.
 * @param {string|number} version - Versión del producto o de las muestras.
 * @returns {void} No devuelve un valor; aplica las acciones descritas.
 */
function exportSamples(samples, outputDir, country, regionId, version) {
  
  var years = ALL_YEARS();
  
  //  Función que añade el año a las muestras y crea su tarea de exportación al recurso.
  years.forEach( function(year) {
  
    var sampleYear = samples.get('samples-' + year),
        yearInt = parseInt(year, 10);
    
    var collection = ee.FeatureCollection(sampleYear)
      //  Función que añade el año de muestreo como propiedad numérica.
      .map( function(feature) {
        return feature.set('year', yearInt);
      });

    //  Exportar muestras
    var filename = 'samples-' + country.toLowerCase() + '-' + regionId + '-' + 
      year+'-'+version;

    Export.table.toAsset(
      collection,
      filename,
      outputDir + filename
    );
      
  });
}
