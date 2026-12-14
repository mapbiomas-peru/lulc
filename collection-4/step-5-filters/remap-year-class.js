/**** Start of imports. If edited, may not auto-convert in the playground. ****/
var geometry = /* color: #d63000 */ee.Geometry.MultiPoint(
        [[-80.1580466889185, -5.036874637868725],
         [-80.07399917550303, -5.105543054052825]]);
/***** End of imports. If edited, may not auto-convert in the playground. *****/
/**
 * @título
 * RECLASIFICACIÓN POR AÑO Y CLASE DE REFERENCIA
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Mapa general
 *
 * @Descripción
 * Identifica una clase en los años de referencia y utiliza esa información para corregir los años
 * seleccionados. Permite excluir clases y años y comparar la clasificación original con el resultado.
 *
 * @parámetros_de_usuario {Object} param
 * Parámetros de configuración del procesamiento:
 *
 *   - regionId {Number}: Identificador de la región de trabajo.
 *   - previewYears {Array}: Año o años seleccionados para visualizar o analizar.
 *   - classId {Number}: Código de la clase de interés.
 *   - referenceYears {Array}: Años de referencia para identificar la clase seleccionada.
 *   - remapYears {Array}: Años en los que se aplicará la reclasificación.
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
 * Geometrías importadas sin uso en el procesamiento actual: geometry.
 *
 * Las listas de clases y años de exclusión son criterios de filtrado; no representan geometrías
 * dibujadas.
 *
 * @autor
 * Valeria Llactayo - Adaptado de fog-oasis C3.
 *
 * @actualización
 * Lucy Flores - Actualización de la Colección 4.
 * Valeria Llactayo - Nuevas funcionalidades y visualización.
 *
 * @versión
 * Colección 4
 */

/**
 * PARÁMETROS DE USUARIO
 * ------------------------------------------------------------------------------------------------------------------
 */

var param = {
  regionId         : 70505,  //  Región de clasificación.
  //  Años para solo visualización.
  previewYears     : [

    2017, 2018, 2019, 2020,
    2021, 2022, 2023, 2024, 2025
    ],
  classId          : 21,  //  Clase modelo.
  //  Año modelo.
  referenceYears   : [2022],
  //  Años a remapear.
  remapYears       : [
    2023, 2024, 2025
    ],
  filterExclusions : {    //  Indicar en la lista las clases y años a excluir en el filtro
    //  Lista de clases a excluir en todos los años
    classIds : [33],
    //  Años que se utilizarán en el análisis.
    years    : []
  },
  inputVersion     : 12,  //  Versión de entrada.
  outputVersion    : 13,  //  Versión del producto de salida.
  exportOptions    : {    //  Opciones para exportar**.
    driveFolder : 'DRIVE-EXPORT',  //  Carpeta a exportar archivo Drive.
    toDrive     : false,           //  Exporta clasificaciones a Drive (true o false).
    statistics  : false            //  Exporta las estadísticas de área.
  },
  chartOptions     : {    //  Opción para ver gráfico de tendencia anual**.
    enabled     : true,  //  Usa true/false. true si desea ver el gráfico.
    classId     : 21,    //  Clase a graficar.
    scaleMeters : 30     // 30, 60, 90, 120, 250
  }
};

/**
 * DEPENDENCIAS, RECURSOS E INSUMOS
 * ------------------------------------------------------------------------------------------------------------------
 */

var dirs = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/CollectionDirectories.js');
var paths = dirs.listpaths('peru');

var assetCollection = 'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/GENERAL/classification-ft';
var assetOutput = 'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/GENERAL/classification-ft';
var assetRegions = 'projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/VECTOR/per-regiones-clasificacion-mbperu-3';

var AssetMosaic= [  'projects/nexgenmap/MapBiomas2/LANDSAT/PANAMAZON/mosaics-2',
                    'projects/mapbiomas-raisg/MOSAICOS/mosaics-2',
                    'projects/mapbiomas-peru/assets/LAND-COVER/MOSAICS/mosaics-2'];

var palette = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/Col4-palette.js').paletteC4;
var eePalettes = require('users/gena/packages:palettes');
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
/**
 * PREPARACIÓN DE DATOS Y FUNCIONES AUXILIARES
 * ------------------------------------------------------------------------------------------------------------------
 */

var regionRaster = regions
                      .map(setVersion)
                      .reduceToImage(['version'], ee.Reducer.first());

