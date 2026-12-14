/**** Start of imports. If edited, may not auto-convert in the playground. ****/
var geo34to9 = /* color: #98ff00 */ee.FeatureCollection(
        [ee.Feature(
            ee.Geometry.Polygon(
                [[[-78.5751741590611, -7.047189964281584],
                  [-78.54427511120954, -6.970178813124736],
                  [-78.53397542859236, -6.940188738973706],
                  [-78.61499959851423, -6.942233577551264],
                  [-78.6901872816197, -7.001870782942451],
                  [-78.71387655163923, -7.025723534263727],
                  [-78.73859578992048, -7.049234334383704],
                  [-78.7341325941197, -7.063885389330553],
                  [-78.67748433972517, -7.080239506939014],
                  [-78.63868886853376, -7.08228373090149],
                  [-78.59371358777204, -7.078195273917542]]]),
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
 * Mapa general
 *
 * @Descripción
 * Corrige grupos de píxeles mediante la clase dominante de su vecindad, de acuerdo con la conectividad
 * y las opciones del filtro. Conserva las clases o años excluidos cuando están configurados.
 *
 * @parámetros_de_usuario {Object} param
 * Parámetros de configuración del procesamiento:
 *
 *   - step {String}: Nombre del producto o etapa de procesamiento.
 *   - regionId {Number}: Identificador de la región de trabajo.
 *   - inputCollection {String}: Etapa o carpeta de procedencia del producto de entrada.
 *   - eightConnected {Boolean}: Usa conectividad de ocho vecinos cuando está activado; de cuatro en
 *     caso contrario.
 *   - previewYears {Number}: Año o años seleccionados para visualizar o analizar.
 *   - inputVersion {Number}: Versión del producto de entrada.
 *   - outputVersion {Number}: Versión del producto de salida.
 *   - minConnectedPixels {Number}: Umbral de tamaño de parche utilizado por el filtro espacial.
 *   - exportOptions {Object}: Opciones de exportación de resultados.
 *       - DriveFolder {String}: Carpeta de Google Drive para las exportaciones.
 *       - toDrive {Boolean}: Habilita la exportación de la clasificación a Google Drive.
 *       - statistics {Boolean}: Habilita la exportación de estadísticas de área.
 *   - filterExclusions {Object}: Configuración de exclusiones del procesamiento.
 *       - classIds {Array}: Clases excluidas del procesamiento.
 *       - years {Array}: Años excluidos del procesamiento.
 *   - pyramidingDisabled {Boolean}: Desactiva la opción de pirámides definida para la exportación.
 *   - remapGeometries {Array}: Geometrías utilizadas por esta configuración; ver notas adicionales.
 *   - chartOptions {Object}: Configuración de gráficos de área por clase.
 *       - enabled {Boolean}: Habilita la visualización del gráfico.
 *       - classId {Number}: Código de la clase de interés.
 *       - scaleMeters {Number}: Escala espacial de cálculo, en metros.
 *       - verGraficoInput {Boolean}: Muestra el gráfico de la clasificación de entrada.
 *
 * @notas_adicionales
 * geo34to9: colecciones de polígonos de corrección incorporadas al remapeo espacial o por periodos.
 *
 * Los polígonos de remapeo deben contener original (clase de origen) y new (clase de destino). Para
 * las correcciones por periodo también se requieren t0 (año inicial) y t1 (año final).
 *
 * Las listas de clases y años de exclusión son criterios de filtrado; no representan geometrías
 * dibujadas.
 *
 * @autor
 * Desconocido
 *
 * @actualización
 * Efraín Turpo - 2023 - Actualización de la Colección 2.
 * Valeria Llactayo - 2024 - Actualización de la Colección 3.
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
  step             : 'spatial-filter',     //  Nombre del producto o etapa de procesamiento.
  regionId         : 70110,                //  Región de clasificación.
  inputCollection  : 'classification-ft',  // 'Classification' / 'classification-ft' Carpeta de colección de imágenes de entrada.
  spatialFilter    : {                     //  Opciones del filtro espacial.
    eightConnected     : true,  //  Usa conectividad de ocho vecinos cuando está activado; de cuatro en  caso contrario.
    minConnectedPixels : 5      //  Umbral de tamaño de parche utilizado por el filtro espacial.
  },
  previewYears     : 2015,                 //  Solo visualización.
  inputVersion     : 11,                   //  Versión de entrada.
  outputVersion    : 12,                   //  Versión de salida.
  exportOptions    : {                     //  Opciones para exportar
    driveFolder        : 'DRIVE-EXPORT',  //  Carpeta a exportar archivo Drive.
    toDrive            : false,           //  Exporta clasificaciones a Drive.
    statistics         : false,           //  Exporta áreas.
    pyramidingDisabled : false            //  Desactiva la opción de pirámides definida para la exportación.
  },
  filterExclusions : {                     //  Indique en la lista las clases y años a excluir en el filtro
    //  Lista de clases a excluir en todos los años
    classIds : [ ],
    //  Años que se utilizarán en el análisis.
    years    : [ ]
  },
  //  Geometrías utilizadas por esta configuración; ver notas adicionales.
  remapGeometries  : [
      geo34to9
    ],
  chartOptions     : {                     //  Opciones para graficar
    enabled         : false,  //  Usa true/false. ¿Desea activar el gráfico de tendencia anual?.
    classId         : 3,      //  Clase a graficar.
    scaleMeters     : 30,     // 30, 60, 90, 120, 250 //  Escala de gráfico.
    verGraficoInput : false   //  Opción para ver gráfico de clasificación de entrada.
  }
};

//  PROCESAMIENTO
var pais = 'peru'
/**
 * DEPENDENCIAS, RECURSOS E INSUMOS
 * ------------------------------------------------------------------------------------------------------------------
 */

var dirs = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/CollectionDirectories.js');
var paths = dirs.listpaths(pais);

var assetClasif = paths.classification;
var assetFiltros = paths.clasificacionFiltros
var dirout  = paths.clasificacionFiltros
var regionesclass = paths.regionVectorBuffer
var AssetMosaic = [paths.mosaics_c4_nexgen, paths.mosaics_c4_raisg, paths.mosaics_c3_v2]

  // Obtiene la version de salida en base al ciclo
 
  var version_input = param.inputVersion;
  var version_output = param.outputVersion;

var prefixo_out = 'filter-'+pais+ '-' + param.regionId + '-' + version_output

var region = ee.FeatureCollection(regionesclass)
                  .filterMetadata("id_regionC","equals", param.regionId);
                  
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

var mosaicRegion = param.regionId.toString().slice(0, 3);
var mosaic = ee.ImageCollection(AssetMosaic[0]).merge(ee.ImageCollection(AssetMosaic[1])).merge(ee.ImageCollection(AssetMosaic[2]))
            .filterMetadata('region_code', 'equals', Number(mosaicRegion))
            .select(['swir1_median', 'nir_median', 'red_median']);
var class4FT;

//  Condicional para carpeta de entrada de colección de imágenes
var assetFilter;

if (param.inputCollection == 'classification'){
  assetFilter = assetClasif;
} 
else if (param.inputCollection == 'classification-ft'){
  assetFilter = assetFiltros;
}

if(param.inputVersion  < 10){
  
    var assetPath = assetFilter + '/classif-' + pais + '-' + param.regionId;
    
    class4FT = ee.Image(assetPath  + '-' + version_input);
   } else   {    
    class4FT = ee.ImageCollection(assetFilter)
               .filterMetadata('code_region', 'equals', param.regionId)
               .filterMetadata('version', 'equals', version_input)
               .first();
     }

print('Imagen input: ',class4FT);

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
    
//  Obtiene la lista de nombres de bandas.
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

  //  Añade la máscara de bandas.
  //  Generación de un diccionario de histograma [bandNames, image.bandNames()]
  var bandsOccurrence = ee.Dictionary(
      bandNames.cat(class4FT.bandNames()).reduce(ee.Reducer.frequencyHistogram())
  );
  
  //  Inserta una banda enmascarada.
  var bandsDictionary = bandsOccurrence.map(
      //  Función que recupera la banda existente o crea una banda de clase 27 con la máscara de referencia.
      function (key, value) {
          return ee.Image(
              ee.Algorithms.If(
                  ee.Number(value).eq(2),
                  class4FT.select([key]).byte(),
                  ee.Image(27).rename([key]).byte().updateMask(class4FT.select(0))
              )
          );
      }
  );
  //  Convierte el diccionario en una imagen.
  var imageAllBands = ee.Image(
      bandNames.iterate(
          //  Función que añade al acumulador la banda guardada en el diccionario.
          function (band, image) {
              return ee.Image(image).addBands(bandsDictionary.get(ee.String(band)));
          },
          ee.Image().select()
      )
  );
  class4FT = imageAllBands

/**
 * APLICACIÓN DEL FILTRO ESPACIAL
 * ------------------------------------------------------------------------------------------------------------------
 */

//  Añade las bandas de píxeles conectados.
var imageFilledConnected = class4FT.addBands(
    class4FT
        .connectedPixelCount(100, param.spatialFilter.eightConnected)
        .rename(bandNames.map(
            //  Función que añade el sufijo _connected al nombre de la banda.
            function (band) {
                return ee.String(band).cat('_connected')
            }
        ))
);

class4FT= imageFilledConnected;

var palette = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/Col4-palette.js').paletteC4

var vis = {
      bands: 'classification_1985',
      min:0,
      max:72,
      palette: palette,
      format: 'png'
    };
var vis2 = {
      min:0,
      max:72,
      palette: palette,
      format: 'png'
    };
var vis3 = {
      bands: 'classification_'+param.previewYears,
      min:0,
      max:72,
      palette: palette,
      format: 'png'
    };

var ano = '1985'
var moda_85 = class4FT.select('classification_'+ano).focal_mode(1, 'square', 'pixels')
moda_85 = moda_85.mask(class4FT.select('classification_'+ano+ '_connected').lte(param.spatialFilter.minConnectedPixels))
var class_outTotal = class4FT.select('classification_'+ano).blend(moda_85)

var anos = ['1986','1987','1988','1989','1990','1991','1992','1993',
            '1994','1995','1996','1997','1998','1999','2000','2001',
            '2002','2003','2004','2005','2006','2007','2008','2009',
            '2010','2011','2012','2013','2014','2015','2016','2017',
            '2018','2019','2020','2021','2022', '2023', '2024','2025'];
            
for (var i_ano=0;i_ano<anos.length; i_ano++){  
  var ano = anos[i_ano]; 
  var moda = class4FT.select('classification_'+ano).focal_mode(1, 'square', 'pixels')
  moda = moda.mask(class4FT.select('classification_'+ano+ '_connected').lte(param.spatialFilter.minConnectedPixels))
  var class_out = class4FT.select('classification_'+ano).blend(moda)
  class_outTotal = class_outTotal.addBands(class_out)
}

var classif_FS = class_outTotal.select(bandNames)

/**
 * FILTROS, REMAPEOS Y CORRECCIONES
 * ------------------------------------------------------------------------------------------------------------------
 */

//  RECLASIFICACIÓN POR GEOMETRÍAS DESPUÉS DEL FILTRO ESPACIAL

if (param.remapGeometries) {

  //  Función que aplica las equivalencias y el periodo de la primera geometría de la colección.
  param.remapGeometries.forEach(function(fc) {

    var feature = ee.Feature(fc.first());

    var originals = String(feature.get('original').getInfo()).split(',');
    var news      = String(feature.get('new').getInfo()).split(',');

    var t0 = Number(feature.get('t0').getInfo());
    var t1 = Number(feature.get('t1').getInfo());

    var maskGeom = ee.Image.constant(1)
      .clip(feature.geometry())
      .selfMask();

    for (var year = t0; year <= t1; year++) {

      var band = 'classification_' + year;

      var img = classif_FS.select(band);

      for (var i = 0; i < originals.length; i++) {

        var original = Number(originals[i]);
        var nuevo    = Number(news[i]);

        img = img.where(
          img.eq(original).and(maskGeom),
          nuevo
        );
      }

      classif_FS = classif_FS.addBands(
        img.rename(band),
        null,
        true
      );
    }

  });

}

//  Clases excluidas
if(param.filterExclusions.classIds.length>0){
   var clasifi = ee.List([])
      class4FT = class4FT.select(bandNames)
      //  Función que recupera los píxeles de la clase excluida desde la clasificación original.
      param.filterExclusions.classIds.forEach(function(clase){
        var clasif_code =class4FT.eq(clase).selfMask()
        clasifi = clasifi.add(class4FT.updateMask(clasif_code).selfMask())
      })
      
      clasifi = ee.ImageCollection(clasifi)
      clasifi = clasifi.max()
      Map.addLayer(clasifi,{},'clasific exclu_classe')
      classif_FS = classif_FS.blend(clasifi)
      print('Clases excluidos en el Filtro temporal: ', param.filterExclusions.classIds);
}

//  Años excluidos
if(param.filterExclusions.years.length>0){
  var yearExlud = class4FT.select(bandNamesExclude);       // Adición de bandas
  classif_FS =  classif_FS.addBands(yearExlud,null,true);  // Remplaza las clases a no modificar
  print('Años excluidos en el Filtro temporal: ', param.filterExclusions.years);
}

class_outTotal = classif_FS.select(bandNames).unmask(27).updateMask(regionRaster)
                              .set('cover', 'LAND-COVER-CLASSIFICATION')
                              .set('country', pais)
                              .set('step', param.step)
                              .set('code_region', param.regionId)
                              .set('version', version_output)

print('Imagen spatial filter:', class_outTotal);

if(param.exportOptions.pyramidingEnabled) {
  Map.addLayer(mosaic.filterMetadata('year', 'equals', param.previewYears)
                     .mosaic()
                     .updateMask(regionRaster), {
        'bands': ['swir1_median', 'nir_median', 'red_median'],
        'gain': [0.08, 0.06, 0.08],
        'gamma': 0.65
    }, 'mosaic-'+param.previewYears, false)
  Map.addLayer(class4FT.select(bandNames), vis3, 'class-ORIGINAL'+param.previewYears);
  Map.addLayer(class_outTotal, vis3, 'class-SPATIAL FILTER'+param.previewYears);
} else {
  Map.addLayer(mosaic.filterMetadata('year', 'equals', param.previewYears)
                     .mosaic()
                     .updateMask(regionRaster), {
          bands: ['swir1_median', 'nir_median', 'red_median'],
          gain: [0.08, 0.06, 0.2]
    }, 'MOSAICO '+param.previewYears, false)
  Map.addLayer(class4FT.select(bandNames)
                       .reproject('EPSG:4326', null, 30), vis3, 'CLASSIF INPUT '+param.previewYears);
  Map.addLayer(class_outTotal.reproject('EPSG:4326', null, 30), vis3, 'CLASSIF SPATIAL FILTER '+param.previewYears);
}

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

  //  Exportar a Google Drive
  if(param.exportOptions.toDrive){
    Export.image.toDrive({
      image: class_outTotal.toInt8(),
      description: prefixo_out + '-DRIVE',
      folder: param.exportOptions.driveFolder,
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
 * Función para generar las estadísticas de cobertura por año y clase
 */
/**
 * Función que calcula áreas por clase y año y crea una tarea de exportación CSV a Drive.
 *
 * Dependencias externas: prefixo_out.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {ee.FeatureCollection} region - Entidades que delimitan la región de cálculo o
 * exportación.
 * @returns {void} No devuelve un valor; aplica las acciones descritas.
 */
function getAreas(image, region) {

  var pixelArea = ee.Image.pixelArea();
  
  var reducer = {
    reducer: ee.Reducer.sum(),
    geometry: region.geometry(),
    scale: 30,
    maxPixels: 1e13
  };
  
  var bandNames = image.bandNames();
  
  var classIds = ee.List.sequence(0, 72);

  //  Función que prepara las áreas por banda y clase y crea la exportación CSV.
  bandNames.evaluate( function(bands, error) {
    
    if(error) print(error.message);
    
    var yearsAreas = [];

    //  Función que construye una fila anual con las áreas de cada clase.
    bands.forEach(function(band) {
    
      var year = ee.String(band).split('_').get(1),
          yearImage = image.select([band]);

      //  Calcular áreas para cada clase cobertura
      //  Función que suma el área en kilómetros cuadrados de esta clase para la banda anual.
      var covers = classIds.map(function(classId) {
  
        classId = ee.Number(classId).int8();
      
        var yearCoverImage = yearImage.eq(classId),
            coverArea = yearCoverImage.multiply(pixelArea).divide(1e6);
        
        return coverArea.reduceRegion(reducer).get(band);
  
      }).add(year);

      //  Generar la lista de keys para el diccionario
      //  Función que construye la clave ID de clase, con cero inicial para códigos menores de 10.
      var keys = classIds.map(function(item) {
  
        item = ee.Number(item).int8();
        
        var stringItem = ee.String(item);
        
        stringItem = ee.Algorithms.If(
          item.lt(10),
          ee.String('ID0').cat(stringItem),
          ee.String('ID').cat(stringItem)
        );
        
        return ee.String(stringItem);
        
      }).add('year');

      //  Crear la lista de features para cada año, sin geometrías
      var dict = ee.Dictionary.fromLists(keys, covers);
  
      yearsAreas.push( ee.Feature(null, dict) );
      
    });

    yearsAreas = ee.FeatureCollection(yearsAreas);

    Export.table.toDrive({
      collection: yearsAreas,
      description: 'ESTADISTICAS-DE-COBERTURA-'+prefixo_out,
      fileFormat: 'CSV',
      folder: 'P09-FiltroEspacial-CLASSIFICATION'
    });
      
  });
  
}

if(param.exportOptions.statistics){
  var areasResult = getAreas(class_outTotal.select(bandNames), regions)
}

// GRÁFICO ENTRADA – FUERA DE LOS BUCLES

if (param.chartOptions.verGraficoInput) {

  var pixelAreaHa = ee.Image.pixelArea().divide(10000);

  var maskStackInput = class4FT
    .select(bandNames)
    .eq(param.chartOptions.classId);

  var areaStackInput = maskStackInput
    .multiply(pixelAreaHa)
    .rename(bandNames);

  var reducerResultInput = areaStackInput.reduceRegion({
    reducer: ee.Reducer.sum(),
    geometry: region.geometry(),
    scale: param.chartOptions.scaleMeters,
    maxPixels: 1e13
  });

  var yearList = ee.List.sequence(1985, 2025);

  //  Función que consulta el área del año y usa cero si falta la banda en el resultado.
  var areasPorAñoInput = yearList.map(function (a) {
    a = ee.Number(a).int();
    var bandName = ee.String('classification_').cat(a.format());

    return ee.Number(
      ee.Algorithms.If(
        reducerResultInput.contains(bandName),
        reducerResultInput.get(bandName),
        0
      )
    );
  });

  var chartInput = ui.Chart.array.values({
      array: ee.Array(areasPorAñoInput),
      axis: 0,
      xLabels: yearList
    })
    .setChartType('LineChart')
    .setOptions({
      title: 'Tendencia Anual INPUT – Clase ' +
             param.chartOptions.classId +
             ' – Región ' + param.regionId,
      legend: { position: 'none' },
      hAxis: {
        title: 'Año',
        viewWindowMode: 'explicit',
        viewWindow: { min: 1985, max: 2025 },
        ticks: [1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020, 2025],
        textStyle: { fontSize: 8 }
      },
      vAxis: {
        title: 'Área (ha)',
        format: 'short'
      },
      lineWidth: 2,
      pointSize: 1
    });

  print('📈 SERIE TEMPORAL – INPUT', chartInput);
}

// GRÁFICO SALIDA – FUERA DE LOS BUCLES

if (param.chartOptions.enabled) {

  var pixelAreaHa = ee.Image.pixelArea().divide(10000);

  var maskStack = class_outTotal
    .select(bandNames)
    .eq(param.chartOptions.classId);

  var areaStack = maskStack
    .multiply(pixelAreaHa)
    .rename(bandNames);

  var reducerResult = areaStack.reduceRegion({
    reducer: ee.Reducer.sum(),
    geometry: region.geometry(),
    scale: param.chartOptions.scaleMeters,
    maxPixels: 1e13
  });

  var yearList = ee.List.sequence(1985, 2025);

  //  Función que consulta el área del año y usa cero si falta la banda en el resultado.
  var areasPorAño = yearList.map(function (a) {
    a = ee.Number(a).int();
    var bandName = ee.String('classification_').cat(a.format());

    return ee.Number(
      ee.Algorithms.If(
        reducerResult.contains(bandName),
        reducerResult.get(bandName),
        0
      )
    );
  });

  var chartOutput = ui.Chart.array.values({
      array: ee.Array(areasPorAño),
      axis: 0,
      xLabels: yearList
    })
    .setChartType('LineChart')
    .setOptions({
      title: 'Tendencia Anual OUTPUT – Clase ' +
             param.chartOptions.classId +
             ' – Región ' + param.regionId,
      legend: { position: 'none' },
      hAxis: {
        title: 'Año',
        viewWindowMode: 'explicit',
        viewWindow: { min: 1985, max: 2025 },
        ticks: [1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020, 2025],
        textStyle: { fontSize: 8 }
      },
      vAxis: {
        title: 'Área (ha)',
        format: 'short'
      },
      lineWidth: 2,
      pointSize: 1
    });

  print('📈 SERIE TEMPORAL – OUTPUT', chartOutput);
}
