/**** Start of imports. If edited, may not auto-convert in the playground. ****/
var inclusion = /* color: #98ff00 */ee.FeatureCollection(
        [ee.Feature(
            ee.Geometry.Polygon(
                [[[-73.60231113583032, -5.653120036477438],
                  [-73.38807773739282, -5.617587035711135],
                  [-73.37159824520532, -5.579318303403031],
                  [-73.58308506161157, -5.56018299979639]]]),
            {
              "value": 1,
              "system:index": "0"
            })]),
    exclusion = /* color: #0b4a8b */ee.FeatureCollection(
        [ee.Feature(
            ee.Geometry.Polygon(
                [[[-73.21229648739282, -5.721446588008818],
                  [-73.14912510067407, -5.666785995183831],
                  [-73.18208408504907, -5.584785418436672],
                  [-73.23701572567407, -5.691383905293531]]]),
            {
              "value": 1,
              "system:index": "0"
            })]),
    geometry = /* color: #d63000 */ee.Geometry.Point([-68.98948239631717, -13.783449119216458]);
/***** End of imports. If edited, may not auto-convert in the playground. *****/
/**
 * @título
 * RECLASIFICACIÓN DEL BIOMA AMAZÓNICO
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Mapa general
 *
 * @Descripción
 * Reclasifica coberturas de la región amazónica usando capas de referencia, distancias de zona de influencia y
 * reglas para bosque, herbazal, deslizamientos y playas. Permite ajustar el área de intervención con
 * geometrías de inclusión y exclusión.
 *
 * @parámetros_de_usuario {Object} param
 * Parámetros de configuración del procesamiento:
 *
 *   - step {String}: Nombre del producto o etapa de procesamiento.
 *   - regionIds {Number}: Región o conjunto de regiones de trabajo.
 *   - previewYears {Number}: Año o años seleccionados para visualizar o analizar.
 *   - inputVersion {Number}: Versión del producto de entrada.
 *   - outputVersion {Number}: Versión del producto de salida.
 *   - referenceLayers {Array}: Capas de referencia que se combinan para definir la máscara de intervención.
 *   - remapPeriod {Array}: Indique el periodo para el remap.
 *   - bufferMeters {Number}: Distancia del zona de influencia, en metros.
 *   - classificationArea {Object}: Geometrías que ajustan la máscara de intervención.
 *       - inclusion {ee.FeatureCollection}: Geometría que añade áreas a la máscara de intervención.
 *       - filterExclusions {ee.FeatureCollection}: Geometría que retira áreas de la máscara de intervención.
 *   - forestReclassification {Object}: Reglas de reclasificación de bosque.
 *       - enabled {Boolean}: Habilita la regla o filtro correspondiente.
 *       - fromClassIds {Array}: Clases de origen de la reclasificación.
 *       - toClassIds {Array}: Clases de destino de la reclasificación.
 *   - grasslandReclassification {Object}: Reglas de reclasificación de herbazal.
 *       - enabled {Boolean}: Habilita la regla o filtro correspondiente.
 *       - fromClassIds {Array}: Clases de origen de la reclasificación.
 *       - toClassIds {Array}: Clases de destino de la reclasificación.
 *   - landslideReclassification {Object}: Reglas de reclasificación de deslizamientos.
 *       - enabled {Boolean}: Habilita la regla o filtro correspondiente.
 *       - fromClassIds {Array}: Clases de origen de la reclasificación.
 *       - toClassIds {Array}: Clases de destino de la reclasificación.
 *   - beachReclassification {Object}: Reglas de reclasificación de playas.
 *       - enabled {Boolean}: Habilita la regla o filtro correspondiente.
 *       - fromClassIds {Array}: Clases de origen de la reclasificación.
 *       - toClassIds {Array}: Clases de destino de la reclasificación.
 *
 * @notas_adicionales
 * inclusion: polígonos dibujados o importados que añaden áreas a la máscara de intervención o al
 * acumulado.
 *
 * exclusion: polígonos que retiran áreas de la máscara de intervención.
 *
 * Geometrías importadas sin uso en el procesamiento actual: geometry.
 *
 * @autor
 * Valeria Llactayo - 2024
 *
 * @actualización
 * Lucy Flores - 11/2025 - Actualización de la Colección 4.
 *
 * @versión
 * Colección 4
 */

