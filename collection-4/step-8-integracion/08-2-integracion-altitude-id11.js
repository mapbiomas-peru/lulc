/**** Start of imports. If edited, may not auto-convert in the playground. ****/
var geometry = /* color: #d63000 */ee.Geometry.MultiPoint();
/***** End of imports. If edited, may not auto-convert in the playground. *****/
/**
 * @título
 * RECLASIFICACIÓN DE LA INTEGRACIÓN POR ALTITUD
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Integración
 *
 * @Descripción
 * Aplica correcciones de clase basadas en altitud a la integración nacional y muestra el resultado
 * junto con mosaicos Landsat y límites regionales.
 *
 * @parámetros_de_usuario
 * Parámetros de configuración del procesamiento:
 *
 *   - country {String}: Nombre del país utilizado para seleccionar los insumos.
 *   - countryId {Number}: Identificador del país en la capa territorial.
 *   - inputVersion {Number}: Versión del producto de entrada.
 *   - outputVersion {Number}: Versión del producto de salida.
 *   - years {Array}: Año o años seleccionados para visualizar o analizar.
 *   - integrationAsset {String}: Ruta de la integración nacional que se visualizará o procesará.
 *   - outputAsset {String}: Ruta del recurso utilizado como entrada o destino del procesamiento.
 *   - previousCollectionAsset {String}: Ruta de la colección anterior utilizada como referencia.
 *   - countryBoundaryAsset {String}: Ruta de la capa territorial del país.
 *   - countryRasterAsset {String}: Ruta de la capa territorial del país.
 *   - classificationRegionsRasterAsset {String}: Ruta de las regiones de clasificación en formato ráster.
 *   - mosaicRegionsRasterAsset {String}: Ruta de las regiones de mosaico en formato ráster.
 *
 * @notas_adicionales
 * Geometrías importadas sin uso en el procesamiento actual: geometry.
 *
 * @autor
 * VPLL
 *
 * @actualización
 * Desconocido
 *
 * @versión
 * Colección 4
 */


/**
 * PARÁMETROS DE USUARIO
 * ------------------------------------------------------------------------------------------------------------------
 */

var versionInt    = 4;       //  Versión de la integración de entrada.
var outputVersion = 5;       //  Versión del producto de salida.

//  Años a visualizar
var years         = [1985, 1990, 2000, 2010, 2020, 2023, 2024, 2025];

/*
 * @procesamiento
 * El flujo de procesamiento incluye:
 *
 * 1. Cargar la integración nacional, los mosaicos y los límites de referencia.
 * 2. Preparar la máscara territorial y la información de elevación.
 * 3. Construir la condición de altitud utilizada en el remapeo.
 * 4. Aplicar la corrección de clases en las bandas anuales de la integración.
 * 5. Visualizar la integración corregida y preparar el producto de salida.
 * 6. Crear las tareas de exportación de rásteres como recursos, según las opciones implementadas en el
 *    script.
 */

//  Ruta del recurso final proporcionada por el usuario
var assetRutaC4 = 'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/integracion-pais/PERU-' + versionInt;
var outputAsset = 'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/integracion-pais'
var pais          = 'PERU';  //  País de trabajo.
var id_pais       = 8;       //  Código del país en el ráster de países.
/**
 * DEPENDENCIAS, RECURSOS E INSUMOS
 * ------------------------------------------------------------------------------------------------------------------
 */

//  IMPORTACIÓN DE MÓDULOS Y PALETAS
var palettes = require('users/mapbiomas/modules:Palettes.js');
var mapbiomasPalette = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/Col4-palette-integracion.js').paletteC4Int;

//  RECURSOS AUXILIARES

var assetLastCol = 'projects/mapbiomas-public/assets/peru/collection3/mapbiomas_peru_collection3_integration_v1'
var assetCountry = "projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/VECTOR/paises-5";
var paisraster = 'projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/RASTER/paises-5';
var regionesRasterMB = 'projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/RASTER/mb-peru-regiones-clasificacion-2';
var regionesMosaicRaster = 'projects/mapbiomas-raisg/DATOS_AUXILIARES/RASTERS/clasificacion-mosaicos-4';
var mosaics =  ['projects/nexgenmap/MapBiomas2/LANDSAT/PANAMAZON/mosaics-2',
                'projects/mapbiomas-raisg/MOSAICOS/mosaics-2',
                'projects/mapbiomas-peru/assets/LAND-COVER/MOSAICS/mosaics-2'];

//  CONFIGURACIÓN DE DATOS
var peruInt = ee.Image(assetRutaC4);
var countries = ee.FeatureCollection(assetCountry);
var countryMask = ee.Image(paisraster).eq(id_pais).selfMask();
var regionMosaicRaster = ee.Image(regionesMosaicRaster).rename(['regions']);
var regionesMB = ee.Image(regionesRasterMB).selfMask();

  //  CONFIGURACIÓN DEL MODELO DE ELEVACIÓN DIGITAL

  var FABDEM = ee.ImageCollection("projects/sat-io/open-datasets/FABDEM");
  var proj_FABDEM = FABDEM.first().select(0).projection();  //.aside(print);
  var AltFabdem = FABDEM.mosaic().setDefaultProjection(proj_FABDEM)
  
  //  Importaciones
  var palette = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/Col4-palette.js').paletteC4;
  var GenaPalettes = require('users/gena/packages:palettes');
  var paletteFABDEM = GenaPalettes.crameri.lajolla[50] 

  /**
   * VISUALIZACIÓN, CONTROL DE CALIDAD Y ESTADÍSTICAS
   * ------------------------------------------------------------------------------------------------------------------
   */

  Map.addLayer(AltFabdem, {palette: paletteFABDEM, min:0, max:3000}, 'AltitudeFABDEM', false)

