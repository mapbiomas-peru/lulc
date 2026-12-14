/**** Start of imports. If edited, may not auto-convert in the playground. ****/
var region_ft = /* color: #ffc82d */ee.FeatureCollection(
        [ee.Feature(
            ee.Geometry.Polygon(
                [[[-79.74006701522573, -4.887721121276851],
                  [-79.88288928085073, -5.1832068194278555],
                  [-79.58625842147573, -5.243381664581342],
                  [-79.56428576522573, -5.035480754471024]]]),
            {
              "value": 1,
              "system:index": "0"
            })]);
/***** End of imports. If edited, may not auto-convert in the playground. *****/
/**
 * @título
 * INTEGRACIÓN TRANSVERSAL POR GEOMETRÍA
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Mapa general
 *
 * @Descripción
 * Incorpora la clase transversal configurada dentro del área de intervención, respetando las
 * exclusiones de clases y años. Permite comparar la clasificación original, la capa transversal y el
 * resultado.
 *
 * @parámetros_de_usuario {Object} param
 * Parámetros de configuración del procesamiento:
 *
 *   - regionId {Number}: Identificador de la región de trabajo.
 *   - previewYears {Array}: Año o años seleccionados para visualizar o analizar.
 *   - transversalAsset {String}: Ruta del recurso de la capa transversal.
 *   - transversalCollection {String}: Colección de origen de la capa transversal.
 *   - transversalClassId {Number}: Clase de la capa transversal que se incorpora a la clasificación.
 *   - classIds {Array}: Clases de la capa transversal que se excluyen de la
 *     incorporación.
 *   - filterExclusions {Object}: Configuración de exclusiones del procesamiento.
 *       - classIds {Array}: Clases excluidas del procesamiento.
 *       - years {Array}: Años excluidos del procesamiento.
 *   - inputVersion {Number}: Versión del producto de entrada.
 *   - outputVersion {Number}: Versión del producto de salida.
 *   - ExportOpcion {Object}: Opciones de exportación de resultados.
 *       - DriveFolder {String}: Carpeta de Google Drive para las exportaciones.
 *       - toDrive {Boolean}: Habilita la exportación de la clasificación a Google Drive.
 *       - statistics {Boolean}: Habilita la exportación de estadísticas de área.
 *   - chartOptions {Object}: Configuración de gráficos de área por clase.
 *       - enabled {Boolean}: Habilita la visualización del gráfico.
 *       - classId {Number}: Código de la clase de interés.
 *       - scaleMeters {Number}: Escala espacial de cálculo, en metros.
 *
 * @notas_adicionales
 * region_ft: colección de polígonos que delimita la aplicación del filtro o remapeo.
 *
 * Las listas de clases y años de exclusión son criterios de filtrado; no representan geometrías
 * dibujadas.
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

/**
 * PARÁMETROS DE USUARIO
 * ------------------------------------------------------------------------------------------------------------------
 */

var param = {
  regionId              : 70404,   //  Región de clasificación.
  //  Años para visualización (mapas y mosaicos).
  previewYears          : [
      2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025
    ],
  //  Parámetros de inyección transversal ---
  transversalAsset      : 'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/AGROPECUARIO/INTEGRATION/PERU-AGROPECUARIO-4',  // 'projects/mapbiomas-public/assets/peru/collection3/mapbiomas_peru_collection3_integration_v1', // 'projects/mapbiomas-public/assets/peru/collection3/mapbiomas_peru_collection3_integration_v1',
  transversalCollection : 'col4',  //  Colección de la que provienen el recurso que deseas inyectar 'col3'/'col4'
  transversalClassId    : 21,      //  ID de clase a inyectar.
  transversalExclusion  : {        //  Exclusiones para las capas transversales.
    //  Clases a proteger de la inyección transversal.
    classIds: [
      33,21
    ]
  },
  filterExclusions      : {        //  Configuración de exclusiones del procesamiento.
    //  Lista de clases a excluir en todos los años
    classIds : [],
    //  Años que se utilizarán en el análisis.
    years    : []
  },
  inputVersion          : 3,       //  Versión de entrada.
  outputVersion         : 4,       //  Versión del producto de salida.
  exportOptions         : {        //  Opciones para exportar los resultados.
    driveFolder : 'DRIVE-EXPORT',  //  Nombre de la carpeta de exportación en Drive.
    toDrive     : false,           //  Exporta los resultados a Google Drive.
    statistics  : false            //  Exporta las estadísticas de área.
  },
  chartOptions          : {        //  Configuración de gráficos de área por clase.
    enabled     : true,  //  Activa esta opción; usa false para desactivarla.
    classId     : 21,    //  Código de la clase de interés.
    scaleMeters : 30     //  Resolución de cálculo en metros.
  }
};