var mosaicRegion = param.regionId.toString().slice(0, 3);
var mosaic = ee.ImageCollection(AssetMosaic[0]).merge(ee.ImageCollection(AssetMosaic[1])).merge(ee.ImageCollection(AssetMosaic[2]))
            .filterMetadata('region_code', 'equals', Number(mosaicRegion))
            .select(['swir1_median', 'nir_median', 'red_median']);

  //  Obtiene la versión de salida en base al ciclo
 
  var version_input = param.inputVersion;
  var version_output = param.outputVersion;

/**
 * Imagen de entrada
 */

var class_input = ee.ImageCollection(assetCollection)
                 .filterMetadata('code_region', 'equals', param.regionId)
                 .filterMetadata('version', 'equals', param.inputVersion)
                 .first();

print('Imagen input:', class_input);

var years = [
    1985, 1986, 1987, 1988, 1989, 1990,
    1991, 1992, 1993, 1994, 1995, 1996, 
    1997,1998,1999,2000,2001,2002,2003,
    2004,2005,2006,2007,2008,2009,2010,
    2011,2012,2013,2014,2015,2016,2017, 
    2018, 2019, 2020,2021, 2022, 2023, 
    2024,2025
    ];
    
//  Obtención del nombre de las bandas en una lista.
var bandNames = ee.List(
    years.map(
        //  Función que construye el nombre de la banda classification_AAAA.
        function (year) {
            return 'classification_' + String(year);
        }
    )
);

var bandNamesExclude = ee.List(
    param.filterExclusions.years.map(
        //  Función que construye el nombre de la banda classification_AAAA.
        function (year) {
            return 'classification_' + String(year);
        }
    )
);

//  Generación de histograma (Generación de un diccionario de histograma [bandNames, image.bandNames()])
var bandsOccurrence = ee.Dictionary(
    bandNames.cat(class_input.bandNames()).reduce(ee.Reducer.frequencyHistogram())
);

//  Agregación de una máscara de banda
var bandsDictionary = bandsOccurrence.map(
    //  Función que recupera la banda o crea una banda vacía con la máscara de referencia.
    function (key, value) {
        return ee.Image(
            ee.Algorithms.If(
                ee.Number(value).eq(2),
                class_input.select([key]).byte(),
                ee.Image().rename([key]).byte().updateMask(class_input.select(0))
            )
        );
    }
);

//  Conversión de diccionario a imagen
var imageAllBands = ee.Image(
    bandNames.iterate(
        //  Función que añade al acumulador la banda guardada en el diccionario.
        function (band, image) {
            return ee.Image(image).addBands(bandsDictionary.get(ee.String(band)));
        },
        ee.Image().select()
    )
);

//  Seleccionar la banda del año modelo
var modelYearBand = 'classification_' + param.referenceYears[0];
var classModel = param.classId;

var modelImage = class_input.select(modelYearBand).eq(classModel);

/**
 * FILTROS, REMAPEOS Y CORRECCIONES
 * ------------------------------------------------------------------------------------------------------------------
 */

//  Seleccionar las bandas de los años a remapear
//  Función que construye el nombre de la banda classification_AAAA.
var remapBands = param.remapYears.map(function(year) {
    return 'classification_' + year;
});

var remapImage = class_input.select(remapBands);

//  print('bandas a remapear:', remapImage.bandNames())

//  Remapeo bajo un condicional
var remapedImages = remapImage.where(remapImage.neq(classModel).and(modelImage.eq(1)),classModel);

print('Bandas remapeadas:', remapedImages.bandNames());

//  Generación de la imagen resultado o final
var remainingBands = class_input.bandNames().removeAll(remapedImages.bandNames());

var remainingImage = class_input.select(remainingBands);

var FinalImage = remainingImage.addBands(remapedImages);

print('Imagen final:', FinalImage);

  //  EXCLUSIÓN DE CLASES

  if(param.filterExclusions.classIds.length>0){
     var clasifi = ee.List([])
        
        //  Función que recupera los píxeles de la clase excluida desde la clasificación original.
        param.filterExclusions.classIds.forEach(function(clase){
          var clasif_code =class_input.eq(clase).selfMask()
          clasifi = clasifi.add(class_input.updateMask(clasif_code).selfMask())
        })
        
        clasifi = ee.ImageCollection(clasifi)
        clasifi = clasifi.max()
        Map.addLayer(clasifi,{},'clasific exclu_classe',false)
        FinalImage = FinalImage.blend(clasifi)
        print('Clases excluidas en el Filtro temporal', param.filterExclusions.classIds);
  }

  //  Años a excluir
  if(param.filterExclusions.years.length>0){
    var yearExlud = class_input.select(bandNamesExclude);    //  Agrega las bandas.
    FinalImage =  FinalImage.addBands(yearExlud,null,true);  //  Remplaza las clases a no modificar.
    print('Años excluidos en el Filtro temporal', param.filterExclusions.years);
  }
  