/**
 * PREPARACIÓN DE DATOS Y FUNCIONES AUXILIARES
 * ------------------------------------------------------------------------------------------------------------------
 */

//  FUNCIÓN PARA CARGAR MOSAICOS
/**
 * Función que carga y combina las colecciones de mosaicos aplicando los filtros y bandas definidos en esta
 * función.
 *
 * Dependencias externas: pais.
 *
 * @param {Array<string>} paths - Rutas de las colecciones de mosaicos que se combinarán.
 * @param {ee.Image} regionRaster - Máscara ráster utilizada para delimitar los píxeles del
 * procesamiento.
 * @param {Array<number>|ee.List} Listyears - Años incluidos en el procesamiento.
 * @returns {ee.ImageCollection} Colección preparada con los filtros, bandas y máscaras indicados.
 */
var getMosaic = function(paths, regionRaster, Listyears) {
    
    var Mosaic_coll = ee.ImageCollection(paths[0]).merge(ee.ImageCollection(paths[1]).merge(ee.ImageCollection(paths[2])))
                        .filter(ee.Filter.inList('year', Listyears))
                        .filterMetadata('country', 'equals', pais)
                        //  Función que enmascara el mosaico con la región de su propiedad region_code.
                        .map(function (image) {
                            return image.updateMask(
                                regionRaster.eq(ee.Number.parse(image.get('region_code')).toInt16()));
                        });
    return Mosaic_coll;
};

var mosaicsRAISG = getMosaic([mosaics[0], mosaics[1], mosaics[2] ], regionMosaicRaster, years);

/**
 * FILTROS, REMAPEOS Y CORRECCIONES
 * ------------------------------------------------------------------------------------------------------------------
 */

//  Reclasificación basado en altitud

var threshold = 3000
var integracion_remap = peruInt.where(peruInt.eq(11).and(AltFabdem.gte(threshold)), 82)
                          .where(peruInt.eq(11).and(AltFabdem.lt(threshold)), 51) ;

//  VISUALIZACIÓN EN EL MAPA

//  A. Límite de País
var countryGeom = countries.filter(ee.Filter.eq('featureid', id_pais));
Map.addLayer(countryGeom, {color: 'grey'}, 'Límite Perú', false);

//  B. Bucle de Mosaicos y Clasificación
//  Función que compara el mosaico y las versiones original y remapeada de la clasificación anual.
years.forEach(function(year) {
  var yearStr = String(year);
  
  var visClas = {
      'bands': 'classification_' + yearStr,
      'min': 0,
      'max': 92,
      'palette': mapbiomasPalette,
  };
  
  var mosaicYear = mosaicsRAISG
                    .filterMetadata('year', 'equals', year)
                    .mosaic()
                    .mask(countryMask);

  //  Mosaicos Landsat
  Map.addLayer(mosaicYear, {
      "bands": ["swir1_median", "nir_median", "red_median"],
      'gain': [0.08, 0.06, 0.08],
      'gamma': 0.65
  }, 'Mosaico ' + yearStr, false);

  //  Integración Colección 4
  Map.addLayer(peruInt.mask(countryMask), visClas, 'C4-Clasificación - ' + yearStr, false);
  
  Map.addLayer(integracion_remap.mask(countryMask), 
      visClas, 
      'C4-remap 11 -  ' + yearStr,
      false);

});

//  C. REGIONES

//  Opción 1: Solo Bordes (Para ver el área de estudio sin obstrucción)
var contours = ee.Algorithms.CannyEdgeDetector(regionesMB, 1, 1);
Map.addLayer(contours.updateMask(contours), {palette: ['black']}, 'Bordes de Regiones (Líneas)', true);

//  Opción 2: Regiones con color y transparencia (Para identificación rápida)
Map.addLayer(regionesMB.randomVisualizer(), {opacity: 0.3}, 'Regiones Coloreadas (Transparentes)', false);

//  CENTRADO DEL MAPA
Map.centerObject(countryGeom, 6);

integracion_remap = ee.Image.constant(0)
  .addBands(integracion_remap)
  .select(integracion_remap.bandNames());
  
integracion_remap = integracion_remap.set({
                                 'version': outputVersion,
                                 'paso': 'remap-altitud',
                                 'pais': pais
                               });
print( 'Para exportar:', integracion_remap)

/**
 * EXPORTACIÓN Y PRODUCTOS
 * ------------------------------------------------------------------------------------------------------------------
 */

Export.image.toAsset({
  'image': integracion_remap.byte(),
  'description': pais + '-' + outputVersion,
  'assetId': outputAsset + '/' + pais + '-' + outputVersion,
  'pyramidingPolicy': {
      ".default": "mode"
  },
  'region': countryMask.geometry().bounds(),
  'scale': 30,
  'maxPixels': 1e13
});