/**** Start of imports. If edited, may not auto-convert in the playground. ****/
var geometry = /* color: #d63000 */ee.Geometry.Point([-76.79971751131355, -8.249267161622237]);
/***** End of imports. If edited, may not auto-convert in the playground. *****/
/**
 * @título
 * RELLENO DE VACÍOS TEMPORALES (PRUEBA)
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Mapa general
 *
 * @Descripción
 * Completa valores sin clasificación usando la información disponible en la serie temporal. Permite
 * excluir clases y años, comparar resultados y exportar una nueva versión.
 *
 * @parámetros_de_usuario {Object} param
 * Parámetros de configuración del procesamiento:
 *
 *   - country {String}: Nombre del país utilizado para seleccionar los insumos.
 *   - step {String}: Nombre del producto o etapa de procesamiento.
 *   - regionId {Number}: Identificador de la región de trabajo.
 *   - previewYears {Array}: Año o años seleccionados para visualizar o analizar.
 *   - inputVersion {Number}: Versión del producto de entrada.
 *   - outputVersion {Number}: Versión del producto de salida.
 *   - ExportOpcion {Object}: Opciones de exportación de resultados.
 *       - DriveFolder {String}: Carpeta de Google Drive para las exportaciones.
 *       - toDrive {Boolean}: Habilita la exportación de la clasificación a Google Drive.
 *       - statistics {Boolean}: Habilita la exportación de estadísticas de área.
 *   - filterExclusions {Object}: Configuración de exclusiones del procesamiento.
 *       - classIds {Array}: Clases excluidas del procesamiento.
 *       - years {Array}: Años excluidos del procesamiento.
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
 * Desconocido
 *
 * @actualización
 * Marcos - 2018 - Actualización.
 * Efraín Turpo - 20181008 - Adaptación para la Colección 2.
 * Efraín Turpo - 20181021 - Años sin clasificación en toda la región.
 * João - 20191030 - Optimización y metadatos de imagen.
 * Efraín Turpo - 20210123 - Exclusión y selección del recurso de entrada.
 * Valeria Llactayo - 20240201 - Actualización para la Colección 3.
 * Lucy Flores - 20251107 - Adaptación para la Colección 4.
 * Valeria Llactayo - 20261004 - Relleno de píxeles vacíos (0) con 27.
 *
 * @versión
 * Colección 4
 */

/**
 * PARÁMETROS DE USUARIO
 * ------------------------------------------------------------------------------------------------------------------
 */

var param = {
  country          : 'peru',             //  Nombre del país utilizado para seleccionar los insumos.
  step             : 'gap-fill-filter',  //  Nombre del producto o etapa de procesamiento.
  regionId         : 70106,              //  Región de clasificación.
  //  Solo visualización.
  previewYears     : [    1985, 1986, 1987, 1988,
    1989, 1990, 1991, 1992,
    1993, 1994, 1995, 1996,
    1997, 1998, 1999, 2000,
    2001, 2002, 2003, 2004,
    2005, 2006, 2007, 2008,
    2009, 2010, 2011, 2012,
    2013, 2014, 2015, 2016,
    2017, 2018, 2019, 2020,
    2021, 2022, 2023, 2024,
    2025],
  inputVersion     : 3,                  //  Versión de entrada.
  outputVersion    : 31,                 //  Versión del producto de salida.
  exportOptions    : {                   //  Opción para exportación
    driveFolder : 'DRIVE-EXPORT',  //  Carpeta a exportar archivo Drive.
    toDrive     : false,           //  Usa true/false. Exporta clasificaciones a Drive .
    statistics  : false            //  Exporta las estadísticas de área.
  },
  filterExclusions : {                   //  Indicar en la lista las clases y años a excluir en el filtro
    //  Lista de clases a excluir en todos los años
    classIds : [
          //29,
        ],
    //  Lista de años a excluir con todas la clases
    years    : [
          //2025,
        ]
  },
  chartOptions     : {                   //  Opción para mostrar gráfico de tendencia anual
    enabled     : true,  //  Usa true/false. ¿Deseas graficar?.
    classId     : 3,     //  Indica la clase a graficar.
    scaleMeters : 90     // 30, 60, 90, 120, 250 //  Indica la escala del gráfico.
  }
};

/**
 * DEPENDENCIAS, RECURSOS E INSUMOS
 * ------------------------------------------------------------------------------------------------------------------
 */

/**
 * Procesamiento
 */
var dirs = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/CollectionDirectories.js');
var paths = dirs.listpaths(pais);

