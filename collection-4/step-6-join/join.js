/**
 * @título
 * UNIÓN DE AÑOS DE CLASIFICACIÓN
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Mapa general
 *
 * @Descripción
 * Añade los años seleccionados a la clasificación de referencia y aplica la correspondencia de clases
 * configurada para generar una nueva versión de la serie.
 *
 * @parámetros_de_usuario {Object} param
 * Parámetros de configuración del procesamiento:
 *
 *   - regionId {Number}: Identificador de la región de trabajo.
 *   - previewYears {Array}: Año o años seleccionados para visualizar o analizar.
 *   - inputVersion {Number}: Versión del producto de entrada.
 *   - outputVersion {Number}: Versión del producto de salida.
 *   - listYearAdd {Array}: Años a agregar.
 *   - remapRules {Object}: Correspondencia entre las clases de origen y de destino.
 *       - fromClassIds {Array}: Clases de origen de la reclasificación.
 *       - toClassIds {Array}: Clases de destino de la reclasificación.
 *
 * @notas_adicionales
 * No se requieren geometrías dibujadas adicionales en la configuración documentada.
 *
 * @autor
 * Desconocido
 *
 * @actualización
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
  regionId      : 70110,  //  Región de clasificación.
  //  Solo visualización.
  previewYears  : [2022, 2023, 2024, 2025],
  inputVersion  : 12,     //  Versión de entrada.
  outputVersion : 13,     //  Versión de salida.
  //  Años a agregar.
  listYearAdd   : [2025],
  remapRules    : {       //  Remapeo
    //  Clases originales que se reemplazarán.
    fromClassIds : [3, 4, 5, 6, 10, 11, 12, 29, 66, 70, 13, 14, 15, 18, 35, 40, 72, 9, 21, 22, 23, 24, 30, 32, 61, 68, 25, 26, 33, 31, 34, 27],
    //  Clases de reemplazo, en el mismo orden que las originales.
    toClassIds   : [3, 4, 5, 6, 10, 11, 12, 29, 66, 70, 66, 14, 15, 18, 35, 40, 72, 9, 21, 22, 23, 24, 30, 32, 61, 68, 25, 26, 33, 31, 34, 27]
  }
};

/**
 * DEPENDENCIAS, RECURSOS E INSUMOS
 * ------------------------------------------------------------------------------------------------------------------
 */

//  Importación del módulo CollectionDirectories
var palettes = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/Col4-palette.js').paletteC4;
var dirs = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/CollectionDirectories.js');
var paths = dirs.listpaths('PERU');

/**
 * Función de inicialización
 */
/**
 * Función que carga los mosaicos y las clasificaciones regionales y muestra los años seleccionados.
 *
 * Dependencias externas: getMosaic, getRegion, palettes, paths, remapBands.
 *
 * @param {Object} param - Opciones utilizadas: previewYears, regionId, listYearAdd, inputVersion,
 * remapRules, outputVersion.
 * @returns {void} No devuelve un valor; aplica las acciones descritas.
 */
(function init(param) {

  var assets = {
    grids: paths.grids,
    regions: paths.regionVector,
    mosaics: [paths.mosaics_c4_nexgen,  paths.mosaics_c4_raisg, paths.mosaics_c3_v2],
    classification : paths.classification,
    classificationft : paths.clasificacionFiltros,
    classificationCol3 :   paths.collection3_PE
  };
  
  var rgb = ['swir1_median', 'nir_median', 'red_median'];
  var years = param.previewYears;
  var regionId = param.regionId;
  
  //  Crea máscara con base en el vector de región y carta
  var region = getRegion(assets.regions, assets.grids, regionId, '');
  var vector = region.vector;
  var rasterMask = region.rasterMask;
  
  //  Importa recursos con base en la región
  var mosaicPath = assets.mosaics;
  var mosaic = getMosaic(mosaicPath, regionId, '', '', vector);

  var country = region.vector.first().get('pais').getInfo().toUpperCase();
      country = country .replace('Ú', 'U').replace(' ', '_');
  var countryRegion = country + '-' + regionId;

  //  Envía imágenes al mapa
  var rgbMosaic = getMosaic(mosaicPath, regionId, rgb, '', vector);
  
    //  Obtengo los nombres de la lista de bandas
    var bandNamesAdd = ee.List(
        param.listYearAdd.map(
            //  Función que construye el nombre de la banda classification_AAAA.
            function (year) {
                return 'classification_' + String(year);
            }
        )
    );

  //  Colección actual
  var colleccionPre = ee.ImageCollection(assets.classificationft)
                         .filterMetadata('code_region', 'equals', param.regionId)
                         .filterMetadata('version', 'equals', param.inputVersion)
                         .min();

  var colleccionPreSel =  colleccionPre.select(bandNamesAdd);
  
  var collection_previous = ee.Image(assets.classificationCol3).updateMask(rasterMask);
  print('Colección 4:', collection_previous);
  /**
   * FILTROS, REMAPEOS Y CORRECCIONES
   * ------------------------------------------------------------------------------------------------------------------
   */

  //  Remapeo de clases
  var originalClasses = param.remapRules.fromClassIds;
  var newClasses = param.remapRules.toClassIds;
  collection_previous = remapBands(collection_previous, originalClasses, newClasses);
  
  var colleccion3 = collection_previous.addBands(colleccionPreSel, null, true);
  
    colleccion3  = colleccion3.unmask(27).updateMask(rasterMask);
    
  var classified = colleccion3.toInt8()
    .set({
      cover: 'land-cover-classification',
      step: 'join',
      country: 'peru',
      code_region: regionId,
      version: param.outputVersion,
    });
    
  print( 'Colección 3 + bandas agregadas de la col 4:',classified);
  
  var filename = 'filter-peru-' + regionId + '-' + param.outputVersion;
  var imageId = assets.classificationft + '/' + filename;  

  /**
   * EXPORTACIÓN Y PRODUCTOS
   * ------------------------------------------------------------------------------------------------------------------
   */

  Export.image.toAsset({
    image: classified,
    description: filename,
    assetId: imageId,
    scale: 30,
    pyramidingPolicy: {
      '.default': 'mode'
    },
    maxPixels: 1e13,
    region: vector.geometry().bounds()
  });
  
  /**
   * VISUALIZACIÓN, CONTROL DE CALIDAD Y ESTADÍSTICAS
   * ------------------------------------------------------------------------------------------------------------------
   */

  //  Loop por años
  //  Función que muestra el mosaico y las clasificaciones disponibles para comparar el año.
  years.forEach(function(year) {
  
    var vis = {
        'bands': ['classification_' + year],
        'min': 0,
        'max': 72,
        'palette': palettes,
        'format': 'png'
     };
  
    var mosaicYear = mosaic.filterMetadata('year', 'equals', year)
      .mosaic()
      .clip(vector);
      
    Map.addLayer(
      mosaicYear,
      {
        bands: ['swir1_median', 'nir_median', 'red_median'],
        gain: [0.08, 0.06, 0.2]
      },
      'MOSAICO ' + year.toString(), false
    );
    
    if (year < 2022) {
      Map.addLayer(
      collection_previous,
      vis,
      'CLASIFICACIÓN COL3 ' + year, false);
    }
    
      Map.addLayer(
      colleccionPre,
      vis,
      'CLASIFICACIÓN PRE ' + year, false);
    
      Map.addLayer(
      colleccion3,
      vis,
      'CLASIFICACIÓN COL4 ' + year, false);
   });
})(param);