/**
 * PARÁMETROS DE USUARIO
 * ------------------------------------------------------------------------------------------------------------------
 */

var param = {
  step                      : 'remap-for-amazon-biome',  //  Nombre del producto o etapa de procesamiento.
  regionId                  : 70208,                     //  ID de región de clasificación.
  previewYears              : 2025,                      //  Año para solo visualización.
  inputVersion              : 11,                        //  Versión de entrada.
  outputVersion             : 12,                        //  Versión de salida.
  //  Capas de referencia que se combinan para definir la máscara de intervención.
  referenceLayers           : [
      'No-bosque-2024-PNCB',
      'No-forestal-2023-PNCB',
      'Bosque-2024-PNCB-5',
      'Pérdida-2001-2024-PNCB',
      'Acumulado-Nacional-MB-Agua-C2',
      'inclusiones',  //  Polígonos de inclusión realizados por las personas encargadas de la clasificación
      //'capa-arroz-Midagri',
      'Alertas2025',
      //'capa-deslizamiento',
     'capa-cicatrices'
      ],
  //  Indique el periodo para el remap.
  remapPeriod               : [1985,2025],
  bufferMeters              : 150,                       //  Distancia del zona de influencia, en metros.
  classificationArea        : {                          //  Geometrías de inclusión y exclusión del área.
    inclusion : (typeof inclusion !== 'undefined') ? inclusion : ee.FeatureCollection([]),  //  Geometrías que se incluyen en el área de trabajo.
    exclusion : (typeof exclusion !== 'undefined') ? exclusion : ee.FeatureCollection([])   //  Geometrías que se excluyen del área de trabajo.
  },
  forestReclassification    : {                          //  Si el píxel tiene valor 21, 25, 33 y está fuera del area definida con las capas de referencia, se remapea a 3.
    enabled      : true,  //  Activa esta opción; usa false para desactivarla.
    //  Necesita 3 clases. Si se usa 4 clases activar el linea 227.
    fromClassIds : [21, 25 ,21],
    //  Clases de reemplazo, en el mismo orden que las originales.
    toClassIds   : [3]
  },
  grasslandReclassification : {                          //  Si el píxel es 33 y está fuera de la región de cuerpos de agua, se remapea a 13 o 12.
    enabled      : false,  //  Activa esta opción; usa false para desactivarla.
    //  Clases originales que se reemplazarán.
    fromClassIds : [33],
    //  Clases de reemplazo, en el mismo orden que las originales.
    toClassIds   : [12, 13]
  },
  landslideReclassification : {                          //  Si el píxel tiene valor 21, 25, 33 y está dentro de las regiones de deslizamiento, se remapea a 68.
    enabled      : false,  //  Activa esta opción; usa false para desactivarla.
    //  Clases originales que se reemplazarán.
    fromClassIds : [21, 25, 33],
    //  Clases de reemplazo, en el mismo orden que las originales.
    toClassIds   : [68]
  },
  beachReclassification     : {                          //  Si el píxel tiene valor 25 y está dentro de la zona de cuerpos de agua, se remapea a 23.
    enabled      : false,  //  Activa esta opción; usa false para desactivarla.
    //  Clases originales que se reemplazarán.
    fromClassIds : [25],
    //  Clases de reemplazo, en el mismo orden que las originales.
    toClassIds   : [23]
  }
};

/**
 * DEPENDENCIAS, RECURSOS E INSUMOS
 * ------------------------------------------------------------------------------------------------------------------
 */

var dirs = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/CollectionDirectories.js');
var paths = dirs.listpaths('peru');
var fileName = 'filter-peru-'+param.regionId+'-'+param.outputVersion;  //  Nombre para exportación como recurso.