var assetCollection = paths.classification;
var assetOutput = paths.clasificacionFiltros
var assetOutputMetadata = paths.filtrosMetadata
var assetRegions = paths.regionVector

var AssetMosaic= [paths.mosaics_c4_nexgen, paths.mosaics_c4_raisg, paths.mosaics_c3_v2]
var pais = 'peru';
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

//  Paletas
var palette = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/Col4-palette.js').paletteC4;

var eePalettes = require('users/gena/packages:palettes');

//  Regiones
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
                      
//  Mosaicos
var mosaicRegion = param.regionId.toString().slice(0, 3);

var mosaic = ee.ImageCollection(AssetMosaic[0]).merge(ee.ImageCollection(AssetMosaic[1])).merge(ee.ImageCollection(AssetMosaic[2]))
            .filterMetadata('region_code', 'equals', Number(mosaicRegion))
            .select(['swir1_median', 'nir_median', 'red_median']);

/**
 * Funciones definidas por el usuario
 */
/**
 * Función que rellena vacíos temporales primero hacia adelante y luego hacia atrás, conservando el orden de
 * bandas.
 *
 * Dependencias externas: bandNames.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
var applyGapFill = function (image) {

    //  Rellena los vacíos desde t0 hasta tn.
    var imageFilledt0tn = bandNames.slice(1)
        .iterate(
            //  Función que rellena los vacíos del año con la primera banda de la imagen acumulada.
            function (bandName, previousImage) {

                var currentImage = image.select(ee.String(bandName));

                previousImage = ee.Image(previousImage);

                currentImage = currentImage.unmask(
                    previousImage.select([0]));

                return currentImage.addBands(previousImage);

            }, ee.Image(image.select([bandNames.get(0)]))
        );

    imageFilledt0tn = ee.Image(imageFilledt0tn);

    //  Rellena los vacíos desde tn hasta t0.
    var bandNamesReversed = bandNames.reverse();

    var imageFilledtnt0 = bandNamesReversed.slice(1)
        .iterate(
            //  Función que rellena los vacíos del año con la última banda de la serie acumulada en sentido
            //  inverso.
            function (bandName, previousImage) {

                var currentImage = imageFilledt0tn.select(ee.String(bandName));

                previousImage = ee.Image(previousImage);

                currentImage = currentImage.unmask(
                    previousImage.select(previousImage.bandNames().length().subtract(1)));

                return previousImage.addBands(currentImage);

            }, ee.Image(imageFilledt0tn.select([bandNamesReversed.get(0)]))
        );

    imageFilledtnt0 = ee.Image(imageFilledtnt0).select(bandNames);

    return imageFilledtnt0;
};

  //  Obtiene la version de salida en base al ciclo

  var version_input = param.inputVersion;
  var version_output = param.outputVersion;

if(version_input < 10){
    var assetPath = assetCollection + '/classif-' + pais + '-' + param.regionId+'-' + version_input;
    var image = ee.Image(assetPath);
   
} else {
    var image = ee.ImageCollection(assetOutput)
                   .filterMetadata('code_region', 'equals', param.regionId)
                   .filterMetadata('version', 'equals', param.inputVersion)
                   .min()
}
print('Imagen input: ',image)

//  Obtengo los nombres de las bandas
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

/**
 * FILTROS, REMAPEOS Y CORRECCIONES
 * ------------------------------------------------------------------------------------------------------------------
 */

//  Condicional para exclusión de años
if(param.filterExclusions.years.length>0){
var yearmaskExcl = ee.Image(0)
//  Función que añade una banda de ceros para excluir el año del procesamiento.
param.filterExclusions.years.forEach(function(year){
  yearmaskExcl = yearmaskExcl.addBands(ee.Image(0).rename('classification_' + String(year)))
})
yearmaskExcl = yearmaskExcl.slice(1).selfMask()
print(yearmaskExcl)
  
}

//  Inserta máscara de píxeles para clase 27
var original =image
if(param.filterExclusions.years.length>0){
image = image.addBands(yearmaskExcl, null, true)
  }
var classif = ee.Image();
var bandnameReg = image.bandNames();
bandnameReg.getInfo().forEach(
  //  Función que enmascara la clase 27 de la banda y la añade a la clasificación.
  function (bandName) {
    var imagey = image.select(bandName)
    var band0 = imagey.updateMask(imagey.unmask().neq(27))
    classif = classif.addBands(band0.rename(bandName))
  }
)
image =classif.select(bandnameReg);

//  Generación de un diccionario de histograma [bandNames, image.bandNames()]
var bandsOccurrence = ee.Dictionary(
    bandNames.cat(image.bandNames()).reduce(ee.Reducer.frequencyHistogram())
);

