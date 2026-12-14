/**** Start of imports. If edited, may not auto-convert in the playground. ****/
var geo34to9 = 
    /* color: #0b4a8b */
    /* shown: false */
    ee.FeatureCollection(
        [ee.Feature(
            ee.Geometry.Polygon(
                [[[-78.6038945432657, -6.957506307189382],
                  [-78.70586140117585, -7.0188453191753375],
                  [-78.72216869027808, -7.041333534746123],
                  [-78.72405750713288, -7.074043520267068],
                  [-78.6588261838907, -7.082220471581724],
                  [-78.59428150615632, -7.068251425455267],
                  [-78.52973682842195, -7.032475115361821],
                  [-78.54758961162507, -6.964322150014071],
                  [-78.53626019570613, -6.932627784383963],
                  [-78.58209332996037, -6.924959706161895],
                  [-78.57574207744538, -6.9486455636080535]]]),
            {
              "original": "3,4",
              "new": "9,9",
              "t0": 1985,
              "t1": 2025,
              "system:index": "0"
            })]);
/***** End of imports. If edited, may not auto-convert in the playground. *****/
/**
 * @título
 * FILTRO ESPACIAL DE CLASIFICACIÓN
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Integración
 *
 * @Descripción
 * Corrige grupos de píxeles mediante la clase dominante de su vecindad, de acuerdo con la conectividad
 * y las opciones del filtro. Conserva las clases o años excluidos cuando están configurados.
 *
 * @parámetros_de_usuario {Object} params
 * Parámetros de configuración del procesamiento:
 *
 *   - inputVersion {Number}: Versión del producto de entrada.
 *   - country {String}: Nombre del país utilizado para seleccionar los insumos.
 *   - eightConnected {Boolean}: Usa conectividad de ocho vecinos cuando está activado; de cuatro en
 *     caso contrario.
 *   - previewYears {Number}: Año o años seleccionados para visualizar o analizar.
 *   - outputVersion {Number}: Versión del producto de salida.
 *   - exportOptions {Object}: Opciones de exportación de resultados.
 *       - DriveFolder {String}: Carpeta de Google Drive para las exportaciones.
 *       - toDrive {Boolean}: Habilita la exportación de la clasificación a Google Drive.
 *   - filterExclusions {Object}: Configuración de exclusiones del procesamiento.
 *       - classIds {Array}: Clases excluidas del procesamiento.
 *   - pyramidingEnabled {Boolean}: Activa la opción de pirámides definida para la exportación.
 *   - chartOptions {Object}: Configuración de gráficos de área por clase.
 *       - enabled {Boolean}: Habilita la visualización del gráfico.
 *       - classId {Number}: Código de la clase de interés.
 *       - scaleMeters {Number}: Escala espacial de cálculo, en metros.
 *
 * @notas_adicionales
 * Geometrías importadas sin uso en el procesamiento actual: geo34to9.
 *
 * Las listas de clases y años de exclusión son criterios de filtrado; no representan geometrías
 * dibujadas.
 *
 * @autor
 * Efraín Turpo
 *
 * @actualización
 * Jose Victorio - 2026 - Actualización C1, según el encabezado original.
 *
 * @versión
 * Colección 4
 */


/**
 * PARÁMETROS DE USUARIO
 * ------------------------------------------------------------------------------------------------------------------
 */