var assetClasif = paths.classification;
var assetFiltros = paths.clasificacionFiltros;
var dirout  = paths.clasificacionFiltros;
var regionesclass = paths.regionVectorBuffer;
var AssetMosaic= [paths.mosaics_c4_nexgen, paths.mosaics_c4_raisg, paths.mosaics_c3_v2];
var assetCountries = 'projects/mapbiomas-raisg/DATOS_AUXILIARES/VECTORES/paises-2';

//  Paleta de colores

var palettes = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/Col4-palette.js').paletteC4;
var vis = {
      bands: 'classification_'+param.previewYears,
      min:0,
      max:72,
      palette: palettes,
      format: 'png'
    };

//  Referencias
var assetNoBosque = ee.Image('projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/RASTER/Bosque_No_Bosque_2024-filtro7')  // 
                         .eq(3).selfMask();  //'No-bosque-2024-PNCB'
var assetNoBosque5 = ee.Image('projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/RASTER/Bosque_No_Bosque_2024-filtro7')  // 
                         .eq(4).selfMask();  //'Bosque-2024-PNCB'                         
var assetPerdida = ee.Image('projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/RASTER/PNCB_perdida_bosque_2021_2024_editado')  //  CAMBIADO EN COL4
                        .eq(1).selfMask();  // 'Pérdida-2001-2023-PNCB'
var noForestal = ee.Image('projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/RASTER/PNCB_Bosque_No_Bosque_2023')  // 
                          .eq(2);  //'Bosque-noBosque-2023-PNCB'
var assetAgua = ee.Image('projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/RASTER/acumulado-total-mbagua-c2')
                      .eq(1).selfMask();  //  Acumulado-Nacional-MB-Agua-C2

var assetMidagri = ee.Image("projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/RASTER/MIDAGRI_arroz_2023_editado");  // Capa-arroz-Midagri

var assetAlertas2024 = ee.Image("projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/RASTER/Alerta2025");  // Alerta2025

var AssetDeslizamiento = ee.Image('projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION3/GENERAL/SAMPLES/PERDIDA-BOSQUE-2024/polygons-Peru-SectoresDeslizamiento-raster');  //  Sin cambio

var assetCicatrices = ee.Image('projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/RASTER/cicatrices-2024');  // ???

var assetDigitalizacion;
if ( param.regionId.toString().slice(0,3) == 701){
  var assetDigitalizacion = ee.Image('projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/RASTER/uso-peru-region-701-col4-1').eq(1).selfMask();  //  Digitalización
} else if ( param.regionId.toString().slice(0,3) == 702) {
   var assetDigitalizacion = ee.Image('projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/RASTER/uso-peru-region-702-col4-1').eq(1).selfMask();  //  Digitalización

}
var capaAleli = ee.Image('projects/mapbiomas-peru/assets/Poligonos_Inclusion_final').eq(1).selfMask();  //  Capa de polígonos de inclusión de Aleli y Sergio.

var NoBosqueAsset = ee.Image(0).where(assetNoBosque.selfMask(), 3).rename('No-bosque-2024-PNCB');
var NoBosqueAsset5 = ee.Image(0).where(assetNoBosque5.selfMask(), 5).rename('Bosque-2024-PNCB-5');
var NoForestalAsset = ee.Image(0).where(noForestal.selfMask(), 2).rename('No-forestal-2023-PNCB');
var PerdidaAsset  = ee.Image(0).where(assetPerdida.selfMask(), 1).rename('Pérdida-2001-2024-PNCB');
var AguaAsset = ee.Image(0).where(assetAgua.selfMask(), 1).rename('Acumulado-Nacional-MB-Agua-C2');
var MidagriAsset  = ee.Image(0).where(assetMidagri.selfMask(), 287).rename('capa-arroz-Midagri');
var Alertas2024  = ee.Image(0).where(assetAlertas2024.selfMask(), 1).rename('Alertas2025');
var deslizamiento = ee.Image(0).where(AssetDeslizamiento.selfMask(), 1).rename('capa-deslizamiento');
var cicatrices24 = ee.Image(0).where(assetCicatrices.selfMask(), 1).rename('capa-cicatrices');