var bandsDictionary = bandsOccurrence.map(
    //  Función que selecciona la banda existente o crea una banda vacía con la máscara de referencia.
    function (key, value) {
        return ee.Image(
            ee.Algorithms.If(
                ee.Number(value).eq(2),
                image.select([key]).byte(),
                ee.Image().rename([key]).byte().updateMask(image.select(0))
            )
        );
    }
);

var imageAllBands = ee.Image(
    bandNames.iterate(
        //  Función que añade al acumulador la banda guardada en el diccionario.
        function (band, image) {
            return ee.Image(image).addBands(bandsDictionary.get(ee.String(band)));
        },
        ee.Image().select()
    )
);

//  Genera años de píxeles de imagen
var imagePixelYear = ee.Image.constant(years)
    .updateMask(imageAllBands)
    .rename(bandNames);

//  Aplicación de filtro 
var imageFilledtnt0 = applyGapFill(imageAllBands);
var imageFilledYear = applyGapFill(imagePixelYear);

var bandsDictionaryTwo = bandsOccurrence.map(
    //  Función que selecciona la banda existente o crea una banda de clase 27 con la máscara de referencia.
    function (key, value) {
        return ee.Image(
            ee.Algorithms.If(
                ee.Number(value).eq(2),
                original.select([key]).byte(),
                ee.Image(27).rename([key]).byte().updateMask(image.select(0))
            )
        );
    }
);

var imageAllBandsTwo = ee.Image(
    bandNames.iterate(
        //  Función que añade al acumulador la banda guardada en el diccionario.
        function (band, image) {
            return ee.Image(image).addBands(bandsDictionaryTwo.get(ee.String(band)));
        },
        ee.Image().select()
    )
);

var Class_Original = imageAllBandsTwo;
var Class_Filtrada = imageFilledtnt0.select(bandNames);
  //  Excluir clase y años
  //  Clases excluidas del relleno de vacíos
  if(param.filterExclusions.classIds.length>0){

        //  Función que restaura los valores originales de la clase excluida del filtro.
        param.filterExclusions.classIds.forEach(function(clase){
          Class_Filtrada = Class_Filtrada.where(Class_Filtrada.eq(clase),Class_Original)
                                         
        })
        print('Clases excluidos en el Filtro temporal', param.filterExclusions.classIds);
  }

  //  Años a excluir
  if(param.filterExclusions.years.length>0){
  
    var yearExlud = original.select(bandNamesExclude);  // Adición de bandas

    Class_Filtrada =  Class_Filtrada.addBands(yearExlud,null,true);  //  Remplaza las clases a no modificar
    print('Años excluidos en el Filtro temporal', param.filterExclusions.years);
  }
  
imageFilledtnt0 =Class_Filtrada.select(bandNames)
imageFilledtnt0  = imageFilledtnt0.unmask(27).updateMask(regionRaster);

/**
 * Preparación para la exportación
 */
var imageName = 'filter-' + pais + '-' + param.regionId + '-' + version_output;

imageFilledtnt0 = imageFilledtnt0.select(bandNames)
        .set('cover','land-cover-classification')
        .set('country', pais)
        .set('step', param.step)
        .set('code_region', param.regionId)
        .set('version', version_output)
 
print('Imagen gapfill: ',imageFilledtnt0);

/**
 * EXPORTACIÓN Y PRODUCTOS
 * ------------------------------------------------------------------------------------------------------------------
 */

Export.image.toAsset({
    'image': imageFilledtnt0,
    'description': imageName,
    'assetId': assetOutput   + '/' +  imageName,
    'pyramidingPolicy': {
        '.default': 'mode'
    },
    'region': regions.geometry().bounds(),
    'scale': 30,
    'maxPixels': 1e13
});

var imageNameGapFill = 'filter-' + pais + '-' + param.regionId + '-' + version_output + '-metadata';

imageFilledYear = imageFilledYear.set('cover','land-cover-classification')
                                .set('country', pais)
                                .set('step', param.step)
                                .set('code_region', param.regionId)
                                .set('version', version_output)
                                
Export.image.toAsset({
    'image': imageFilledYear,  
    'description': imageNameGapFill,
    'assetId': assetOutputMetadata + '/' + imageNameGapFill,
    'pyramidingPolicy': {
        '.default': 'mode'
    },
    'region': regions.geometry().bounds(),
    'scale': 30,
    'maxPixels': 1e13
});