var params = {
  inputVersion     : 10,      //  Versión del producto de entrada.
  country          : 'PERU',  //  Nombre del país utilizado para seleccionar los insumos.
  spatialFilter    : {        //  Opciones del filtro espacial.
    eightConnected: true      //  Conectividad de 8 píxeles.
  },
  min_connect_pixel: 3,       // Tamaño minimo del parche para mantenerse.
  previewYears     : 1998,    //  Solo visualización.
  outputVersion    : 11,      //  Versión del producto de salida.
  exportOptions    : {        //  Opciones para exportar.
    driveFolder       : 'DRIVE-EXPORT',  //  Carpeta a exportar archivo Drive.
    toDrive           : false,           //  Exporta los resultados a Google Drive.
    pyramidingEnabled : true             //  Activa la opción de pirámides definida para la exportación.
  },
  filterExclusions : {        //  Indicar en la lista las clases y años a excluir en el filtro.
    //  Códigos de las clases seleccionadas.
    classIds: []
  },
  chartOptions     : {        //  Configuración de gráficos de área por clase.
    enabled     : false,  //  Activa esta opción; usa false para desactivarla.
    classId     : 21,     //  Código de la clase de interés.
    scaleMeters : 30      //  Resolución de cálculo en metros.
  }
};

/*
 * @procesamiento
 * El flujo de procesamiento incluye:
 *
 * 1. Cargar la clasificación de entrada y sus límites territoriales.
 * 2. Calcular la conectividad y el tamaño de los grupos de píxeles.
 * 3. Obtener la clase dominante de la vecindad y corregir los parches seleccionados.
 * 4. Conservar los valores de las clases y años excluidos según la configuración.
 * 5. Combinar las bandas procesadas y visualizar la comparación con el producto original.
 * 6. Crear las tareas de exportación de rásteres como recursos, rásteres a Google Drive, según las
 *    opciones implementadas en el script.
 */

/**
 * DEPENDENCIAS, RECURSOS E INSUMOS
 * ------------------------------------------------------------------------------------------------------------------
 */
// Fuentes compartidas de mosaicos; se combinan todas las rutas configuradas.
var mosaicConfig = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/CollectionDirectories.js');

// Configuración compartida del rango y los colores de clasificación.
var classificationConfig = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/CollectionDirectories.js');

//  Rutas y recursos.
var dirs = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/CollectionDirectories.js');
var paths = dirs.listpaths(params.country);
//  Projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/integración-pais/PERU-' +params.inputVersion
var dirinput = 'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/integracion-pais';
var dirout = 'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/integracion-pais';

var regionesclassRaster = 'projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/RASTER/mb-peru-regiones-mosaico-2'
var regionesclass = 'projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/VECTOR/per-clasificacion-mosaicos-5'

var AssetMosaic =  mosaicConfig.AssetMosaic

var version_input = params.inputVersion;
var version_output = params.outputVersion;
var prefixo_out = params.country.toUpperCase() + '-' + version_output;

var region = ee.FeatureCollection(regionesclass);
                  
/**
 * Función que asigna version = 1 a cada entidad para poder rasterizar su cobertura.
 *
 * @param {ee.Feature} item - Entidad a la que se asigna la propiedad version.
 * @returns {ee.Feature} Entidad con los atributos actualizados.
 */
var setVersion = function(item) {
   return item.set('version', 1) 
};
var regionRaster = region
  .map(setVersion)
  .reduceToImage(['version'], ee.Reducer.first());

var mosaic = mosaicConfig.mergeMosaics(AssetMosaic)
            .select(['swir1_median', 'nir_median', 'red_median']);
            
var class_input = ee.ImageCollection(dirinput)
               .filterMetadata('version', 'equals', version_input)
               .first();
               
print(class_input);

var years = [
    1985, 1986, 1987, 1988,
    1989, 1990, 1991, 1992,
    1993, 1994, 1995, 1996,
    1997, 1998, 1999, 2000,
    2001, 2002, 2003, 2004,
    2005, 2006, 2007, 2008,
    2009, 2010, 2011, 2012,
    2013, 2014, 2015, 2016,
    2017, 2018, 2019, 2020,
    2021, 2022, 2023, 2024,
    2025];    
    
//  Obtener la lista de nombres de bandas.
var bandNames = ee.List(
    years.map(
        //  Función que construye el nombre de la banda classification_AAAA.
        function (year) {
            return 'classification_' + String(year);
        }
    )
);
  