/**
 * DEPENDENCIAS, RECURSOS E INSUMOS
 * ------------------------------------------------------------------------------------------------------------------
 */

// RECURSOS & DIRECTORIOS

var dirs = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/CollectionDirectories.js');
var paths = dirs.listpaths('peru');

var assetCollection = 'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/integracion-region';
var assetOutput = 'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/integracion-region';
var assetRegions = 'projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/VECTOR/per-regiones-clasificacion-mbperu-3';

var AssetMosaic = [  
  'projects/nexgenmap/MapBiomas2/LANDSAT/PANAMAZON/mosaics-2',
  'projects/mapbiomas-raisg/MOSAICOS/mosaics-2',
  'projects/mapbiomas-peru/assets/LAND-COVER/MOSAICS/mosaics-2'
];

var palette = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/Col4-palette.js').paletteC4;

//  Control vectorial y máscara ráster
var regions = ee.FeatureCollection(assetRegions)
                .filterMetadata('id_regionC', "equals", param.regionId);
                
/**
 * Función que asigna version = 1 a cada entidad para poder rasterizar su cobertura.
 *
 * @param {ee.Feature} item - Entidad a la que se asigna la propiedad version.
 * @returns {ee.Feature} Entidad con los atributos actualizados.
 */
var setVersion = function(item) {
   return item.set('version', 1) 
};
var regionRaster = regions
                      .map(setVersion)
                      .reduceToImage(['version'], ee.Reducer.first());

/**
 * CARGA Y PREPARACIÓN DE CLASIFICACIONES
 * ------------------------------------------------------------------------------------------------------------------
 */

//  Carga de clasificación Base
var class_input = ee.ImageCollection(assetCollection)
                 .filterMetadata('code_region', 'equals', param.regionId)
                 .filterMetadata('version', 'equals', param.inputVersion)
                 .first();

var years = [
    1985, 1986, 1987, 1988, 1989, 1990, 1991, 1992, 1993, 1994, 1995, 1996, 
    1997, 1998, 1999, 2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 
    2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 
    2021, 2022, 2023, 2024, 2025
];
    
//  Función que construye el nombre de la banda classification_AAAA.
var bandNames = ee.List(years.map(function (year) {
   return 'classification_' + String(year); 
}));
//  Función que construye el nombre de la banda classification_AAAA.
var bandNamesExclude = ee.List(param.filterExclusions.years.map(function (year) {
   return 'classification_' + String(year); 
}));

//  Carga y construcción del Mosaico Regionalizado
var mosaic = getMosaic(AssetMosaic, param.regionId, regions);

/**
 * FILTROS, REMAPEOS Y CORRECCIONES
 * ------------------------------------------------------------------------------------------------------------------
 */

// 🛠️ PROCESAMIENTO: RECLASIFICACIÓN 13->66 E INYECCIÓN TRANSVERSAL
//  Remapear automáticamente de clase 13 a 66 en toda la imagen de entrada (class_input)
var inputRemapped13 = ee.Image(
  //  Función que reasigna la clase 13 a 66 en la banda y la añade al acumulador.
  bandNames.iterate(function(bandName, img){
    bandName = ee.String(bandName);
    img = ee.Image(img);
    var band = class_input.select(bandName)
                          .where(class_input.select(bandName).eq(13), 66)
                          .rename(bandName);
    return img.addBands(band);
  }, ee.Image([]))
).select(bandNames);

//  Control espacial y de existencia de 'region_ft'
var hasRegionFT = false;
try {
  hasRegionFT = region_ft !== undefined;
} catch(err) {
  hasRegionFT = false;
}

var regionFTMask;
if (hasRegionFT) {
  var region_ft_collection = ee.FeatureCollection(region_ft);
  regionFTMask = ee.Image.constant(1).clip(region_ft_collection).selfMask();
} else {
  print('No existe region_ft. Se ignora inyección espacial.');
  regionFTMask = ee.Image(0); 
}

//  Ejecución de la Inyección Transversal banda por banda
var transversal;

