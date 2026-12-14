/**
 * @título
 * BALANCE DE ÁREAS PARA MUESTREO (OPTIMIZADO)
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Mapa general
 *
 * @Descripción
 * Calcula áreas por clase y región para distribuir las muestras de entrenamiento a partir de los
 * insumos de referencia y las reglas de reclasificación.
 *
 * @parámetros_de_usuario {Object} param
 * Parámetros de configuración del procesamiento:
 *
 *   - step {String}: Nombre del producto o etapa de procesamiento.
 *   - regionId {Number}: Identificador de la región de trabajo.
 *   - referenceYear {String}: Año de referencia utilizado para el balance de áreas.
 *   - remapRules {Object}: Correspondencia entre las clases de origen y de destino.
 *       - fromClassIds {Array}: Clases de origen de la reclasificación.
 *       - toClassIds {Array}: Clases de destino de la reclasificación.
 *   - driveFolder {String}: Carpeta de Google Drive para las exportaciones.
 *   - inputVersion {Number}: Versión del producto de entrada.
 *   - outputVersion {Number}: Versión del producto de salida.
 *
 * @notas_adicionales
 * No se requieren geometrías dibujadas adicionales en la configuración documentada.
 *
 * @autor
 * Efrain
 *
 * @actualización
 * Valeria Llactayo - 02/24 - Actualización de la Colección 3.
 * Lucy Flores - 11/25 - Actualización de la Colección 4.
 * Zuley Caceres - 10/04 - Optimización.
 *
 * @versión
 * Colección 4
 */

/**
 * PARÁMETROS DE USUARIO
 * ------------------------------------------------------------------------------------------------------------------
 */

var param = {
  step          : 'area-balance',  //  Nombre del producto o etapa de procesamiento.
  regionId      : 70403,           //  Región.
  referenceYear : '',              //  Año de referencia utilizado para el balance de áreas.
  
  //  Sección de remap** --> se recomienda que sea igual al de píxeles estables
  remapRules    : {                
    //  Clases originales que se reemplazarán.
    fromClassIds : [3, 4, 5, 6,   11, 12, 29, 66, 70,13,    15, 18, 35, 40, 72, 9, 21,     23, 24, 30, 32, 61, 68, 25,   33, 31,34],
    //  Clases de reemplazo, en el mismo orden que las originales.
    toClassIds   : [3, 3, 3, 3,   27, 68, 68, 13, 13,13,    21, 21, 21, 21, 21, 21, 21,    25, 25, 25, 25, 68, 68, 25,   33, 33,33]
  },
  
  exportOptions : {                //  Opciones para exportar los resultados.
    driveFolder: 'MB-EXPORT'       //  Nombre de carpeta Drive para guardar.
  },
  
  inputVersion  : 1,               //  Versión de entrada.
  outputVersion : 1                //  Versión de salida.
};

/**
 * DEPENDENCIAS, RECURSOS E INSUMOS
 * ------------------------------------------------------------------------------------------------------------------
 */

var dirs = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/CollectionDirectories.js');
var paths = dirs.listpaths('peru');

/**
 * BALANCE DE ÁREAS PARA EL MUESTREO
 * ------------------------------------------------------------------------------------------------------------------
 */

/**
 * Función que calcula el balance de áreas por clase y prepara las tablas de salida para la región.
 *
 * Dependencias externas: paths.
 *
 * @param {Object} param - Opciones utilizadas: regionId, inputVersion, outputVersion,
 * referenceYear, remapRules, step, driveFolder.
 * @returns {void} No devuelve un valor; aplica las acciones descritas.
 */
(function init(param) {
  var assets = {
    regions: paths.regionVectorBuffer,
    referenceImage: paths.collection3_PE,
    stablePixels: paths.pixelesEstables 
  };
  
  //  Obtener Región
  var regionFC = ee.FeatureCollection(assets.regions)
    .filterMetadata("id_regionC", "equals", param.regionId);
    
  //  Para el nombre del país, usamos una pequeña trampa para evitar errores de constante
  //  Si sabes que siempre es 'peru', lo dejamos fijo para evitar el error de ID.
  var country = 'peru'; 

  //  Construcción de Nombres (Client-side para evitar el error de parámetro ID)
  var baseName = country + '-' + param.regionId + '-' + param.inputVersion;
  var tableName = 'area-balance-' + country + '-' + param.regionId + '-' + param.outputVersion;

  //  Preparar Imagen de Referencia
  var updtReference;
  //  Función que asigna v = 1 a la entidad para rasterizar la región.
  var rasterMask = regionFC.map(function(f){
     return f.set('v',1)
  }).reduceToImage(['v'], ee.Reducer.first());

  if(param.referenceYear !== ''){
    var reference = ee.Image(assets.referenceImage)
      .select('classification_' + param.referenceYear)
      .updateMask(rasterMask);
    updtReference = reference.remap(param.remapRules.fromClassIds, param.remapRules.toClassIds).rename('classification');
  } else {
    //  Aquí el ID ya es una constante de JavaScript (string), por lo que no dará error
    updtReference = ee.Image(assets.stablePixels + 'stable-pixels-' + baseName).rename('classification');
  }

  //  Cálculo de Áreas
  var areaChart = ee.Image.pixelArea().divide(10000)
    .addBands(updtReference)
    .reduceRegion({
      reducer: ee.Reducer.sum().group({
        groupField: 1,
        groupName: 'class',
      }),
      geometry: regionFC.geometry(),
      scale: 30,
      maxPixels: 1e13
    });

  var stats = ee.List(areaChart.get('groups'));

  //  Mapear resultados (ID+clase)
  //  Función que guarda el área redondeada bajo la clave ID de la clase.
  var areaDict = ee.Dictionary(stats.iterate(function(item, dict){
    item = ee.Dictionary(item);
    var key = ee.String('ID').cat(ee.Number(item.get('class')).int().format());
    return ee.Dictionary(dict).set(key, ee.Number(item.get('sum')).round());
  }, ee.Dictionary({})));

  //  Formatear FeatureCollection de salida igual al código original
  //  Función que asigna las áreas y los metadatos de la etapa a la entidad regional.
  var resultFeature = regionFC.map(function(feature) {
    return feature.select(['id_regionC', 'pais']).set(areaDict).set({
      'cover': 'land-cover-classification',
      'country': country,
      'step': param.step,
      'code_region': param.regionId,
      'version': param.outputVersion.toString(),
    });
  });

  //  Visualización y Exportación
  var palette = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/Col4-palette.js').paletteC4;
  /**
   * VISUALIZACIÓN, CONTROL DE CALIDAD Y ESTADÍSTICAS
   * ------------------------------------------------------------------------------------------------------------------
   */

  Map.addLayer(updtReference, {min: 0, max: 72, palette: palette}, 'ÁREAS');

  /**
   * EXPORTACIÓN Y PRODUCTOS
   * ------------------------------------------------------------------------------------------------------------------
   */

  //  Exportar
  Export.table.toAsset({
    collection: resultFeature,
    description: tableName,
    assetId: paths.AreasClass + tableName
  });

  if(param.driveFolder) {
    Export.table.toDrive({
      collection: resultFeature,
      description: tableName + '-DRIVE',
      folder: param.driveFolder,
      fileFormat: 'CSV'
    });
  }

  print('Nombre de archivo:', tableName);
  print('Diccionario de Áreas:', areaDict);

})(param);