//  Añadir la máscara de bandas.
//  Generación de un diccionario de histograma [bandNames, image.bandNames()].
var bandsOccurrence = ee.Dictionary(
    bandNames.cat(class_input.bandNames()).reduce(ee.Reducer.frequencyHistogram())
);

print(bandsOccurrence);

//  Insertar una banda enmascarada.
var bandsDictionary = bandsOccurrence.map(
    //  Función que recupera la banda existente o crea una banda de clase 27 con la máscara de referencia.
    function (key, value) {
        return ee.Image(
            ee.Algorithms.If(
                ee.Number(value).eq(2),
                class_input.select([key]).byte(),
                ee.Image(27).rename([key]).byte().updateMask(class_input.select(0))
            )
        );
    }
);
//  Convertir el diccionario en una imagen.
var imageAllBands = ee.Image(
    bandNames.iterate(
        //  Función que añade al acumulador la banda guardada en el diccionario.
        function (band, image) {
            return ee.Image(image).addBands(bandsDictionary.get(ee.String(band)));
        },
        ee.Image().select()
    )
);
class_input = imageAllBands

//  Añadir las bandas de píxeles conectados.
var imageFilledConnected = class_input.addBands(
    class_input
        .connectedPixelCount(100, params.spatialFilter.eightConnected)
        .rename(bandNames.map(
            //  Función que añade el sufijo _connected al nombre de la banda.
            function (band) {
                return ee.String(band).cat('_connected')
            }
        ))
);


class_input= imageFilledConnected;

var palette = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/Col4-palette-integracion.js').paletteC4Int;
var vis = {
      bands: 'classification_1985',
      min:classificationConfig.classificationVis.min,
      max:classificationConfig.classificationVis.max,
      palette: classificationConfig.getClassificationPalette(palette),
      format: 'png'
    };
var vis2 = {
      min:classificationConfig.classificationVis.min,
      max:classificationConfig.classificationVis.max,
      palette: classificationConfig.getClassificationPalette(palette),
      format: 'png'
    };
var vis3 = {
      bands: 'classification_'+params.previewYears,
      min:classificationConfig.classificationVis.min,
      max:classificationConfig.classificationVis.max,
      palette: classificationConfig.getClassificationPalette(palette),
      format: 'png'
    };

var ano = '1985';
var moda_85 = class_input.select('classification_'+ano).focal_mode(1, 'square', 'pixels');
moda_85 = moda_85.mask(class_input.select('classification_'+ano+ '_connected').lte(param.min_connect_pixel));
var class_outTotal = class_input.select('classification_'+ano).blend(moda_85);


var anos = ['1986','1987','1988','1989','1990','1991','1992','1993',
            '1994','1995','1996','1997','1998','1999','2000','2001',
            '2002','2003','2004','2005','2006','2007','2008','2009',
            '2010','2011','2012','2013','2014','2015','2016','2017',
            '2018','2019','2020','2021','2022', '2023', '2024', '2025'];
            
for (var i_ano=0;i_ano<anos.length; i_ano++){  
  var ano = anos[i_ano]; 
  var moda = class_input.select('classification_'+ano).focal_mode(1, 'square', 'pixels');
  moda = moda.mask(class_input.select('classification_'+ano+ '_connected').lte(param.min_connect_pixel));
  var class_out = class_input.select('classification_'+ano).blend(moda);
  class_outTotal = class_outTotal.addBands(class_out);
}

var classif_FS = class_outTotal.select(bandNames);

//  Excluir clase y años.
//  Clases excluidas.
if(params.filterExclusions.classIds.length>0){
   var clasifi = ee.List([])
      class_input = class_input.select(bandNames)
      //  Función que recupera los píxeles de la clase excluida desde la clasificación original.
      params.filterExclusions.classIds.forEach(function(clase){
        var clasif_code =class_input.eq(clase).selfMask()
        clasifi = clasifi.add(class_input.updateMask(clasif_code).selfMask())
      })
      
      clasifi = ee.ImageCollection(clasifi)
      clasifi = clasifi.max()
      Map.addLayer(clasifi,{},'clasific exclu_classe')
      classif_FS = classif_FS.blend(clasifi)
      print('Clases excluidos en el Filtro espacial', params.filterExclusions.classIds);
}