if (param.transversalCollection === 'col4') {

  //  Comportamiento normal (41 bandas)
  transversal = ee.Image(param.transversalAsset);

} else if (param.transversalCollection === 'col3') {

  //  Colección 3 tiene hasta 2024
  var transversalCol3 = ee.Image(param.transversalAsset);
  print(transversalCol3)
  var yearsCol3 = years.slice(0, 40);  // 1985-2024

  //  Función que construye el nombre de la banda classification_AAAA.
  var bandNamesCol3 = yearsCol3.map(function(year){
    return 'classification_' + year;
  });

  var lastBand = transversalCol3
    .select('classification_2024')
    .rename('classification_2025');

  transversal = transversalCol3
    .select(bandNamesCol3)
    .addBands(lastBand)
    .select(bandNames);

} else {

  throw new Error(
    'param.transversalCollection debe ser "col3" o "col4"'
  );

}

var exclusionClassesTransversal = ee.List(param.transversalExclusion.classIds);

var phase2Image = ee.Image(
  //  Función que incorpora el transversal a la banda respetando clases excluidas y máscara regional.
  bandNames.iterate(function(bandName, img){
    bandName = ee.String(bandName);
    img = ee.Image(img);

    var original = inputRemapped13.select(bandName);
    var agro = transversal.select(bandName);
    var agroMask = agro.eq(param.transversalClassId);

    var exclusionMask = exclusionClassesTransversal.iterate(
      //  Función que acumula una máscara de los códigos de clase excluidos.
      function(classId, acc){
        acc = ee.Image(acc);
        classId = ee.Number(classId);
        return acc.or(original.eq(classId));
      },
      ee.Image(0)
    );
    exclusionMask = ee.Image(exclusionMask);  // <-- CORREGIDO: Eliminada la llamada a acc fuera de contexto

    var condition = agroMask.and(exclusionMask.not()).updateMask(regionFTMask);
    var result = original.where(condition, param.transversalClassId).rename(bandName);

    return img.addBands(result);
  }, ee.Image([]))
).select(bandNames);

var FinalImage = phase2Image;

// EXCLUSIONES GENERALES & MÁSCARA FINAL

if (param.filterExclusions.classIds.length > 0) {
    var clasifi = ee.List([]);
    //  Función que recupera los píxeles de la clase excluida a partir de la clasificación original.
    param.filterExclusions.classIds.forEach(function(clase){
      var clasif_code = class_input.eq(clase).selfMask();
      clasifi = clasifi.add(class_input.updateMask(clasif_code).selfMask());
    });
    clasifi = ee.ImageCollection(clasifi).max();
    FinalImage = FinalImage.blend(clasifi);
}

if (param.filterExclusions.years.length > 0) {
    var yearExlud = class_input.select(bandNamesExclude);  
    FinalImage = FinalImage.addBands(yearExlud, null, true); 
}
  
FinalImage = FinalImage.select(bandNames).updateMask(regionRaster).toInt8();

FinalImage = FinalImage
          .set('cover','land-cover-classification')
          .set('country', 'peru')
          .set('step', 'preintegration-transversal-injection')
          .set('code_region', param.regionId)
          .set('version', param.outputVersion);

//  VISUALIZACIÓN DE CAPAS REORDENADAS

//  Función que visualiza el mosaico, la clasificación original y el resultado de la integración anual.
param.previewYears.forEach(function(year){
  
  var mosaicYear = mosaic
    .filterMetadata('year', 'equals', year)
    .mosaic()
    .clip(regions);

  //  Capa 1: MOSAICO LANDSAT
  Map.addLayer(
    mosaicYear,
    {
      bands: ['swir1_median', 'nir_median', 'red_median'],
      gain: [0.08, 0.06, 0.2]
    },
    'MOSAICO ' + year,
    false
  );

  //  Capa 2: CLASIFICACIÓN ORIGINAL
  Map.addLayer(
    class_input.select('classification_' + year), 
    {min: 0, max: 72, palette: palette}, 
    '1. Original - ' + year, 
    false
  );

  //  Capa 3: TRANSVERSAL POTENCIAL DISPONIBLE (CLASE 21)
  var capaTransversalPotencial = transversal.select('classification_' + year)
                                            .eq(param.transversalClassId)
                                            .selfMask()
                                            .updateMask(regionRaster);
  Map.addLayer(
    capaTransversalPotencial,
    {palette: ['#ffd966']}, 
    '⚠️ Transversal Potencial (Clase ' + param.transversalClassId + ') - ' + year,
    false
  );
  
  //  Capa 4: PRODUCTO CON LO QUE AGREGO
  Map.addLayer(
    FinalImage.select('classification_' + year), 
    {min: 0, max: 72, palette: palette}, 
    '2. Inyectado Final - ' + year, 
    false
  );
  
});

/**
 * VISUALIZACIÓN, CONTROL DE CALIDAD Y ESTADÍSTICAS
 * ------------------------------------------------------------------------------------------------------------------
 */