//  Exportar a Google Drive
if(param.exportOptions.toDrive){
  Export.image.toDrive({
    image: imageFilledtnt0.select(bandNames).toInt8(),
    description: imageName + '-DRIVE',
    folder: param.exportOptions.driveFolder,
    scale: 30,
    maxPixels: 1e13,
    region: regions.geometry().bounds()
  });
}

/**
 * Capas
 */

for (var yearI= 0; yearI<param.previewYears.length; yearI++){
var vis = {
    'bands': ['classification_' + param.previewYears[yearI]],
    'min': 0,
    'max': 72,
    'palette': palette,
    'format': 'png'
};
    
Map.addLayer(mosaic.filterMetadata('year', 'equals', param.previewYears[yearI])
                   .mosaic()
                   .updateMask(regionRaster), {
          bands: ['swir1_median', 'nir_median', 'red_median'],
          gain: [0.08, 0.06, 0.2]
  }, 'MOSAICO '+param.previewYears[yearI], false)
  
Map.addLayer(
    original,
    vis,
    'CLASIFICACIÓN INPUT ' + param.previewYears[yearI], false);

Map.addLayer(
    imageFilledtnt0.select(bandNames),
    vis,
    'CLASIFICACIÓN GAPFILL ' + param.previewYears[yearI], false);

}

/**
 * VISUALIZACIÓN, CONTROL DE CALIDAD Y ESTADÍSTICAS
 * ------------------------------------------------------------------------------------------------------------------
 */

Map.addLayer(
    regions.style({
        "color": "ff0000",
        "fillColor": "ff000000"
    }),
    {
        "format": "png"
    },
    'REGIÓN ' + param.regionId,
    false);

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

  //  Función que calcula estadísticas para las bandas evaluadas y crea la exportación CSV.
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
      description: 'ESTADISTICAS-DE-COBERTURA',
      fileFormat: 'CSV',
      folder: 'P09-GapFill-CLASSIFICATION'
    });
      
  });
  
}
//  Generar estadísticas de cobertura

if(param.exportOptions.statistics){
  var areasResult = getAreas(imageFilledtnt0.select(bandNames), regions)
}

if (param.chartOptions.enabled) {

  //  Calcular el área de cada píxel en hectáreas
  var pixelAreaHa = ee.Image.pixelArea().divide(10000);  //  m² → ha

  //  Crear una máscara por banda: 1 si la clase == claseGraph, 0 si no
  var maskStack = imageFilledtnt0.select(bandNames).eq(param.chartOptions.classId);

  //  Multiplicar la máscara por el área de píxel
  var areaStack = maskStack.multiply(pixelAreaHa).rename(bandNames);

  //  Calcular el área total por banda (año)
  var reducerResult = areaStack.reduceRegion({
    reducer: ee.Reducer.sum(),
    geometry: imageFilledtnt0.geometry(),  //  O regions.geometry().bounds() si tu ROI es muy grande
    scale: param.chartOptions.scaleMeters,
    maxPixels: 1e13
  });

  //  Construir lista de años y áreas
  var yearList = ee.List.sequence(1985, 2025);
  //  Función que obtiene y redondea el área anual, con cero como valor predeterminado.
  var areasPorAño = yearList.map(function(a) {
    var bandName = ee.String('classification_').cat(ee.Number(a).int().format());
    //  Usa get(key, 0) para evitar null si no existe la banda
    var value = ee.Dictionary(reducerResult).get(bandName, 0);
    return ee.Number(value).round();
  });

  print('Áreas por año:', areasPorAño);

  // 6️⃣ Crear gráfico de tendencia
  var chart = ui.Chart.array.values({
    array: ee.Array(areasPorAño),
    axis: 0,
    xLabels: yearList
  }).setOptions({
    title: 'Tendencia Anual - Clase ' + param.chartOptions.classId,
    titlePosition: 'center',
    legend: {position: 'none'},
    hAxis: {
      title: 'Año',
      viewWindow: {min: 1985, max: 2025},
      scaleType: 'linear',
      textStyle: {italic: false, bold: false},
      titleTextStyle: {italic: false, bold: true, fontSize: 9},
      ticks: [1985, 1990, 2000, 2010, 2020, 2025]
    },
    vAxis: {
      title: 'Área (ha)',
      textStyle: {italic: false, bold: false},
      titleTextStyle: {italic: false, bold: true},
      format: 'short'
    },
    colors: [palette[param.chartOptions.classId]],
    lineWidth: 2,
    pointSize: 1,
    chartArea: {backgroundColor: '#5e5d5a'},
  });

  print('Estadísticas clase ' + param.chartOptions.classId + ' - escala ' + param.chartOptions.scaleMeters, chart);
}