var Alelicapa = capaAleli.rename('inclusiones');

//  Regiones
var region = ee.FeatureCollection(regionesclass).filterMetadata('id_regionC', 'equals', param.regionId);

/**
 * Función que asigna version = 1 a cada entidad para poder rasterizar su cobertura.
 *
 * @param {ee.Feature} item - Entidad a la que se asigna la propiedad version.
 * @returns {ee.Feature} Entidad con los atributos actualizados.
 */
var setVersion = function(item) {
   return item.set('version', 1) 
};

var regionesRaster = region
                      .map(setVersion)
                      .reduceToImage({
  properties: ['version'],
  reducer: ee.Reducer.first(),
  });

//  Visualización de región
//Map.addLayer(regionesRaster, {}, 'regionesRaster', false);

/**
 * CARGA Y PREPARACIÓN DE CLASIFICACIONES
 * ------------------------------------------------------------------------------------------------------------------
 */

//  Llamando al recurso de clasificacion
var Classif_Input;
if(param.inputVersion == 1 || param.inputVersion == 2){
    var assetPath = assetClasif + '/classif-peru-' + param.regionId + '-' + param.inputVersion;
    Classif_Input = ee.Image(assetPath);
   } else {
    Classif_Input = ee.ImageCollection(assetFiltros)
              .filterMetadata('code_region', 'equals', param.regionId)
              .filterMetadata('version', 'equals', param.inputVersion)
              .min();
   }

print('Imagen input:',Classif_Input);

var country = ee.FeatureCollection(assetCountries).filterMetadata('name', 'equals', 'Perú');

var ACUMULADO_TOTAL = ee.Image(0).addBands(NoBosqueAsset)
                                 .addBands(NoBosqueAsset5)
                                 .addBands(PerdidaAsset)
                                 .addBands(AguaAsset)
                                 // .addBands(BosqueAsset)
                                 .addBands(MidagriAsset)
                                 .addBands(Alertas2024)
                                 .addBands(deslizamiento)
                                 .addBands(cicatrices24)
                                 .addBands(Alelicapa)
                                 .addBands(NoForestalAsset)
                                 .updateMask(regionesRaster);
                                 
print('Referencias utilizadas:', ACUMULADO_TOTAL.bandNames());

var ACUMULADO_TOTAL_sel = ACUMULADO_TOTAL.select(param.referenceLayers).reduce('sum').selfMask();
print('Acumulado total de capas de referencia:',ACUMULADO_TOTAL_sel);

//  Defina el tamaño mínimo del grupo de píxeles
var minPixelGroupSize = 1;  //  Grupos menores a este tamaño serán eliminados

var pixelGroups = ACUMULADO_TOTAL_sel.connectedPixelCount(100, true);

var AreaIntervenida = ACUMULADO_TOTAL_sel.updateMask(pixelGroups.gte(minPixelGroupSize));

var buffer = ee.Image(1)
    .cumulativeCost({
      source: AreaIntervenida, 
      maxDistance: param.bufferMeters,
    }).lt(param.bufferMeters);

buffer = ee.Image(0).where(buffer.eq(1), 1);

/**
 * FILTROS, REMAPEOS Y CORRECCIONES
 * ------------------------------------------------------------------------------------------------------------------
 */