/**
 * PREPARACIÓN DE DATOS Y FUNCIONES AUXILIARES
 * ------------------------------------------------------------------------------------------------------------------
 */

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
  
  //  Genero el ráster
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

  //  Gestione mosaicos Landsat
  var mosaicRegion = regionId.toString().slice(0, 3);
  
  var workspace_c3_v2 = ee.ImageCollection(paths[0]).merge(ee.ImageCollection(paths[1])).merge(ee.ImageCollection(paths[2]));
  //  Función que agrega las variables auxiliares de relieve, ubicación y sombra al mosaico.
  var joinedMosaics = workspace_c3_v2.map(function(image){
                      return ee.Image.cat(image, altitude, slope,longLat,Hand_bands,slppost,shademask2)});
  joinedMosaics = joinedMosaics.filterMetadata('region_code', 'equals', Number(mosaicRegion));
  
  //  Seleccione variables
  if(variables.length > 0) return joinedMosaics.select(variables);
  
  else return joinedMosaics;
}
 
/**
 * Función para enviar visualización al mapa
 */
/**
 * Función que visualiza el mosaico de cada año recortado a la región seleccionada.
 *
 * @param {ee.ImageCollection} mosaic - Colección de mosaicos con la propiedad year.
 * @param {Array<number>} years - Años incluidos en el procesamiento.
 * @param {ee.FeatureCollection} region - Entidades que delimitan la región de cálculo o
 * exportación.
 * @returns {void} No devuelve un valor; aplica las acciones descritas.
 */
function addLayersToMapMosaic(mosaic, years, region) {
  
  //  Función que añade al mapa el mosaico anual recortado a la región.
  years.forEach(function(year) {
    var mosaicYear = mosaic.filterMetadata('year', 'equals', year)
      .mosaic()
      .clip(region);
      
    Map.addLayer(
      mosaicYear,
      {
        bands: ['swir1_median', 'nir_median', 'red_median'],
        gain: [0.08, 0.06, 0.2]
      },
      'MOSAICO ' + year.toString(), false
    );
  });

}

/**
 * Función para remapear (reclasificar) bandas clasificadas
 * En el orden de ejecución, esta función corre antes del remapeo con polígonos
 */
/**
 * Función que remapea las clases de cada banda y reconstruye los nombres classification_AAAA.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {Array<number>|ee.List} originalClasses - Códigos originales de la tabla de
 * equivalencias.
 * @param {Array<number>|ee.List} newClasses - Códigos de destino en el mismo orden que los
 * originales.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
function remapBands(image, originalClasses, newClasses) {
  var bandNames = image.bandNames().getInfo();
  var collectionList = ee.List([]);
  
  bandNames.forEach(
    //  Función que remapea la banda y la añade a la lista de imágenes con su nombre original.
    function( bandName ) {
      var remapped = image.select(bandName)
        .remap(originalClasses, newClasses);
    
      collectionList = collectionList.add(remapped.int8().rename(bandName));
    }
  );
  var collectionRemap = ee.ImageCollection(collectionList);
  image = collectionRemap.toBands();

  var actualBandNames = image.bandNames();
  var singleClass = actualBandNames.slice(1)
    .iterate(
      //  Función que añade la banda al acumulador restaurando su nombre classification_AAAA.
      function( bandName, previousBand ) {
        bandName = ee.String(bandName);
                
        previousBand = ee.Image(previousBand);

        return previousBand.addBands(image
          .select(bandName)
          .rename(ee.String('classification_')
          .cat(bandName.split('_').get(2))));
      },
      ee.Image(image.select([actualBandNames.get(0)])
          .rename(ee.String('classification_')
          .cat(ee.String(actualBandNames.get(0)).split('_').get(2))))
    );
  return ee.Image(singleClass);
}