/**
 * FILTROS, REMAPEOS Y CORRECCIONES
 * ------------------------------------------------------------------------------------------------------------------
 */

//  RECLASIFICACIÓN POR GEOMETRÍAS DESPUÉS DEL FILTRO ESPACIAL

class_outTotal = classif_FS.select(bandNames);
                              
print('Result', class_outTotal);

if(params.exportOptions.pyramidingEnabled === false) {
  Map.addLayer(mosaic.filterMetadata('year', 'equals', params.previewYears)
                     .mosaic()
                     .updateMask(regionRaster), {
        'bands': ['swir1_median', 'nir_median', 'red_median'],
        'gain': [0.08, 0.06, 0.08],
        'gamma': 0.65
    }, 'mosaic-'+params.previewYears, false);
  Map.addLayer(class_input.select(bandNames), vis3, 'Integrado original - '+params.previewYears);
  Map.addLayer(class_outTotal, vis3, 'Integrado + Filtro espacial - '+params.previewYears);
} else if (params.exportOptions.pyramidingEnabled === true) {
  Map.addLayer(mosaic.filterMetadata('year', 'equals', params.previewYears)
                     .mosaic()
                     .updateMask(regionRaster), {
        'bands': ['swir1_median', 'nir_median', 'red_median'],
        'gain': [0.08, 0.06, 0.08],
        'gamma': 0.65
    }, 'mosaic-'+params.previewYears, false);
  Map.addLayer(class_input.select(bandNames)
                      , vis3, 'class-ORIGINAL'+params.previewYears);
  Map.addLayer(class_outTotal.reproject('EPSG:4326', null, 30), vis3, 'class-SPATIAL FILTER'+params.previewYears);
}

//  Propiedades
class_outTotal = class_outTotal
                            .set('version', version_output)
                            .set('country', params.country)
print(class_outTotal, 'class_outTotal');

/**
 * EXPORTACIÓN Y PRODUCTOS
 * ------------------------------------------------------------------------------------------------------------------
 */

Export.image.toAsset({
    'image': class_outTotal,
    'description': prefixo_out,
    'assetId': dirout+'/'+ prefixo_out,
    'pyramidingPolicy': {
        '.default': 'mode'
    },
    'region': region.geometry().bounds(),
    'scale': 30,
    'maxPixels': 1e13
});

  //  Exportar a Google Drive.
  if(params.exportOptions.toDrive){
    Export.image.toDrive({
      image: class_outTotal.toInt8(),
      description: prefixo_out + '-DRIVE',
      folder: params.exportOptions.driveFolder,
      scale: 30,
      maxPixels: 1e13,
      region: region.geometry().bounds()
    });
  }

/**
 * PREPARACIÓN DE DATOS Y FUNCIONES AUXILIARES
 * ------------------------------------------------------------------------------------------------------------------
 */