FinalImage = FinalImage.select(bandNames)
                    .updateMask(regionRaster);

FinalImage = FinalImage
          .set('cover','land-cover-classification')
          .set('country', 'peru')
          .set('step', 'remap-per-period')
          .set('code_region', param.regionId)
          .set('version', version_output);

print('Imagen filtrada para exportar:', FinalImage);

//  Visualización
//  Función que añade al mapa las bandas original y remapeada del año.
param.previewYears.forEach(function(year){
  
  Map.addLayer(class_input.select('classification_'+year), {
    min:0,
    max:72,
    palette:palette},
    'original-' + year,
    false);
    
    Map.addLayer(FinalImage.select('classification_'+year), {
    min:0,
    max:72,
    palette:palette},
    'remap-' + year,
    false);
    
  });

/**
 * VISUALIZACIÓN, CONTROL DE CALIDAD Y ESTADÍSTICAS
 * ------------------------------------------------------------------------------------------------------------------
 */

Map.addLayer(modelImage.selfMask(), {
    min:0,
    max:1,
    palette:['black']}, 'banda modelo', false);

//  Exportación

var filename = 'filter-peru-' + param.regionId + '-' + param.outputVersion;

  /**
   * EXPORTACIÓN Y PRODUCTOS
   * ------------------------------------------------------------------------------------------------------------------
   */

  Export.image.toAsset({
      'image': FinalImage,
      'description': filename,
      'assetId': assetOutput+'/' +filename,
      'pyramidingPolicy': {
          '.default': 'mode'
      },
      'region': regions.geometry().bounds(),
      'scale': 30,
      'maxPixels': 1e13
  });
  
//  GRÁFICOS

if (param.chartOptions.enabled) {

  var clase = param.chartOptions.classId;
  var scale = param.chartOptions.scaleMeters;

  var imgs = ee.ImageCollection.fromImages(
    //  Función que genera el área de píxel en hectáreas de la clase y asigna el año.
    years.map(function(year) {

      var band = 'classification_' + year;

      var img = FinalImage
        .select(band)
        .eq(clase)
        .multiply(ee.Image.pixelArea())
        .divide(1e4)
        .rename('area')
        .set('year', year);

      return img;
    })
  );

  //  Función que suma el área anual y crea la entidad de la serie procesada.
  var fc = imgs.map(function(img) {

    var stats = img.reduceRegion({
      reducer: ee.Reducer.sum(),
      geometry: regions.geometry(),
      scale: scale,
      maxPixels: 1e13,
      bestEffort: true
    });

    return ee.Feature(null, {
      year: img.get('year'),
      area_ha: stats.get('area'),
      tipo: 'remap'  // 👈 serie 1
    });
  });

  //  IMAGEN ORIGINAL 

  var imgs_original = ee.ImageCollection.fromImages(
    //  Función que genera el área de píxel en hectáreas de la clase y asigna el año.
    years.map(function(year) {

      var band = 'classification_' + year;

      var img = class_input
        .select(band)
        .eq(clase)
        .multiply(ee.Image.pixelArea())
        .divide(1e4)
        .rename('area')
        .set('year', year);

      return img;
    })
  );

  //  Función que suma el área anual y crea la entidad de la serie original.
  var fc_original = imgs_original.map(function(img) {

    var stats = img.reduceRegion({
      reducer: ee.Reducer.sum(),
      geometry: regions.geometry(),
      scale: scale,
      maxPixels: 1e13,
      bestEffort: true
    });

    return ee.Feature(null, {
      year: img.get('year'),
      area_ha: stats.get('area'),
      tipo: 'original'  
    });
  });

  //  UNIR AMBAS SERIES

  var fc_all = fc_original.merge(fc);

  //  GRÁFICO COMPARATIVO

  var chart = ui.Chart.feature.groups({
    features: fc_all,
    xProperty: 'year',
    yProperty: 'area_ha',
    seriesProperty: 'tipo'
  })
  .setChartType('LineChart')
  .setOptions({
    title: 'Comparación área (ha) – Clase ' + clase,
    hAxis: { title: 'Año' },
    vAxis: { title: 'Área (ha)' },
    lineWidth: 2,
    pointSize: 4,
    colors: ['#eb3449', '#347deb'],  //  Original frente a reclasificación
    legend: { position: 'top' }
  });

  print(chart);
}
  