//  Áreas de inclusion y exclusion
/**
 * Función que ajusta la máscara usando las geometrías de inclusión y las exclusiones disponibles.
 *
 * @param {ee.Image} capa - Máscara ráster utilizada para delimitar los píxeles del procesamiento.
 * @param {ee.FeatureCollection} inclu - Geometrías de inclusión o exclusión con el atributo
 * value.
 * @param {ee.FeatureCollection} exclu - Geometrías de inclusión o exclusión con el atributo
 * value.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
var inclus_exclu = function(capa, inclu, exclu){
             var inclusionRegions=  ee.FeatureCollection(inclu).reduceToImage(['value'], ee.Reducer.first())
                           .eq(1);
             var exclusionRegions=  ee.FeatureCollection(exclu).reduceToImage(['value'], ee.Reducer.first())
                           .eq(1);
             capa = capa.where(exclusionRegions.eq(1), 0).selfMask() ;       
             capa = ee.Image(0).where(capa.eq(1), 1)
                               .where(inclusionRegions.eq(1), 1).selfMask();
                               
      return capa;
    };
    
var classArea = inclus_exclu(buffer, param.classificationArea.inclusion, param.classificationArea.exclusion).unmask().updateMask(regionesRaster);

/**
 * PREPARACIÓN DE DATOS Y FUNCIONES AUXILIARES
 * ------------------------------------------------------------------------------------------------------------------
 */

//  Condicionales para reclasificar el resultado
var years = [];
for (var y = param.remapPeriod[0]; y <= param.remapPeriod[1]; y++) {years.push(y)}

var bandNamesPeriodo = ee.List(
    years.map(
        //  Función que construye el nombre de la banda classification_AAAA.
        function (year) {
            return 'classification_' + String(year);
        }
    )
);

var Classif_Reclass =  Classif_Input.select(bandNamesPeriodo);

var bufferCond = classArea.neq(1);
var aguaCond = AguaAsset.neq(1);
var landslideCond = AssetDeslizamiento.eq(1);
if(param.forestReclassification.enabled){

  Classif_Reclass = Classif_Reclass.where(Classif_Reclass.eq(param.forestReclassification.fromClassIds[0]).and(bufferCond), param.forestReclassification.toClassIds[0])
                                    .where(Classif_Reclass.eq(param.forestReclassification.fromClassIds[1]).and(bufferCond), param.forestReclassification.toClassIds[0])
                                    .where(Classif_Reclass.eq(param.forestReclassification.fromClassIds[2]).and(bufferCond), param.forestReclassification.toClassIds[0]);
}

if(param.grasslandReclassification.enabled){
  
  Classif_Reclass = Classif_Reclass.where(Classif_Reclass.eq(param.grasslandReclassification.fromClassIds[0]).and(aguaCond), param.grasslandReclassification.toClassIds[0])
                                    .where(Classif_Reclass.eq(param.grasslandReclassification.fromClassIds[0]).and(aguaCond), param.grasslandReclassification.toClassIds[1]);
  
}

if(param.landslideReclassification.enabled){
  
  Classif_Reclass = Classif_Reclass.where(Classif_Reclass.eq(param.landslideReclassification.fromClassIds[0]).and(landslideCond), param.landslideReclassification.toClassIds[0])
                                    .where(Classif_Reclass.eq(param.landslideReclassification.fromClassIds[1]).and(landslideCond), param.landslideReclassification.toClassIds[0])
                                    .where(Classif_Reclass.eq(param.landslideReclassification.fromClassIds[2]).and(landslideCond), param.landslideReclassification.toClassIds[0]);
  
}

if(param.beachReclassification.enabled){
  
  Classif_Reclass = Classif_Reclass.where(Classif_Reclass.eq(param.beachReclassification.fromClassIds[0]).and(aguaCond), param.beachReclassification.toClassIds[1]);
  
}

//  Mosaicos
var assetMosaic = "projects/nexgenmap/MapBiomas2/LANDSAT/PANAMAZON/mosaics-2";
var assetMosaicP2 = "projects/mapbiomas-raisg/MOSAICOS/mosaics-2";
var assetMosaicP3 = "projects/mapbiomas-peru/assets/LAND-COVER/MOSAICS/mosaics-2";
var assetRegionVector = 'projects/mapbiomas-raisg/DATOS_AUXILIARES/VECTORES/clasificacion-regiones-4';
var assetRegionMosaicRaster = 'projects/mapbiomas-raisg/DATOS_AUXILIARES/RASTERS/mosaico-regiones-4';

var regionMosaicRaster  = ee.Image(assetRegionMosaicRaster).rename(['regions']);
var regionesclasif = ee.FeatureCollection(assetRegionVector);