/**
 * Función que aplica las equivalencias de clases de los polígonos y combina las zonas corregidas con la
 * imagen.
 *
 * @param {ee.Image} imageYear - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {Array<ee.FeatureCollection>} polygons - Colecciones de polígonos con las reglas de
 * remapeo.
 * @param {*} years - Parámetro de la firma que esta implementación no utiliza.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
function remapWithPolygons(imageYear, polygons, years) {

  if (polygons.length > 0) {

    //  Función que aplica los remapeos por polígono y periodo y actualiza la imagen anual.
    polygons.forEach(function(polygon){

      //  Función que remapea dentro del polígono únicamente los años entre t0 y t1.
      var excluded = polygon.map(function(layer){

        var area = imageYear.clip(layer);

        var from = ee.String(layer.get('original')).split(',');
        var to   = ee.String(layer.get('new')).split(',');

        var t0 = ee.Number.parse(layer.get('t0'));
        var t1 = ee.Number.parse(layer.get('t1'));

        var yearsSel = ee.List.sequence(t0, t1);

        //  Función que convierte el código de clase de texto a número de Earth Engine.
        from = from.map(function(item){
          return ee.Number.parse(item);
        });

        //  Función que convierte el código de clase de texto a número de Earth Engine.
        to = to.map(function(item){
          return ee.Number.parse(item);
        });

        var remapRY = area;

        /**
         * Función que remapea la banda del año actual y la incorpora a la imagen acumulada.
         *
         * Dependencias externas: area, from, to.
         *
         * @param {number|ee.Number} year - Año o límite temporal utilizado por la función.
         * @param {ee.Image} previousImage - Imagen acumulada de la iteración anterior.
         * @returns {ee.Image} Imagen resultante de las operaciones descritas.
         */
        var imageOperation = function(year, previousImage){

          var band = ee.String('classification_')
                        .cat(ee.Number(year).toInt());

          var remapYear = area
              .select(band)
              .remap(from, to)
              .rename(band);

          return ee.Image(previousImage)
              .addBands(remapYear, null, true);

        };

        remapRY = ee.Image(yearsSel.iterate(imageOperation, remapRY));

        return remapRY;

      });

      excluded = ee.ImageCollection(excluded).mosaic();

      imageYear = excluded.unmask(imageYear);

    });

  }

  return imageYear;

}

// GRÁFICO COMPARATIVO DE ENTRADA Y FILTRO ESPACIAL

if (params.chartOptions.enabled) {

  var clase = params.chartOptions.classId;
  var scale = params.chartOptions.scaleMeters;

  //  ENTRADA

  var areaInput = class_input
    .select(bandNames)
    .eq(clase)
    .multiply(ee.Image.pixelArea())
    .divide(10000);

  var statsInput = areaInput.reduceRegion({
    reducer: ee.Reducer.sum(),
    geometry: region.geometry(),
    scale: scale,
    maxPixels: 1e13,
    bestEffort: true,
    tileScale: 4
  });

  //  FILTRO ESPACIAL

  var areaOutput = class_outTotal
    .select(bandNames)
    .eq(clase)
    .multiply(ee.Image.pixelArea())
    .divide(10000);

  var statsOutput = areaOutput.reduceRegion({
    reducer: ee.Reducer.sum(),
    geometry: region.geometry(),
    scale: scale,
    maxPixels: 1e13,
    bestEffort: true,
    tileScale: 4
  });

  //  COLECCIÓN DE ENTIDADES PARA EL GRÁFICO

  var features = ee.FeatureCollection(
    //  Función que crea la fila anual con áreas de entrada y salida, usando cero para bandas ausentes.
    years.map(function(year) {

      return ee.Feature(null, {
        year: year,
        Input: ee.Number(
          ee.Algorithms.If(
            statsInput.contains('classification_' + year),
            statsInput.get('classification_' + year),
            0
          )
        ),
        Filtrado: ee.Number(
          ee.Algorithms.If(
            statsOutput.contains('classification_' + year),
            statsOutput.get('classification_' + year),
            0
          )
        )
      });

    })
  );

  //  GRÁFICO

  var chart = ui.Chart.feature.byFeature(
      features,
      'year',
      ['Input', 'Filtrado']
    )
    .setChartType('LineChart')
    .setOptions({
      title: 'Comparación Input vs Filtro Espacial - Clase ' + clase,
      hAxis: {
        title: 'Año'
      },
      vAxis: {
        title: 'Área (ha)'
      },
      lineWidth: 2,
      pointSize: 4,
      colors: ['#d62728', '#1f77b4'],
      legend: {
        position: 'top'
      }
    });

  print(chart);
}