//  Centrar vista
Map.centerObject(regions, 10);

// EXPORTACIÓN A ASSET

var filename = 'PERU-' + param.regionId + '-' + param.outputVersion;
/**
 * EXPORTACIÓN Y PRODUCTOS
 * ------------------------------------------------------------------------------------------------------------------
 */

Export.image.toAsset({
    'image': FinalImage,
    'description': filename,
    'assetId': assetOutput + '/' + filename,
    'pyramidingPolicy': { '.default': 'mode' },
    'region': regions.geometry().bounds(),
    'scale': 30,
    'maxPixels': 1e13
});

// GRÁFICOS COMPARATIVOS

if (param.chartOptions.enabled) {
  var clase = param.chartOptions.classId;
  var scale = param.chartOptions.scaleMeters;

  //  Función que genera una banda de área en hectáreas para la clase y le asigna el año.
  var fc_final = ee.ImageCollection.fromImages(years.map(function(year) {
    return FinalImage.select('classification_' + year).eq(clase).multiply(ee.Image.pixelArea()).divide(1e4)
                     .rename('area').set('year', year);
  //  Función que suma el área anual y devuelve una entidad para el gráfico del resultado integrado.
  })).map(function(img) {
    var stats = img.reduceRegion({reducer: ee.Reducer.sum(), geometry: regions.geometry(), scale: scale, maxPixels: 1e13, bestEffort: true});
    return ee.Feature(null, {year: img.get('year'), area_ha: stats.get('area'), tipo: 'Inyectado Final'});
  });

  //  Función que genera el área de píxel en hectáreas de la clase y asigna el año.
  var fc_original = ee.ImageCollection.fromImages(years.map(function(year) {
    return class_input.select('classification_' + year).eq(clase).multiply(ee.Image.pixelArea()).divide(1e4)
                      .rename('area').set('year', year);
  //  Función que suma el área anual y crea la entidad de la serie original.
  })).map(function(img) {
    var stats = img.reduceRegion({reducer: ee.Reducer.sum(), geometry: regions.geometry(), scale: scale, maxPixels: 1e13, bestEffort: true});
    return ee.Feature(null, {year: img.get('year'), area_ha: stats.get('area'), tipo: 'Original Input'});
  });

  var chart = ui.Chart.feature.groups({
    features: fc_original.merge(fc_final),
    xProperty: 'year',
    yProperty: 'area_ha',
    seriesProperty: 'tipo'
  })
  .setChartType('LineChart')
  .setOptions({
    title: 'Análisis de Inyección Temporal – Clase ' + clase,
    hAxis: { title: 'Año' },
    vAxis: { title: 'Área (ha)' },
    lineWidth: 2,
    pointSize: 4,
    colors: ['#eb3449', '#347deb'],
    legend: { position: 'top' }
  });

  print(chart);
}

/**
 * PREPARACIÓN DE DATOS Y FUNCIONES AUXILIARES
 * ------------------------------------------------------------------------------------------------------------------
 */

/**
 * Función que carga y combina las colecciones de mosaicos aplicando los filtros y bandas definidos en esta
 * función.
 *
 * @param {Array<string>} paths - Rutas de las colecciones de mosaicos que se combinarán.
 * @param {number|string} regionId - Identificador de la región de clasificación.
 * @param {*} regionVector - Parámetro de la firma que esta implementación no utiliza.
 * @returns {ee.ImageCollection} Colección preparada con los filtros, bandas y máscaras indicados.
 */
function getMosaic(paths, regionId, regionVector) {
  var altitude = ee.Image('JAXA/ALOS/AW3D30_V1_1').select('AVE').rename('altitude');
  var slope = ee.Terrain.slope(altitude).int8().rename('slope');
  var longLat = ee.Image.pixelLonLat();
  var shademask2 = ee.Image("projects/mapbiomas-raisg/MOSAICOS/shademask2_v3").rename('shademask2');
  var slppost = ee.Image("projects/mapbiomas-raisg/MOSAICOS/slppost2_30_v3").rename('slppost');

  var mosaicRegion = regionId.toString().slice(0, 3);
  var workspace = ee.ImageCollection(paths[0])
    .merge(ee.ImageCollection(paths[paths.length - 2])) 
    .merge(ee.ImageCollection(paths[paths.length - 1]));

  //  Función que añade bandas auxiliares de relieve, ubicación y sombra.
  var joinedMosaics = workspace.map(function(image){
    return ee.Image.cat(image, altitude, slope, longLat, slppost, shademask2);
  });

  return joinedMosaics.filterMetadata('region_code', 'equals', Number(mosaicRegion));
}