/**
 * Función que carga y combina las colecciones de mosaicos aplicando los filtros y bandas definidos en esta
 * función.
 *
 * @param {Array<string>} paths - Rutas de las colecciones de mosaicos que se combinarán.
 * @param {ee.Image} regionRaster - Máscara ráster utilizada para delimitar los píxeles del
 * procesamiento.
 * @param {Array<number>|ee.List} Listyears - Años incluidos en el procesamiento.
 * @returns {ee.ImageCollection} Colección preparada con los filtros, bandas y máscaras indicados.
 */
var getMosaic = function(paths, regionRaster, Listyears) {
  
      //  Unión de mosaico
      var Mosaic_coll = ee.ImageCollection(paths[0]).merge(ee.ImageCollection(paths[1])).merge(ee.ImageCollection(paths[2]))
                                                    .filter(ee.Filter.inList('year',Listyears))
                                                    .filterMetadata('country', 'equals', 'PERU')
                        .map(
                            //  Función que enmascara cada mosaico con la región de su propiedad region_code.
                            function (image) {
                                return image.updateMask(
                                    regionRaster.eq(ee.Number.parse(image.get('region_code')).toInt16()));
                            }
                        );

      //  Variables adicionales
      var joinedMosaics = Mosaic_coll;

      //  Selección de variables
      return joinedMosaics;
      
  };

var mosaicsRAISG = getMosaic([assetMosaic,assetMosaicP2,assetMosaicP3], regionMosaicRaster, years);

  var mosaicYear = mosaicsRAISG
              .filterMetadata('year', 'equals', param.previewYears)
              .mosaic();

/**
 * VISUALIZACIÓN, CONTROL DE CALIDAD Y ESTADÍSTICAS
 * ------------------------------------------------------------------------------------------------------------------
 */

Map.addLayer(mosaicYear.updateMask(regionesRaster),{
          bands: ['swir1_median', 'nir_median', 'red_median'],
          gain: [0.08, 0.06, 0.2]}, 'Mosaic ' + param.previewYears,false);
    
Map.addLayer(Classif_Input, vis, 'Classif_Input');
Map.addLayer(Classif_Reclass, vis, 'Classif_Reclass');
Map.addLayer(assetAgua.eq(1).updateMask(regionesRaster), {palette: ' blue'}, 'Cuerpos de agua', false);
Map.addLayer(assetAlertas2024.eq(1).updateMask(regionesRaster), {palette: ' red'}, 'Alerta', false);
Map.addLayer(ACUMULADO_TOTAL_sel,{palette: 'red'} ,'Capas de referencia Acumulada', false);
Map.addLayer(AssetDeslizamiento.updateMask(regionesRaster), {palette:'orange'}, 'Capa de deslizamiento', false);
Map.addLayer(Alelicapa.updateMask(regionesRaster), {palette:'pink'}, 'Polígonos de inclusión', false);
Map.addLayer(assetNoBosque5.updateMask(regionesRaster), {palette:'#7AFA57'}, 'Bosque', false);
Map.addLayer(assetNoBosque.updateMask(regionesRaster), {palette:'green'}, 'No bosque', false);
Map.addLayer(classArea.selfMask().reproject('EPSG:4326', null, 30), {}, 'Area intervenida con buffer', false);

Classif_Reclass = Classif_Reclass.set('cover', 'land-cover-classification')
                                .set('country', 'peru')
                                .set('step', param.step)
                                .set('code_region', param.regionId)
                                .set('version', param.outputVersion);
                  
print('Imagen a exportar:',Classif_Reclass);

/**
 * EXPORTACIÓN Y PRODUCTOS
 * ------------------------------------------------------------------------------------------------------------------
 */

//  Exportación
Export.image.toAsset({
    'image': Classif_Reclass,  
    'description': fileName,
    'assetId': assetFiltros + '/' + fileName,
    'pyramidingPolicy': {
        '.default': 'mode'
    },
    'region': region.geometry().bounds(),
    'scale': 30,
    'maxPixels': 1e13
});