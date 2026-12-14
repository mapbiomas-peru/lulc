/**** Start of imports. If edited, may not auto-convert in the playground. ****/
var REGION_APPLY = /* color: #d63000 */ee.FeatureCollection([]);
/***** End of imports. If edited, may not auto-convert in the playground. *****/
/**
 * @título
 * FILTRO DE FRECUENCIA
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Mapa general
 *
 * @Descripción
 * Corrige la serie anual de clasificación según la frecuencia de las clases naturales y de uso. Aplica
 * umbrales de persistencia y predominancia, con exclusiones de clases y años y opciones de exportación
 * y gráficos.
 *
 * @parámetros_de_usuario {Object} param
 * Parámetros de configuración del procesamiento:
 *
 *   - theme {String}: Nombre del producto o etapa de procesamiento.
 *   - regionId {Number}: Identificador de la región de trabajo.
 *   - country {String}: Nombre del país utilizado para seleccionar los insumos.
 *   - previewYears {Array}: Año o años seleccionados para visualizar o analizar.
 *   - naturalFrequencyFilter {Object}: Umbrales y clases de vegetación natural para el filtro de frecuencia.
 *       - classIds {Array}: Clases a considerar para vegetación nativa.
 *       - minNativeVegetationPercent {Number}: % vegetación nativa minima para que sea considerado el filtro de
 *         frecuencia.
 *       - majorityPercent {Number}: % porcentaje mayoritario para que prevalezca una clase, Si se
 *         quiere un cambio mas grande 40%.
 *   - landUseFrequencyFilter {Object}: Umbrales y clases de uso del suelo para el filtro de frecuencia.
 *       - classIds {Array}: Clases a considerar para uso.
 *       - minLandUsePercent {Number}: % Clases de uso minima para que sea considerado el filtro de
 *         frecuencia.
 *       - majorityPercent {Number}: % porcentaje mayoritario para que prevalezca una clase.
 *   - inputVersion {Number}: Versión del producto de entrada.
 *   - outputVersion {Number}: Versión del producto de salida.
 *   - exportOptions {Object}: Opciones de exportación de resultados.
 *       - driveFolder {String}: Carpeta de Google Drive para las exportaciones.
 *       - toDrive {Boolean}: Habilita la exportación de la clasificación a Google Drive.
 *       - statistics {Boolean}: Habilita la exportación de estadísticas de área.
 *   - filterExclusions {Object}: Configuración de exclusiones del procesamiento.
 *       - classIds {Array}: Clases excluidas del procesamiento.
 *       - years {Array}: Años excluidos del procesamiento.
 *   - temporalFilter.excludeEdgeYears {Boolean}: true: Para no aplicar filtro en los primeros y ultimos años con
 *     clases continuas.
 *   - chartOptions {Object}: Configuración de gráficos de área por clase.
 *       - enabled {Boolean}: Habilita la visualización del gráfico.
 *       - classId {Number}: Código de la clase de interés.
 *       - scaleMeters {Number}: Escala espacial de cálculo, en metros.
 *       - verGraficoInput {Boolean}: Muestra el gráfico de la clasificación de entrada.
 *
 * @notas_adicionales
 * REGION_APPLY: colección de polígonos que delimita la aplicación del filtro o remapeo.
 *
 * Las listas de clases y años de exclusión son criterios de filtrado; no representan geometrías
 * dibujadas.
 *
 * @autor
 * Desconocido
 *
 * @actualización
 * Valeria Llactayo - 20240201 - Actualización C4 MB Perú.
 * Lucy Flores - 02/2026 - Gráfico de tendencia.
 *
 * @versión
 * Colección 4
 */

/**
 * PARÁMETROS DE USUARIO
 * ------------------------------------------------------------------------------------------------------------------
 */

var param = {
  theme                  : 'frequency-filter',  //  Nombre del producto o etapa de procesamiento.
  regionId               : 70212,               //  Región de clasificación
  country                : 'peru',              //  Nombre del país utilizado para seleccionar los insumos.
  //  Años que se mostrarán en el mapa.
  previewYears           : [2023, 2024],
  naturalFrequencyFilter : {                    //  Umbrales y clases de vegetación natural para el filtro de frecuencia.
    //  Clases a considerar para vegetación nativa
    classIds                   : [3, 12, 13, 25, 68],
    minNativeVegetationPercent : 55,  // % Vegetación nativa minima para que sea considerado el filtro de frecuencia
    majorityPercent            : 55   //  Porcentaje mínimo para considerar una clase dominante.
  },
  landUseFrequencyFilter : {                    //  Umbrales y clases de uso del suelo para el filtro de frecuencia.
    //  Clases a considerar para uso
    classIds          : [],
    minLandUsePercent : 60,  // % Clases de uso minima para que sea considerado el filtro de frecuencia
    majorityPercent   : 40   //  Porcentaje mínimo para considerar una clase dominante.
  },
  inputVersion           : 11,                  //  Versión de entrada
  outputVersion          : 13,                  //  Versión del producto de salida.
  exportOptions          : {                    //  Opciones para exportar
    driveFolder : 'DRIVE-EXPORT',  //  Carpeta a exportar archivo Drive
    toDrive     : false,           //  Exporta clasificaciones a Drive
    statistics  : false            //  Exporta las estadísticas de área.
  },
  filterExclusions       : {                    //  Indicar en la lista las clases y años a excluir en el filtro
    //  Lista de clases a excluir en todos los años
    classIds : [],
    //  Años que se utilizarán en el análisis.
    years    : []
  },
  temporalFilter         : {                    //  Opciones del filtro temporal.
    excludeEdgeYears: false  //  Excluye los años extremos del filtro temporal.
  },
  chartOptions           : {                    //  Grafico de estadísticas por clase y por escala
    enabled         : false,  //  Usa true para visualizar //  Falso para ocultar
    classId         : 3,      //  Clase a graficas
    scaleMeters     : 30,     //  Escala en metros  30, 60, 90, 120, 250
    verGraficoInput : false   //  Muestra el gráfico de la clasificación de entrada.
  }
};

//  CONFIGURACIÓN DE PARÁMETROS DE ENTRADA Y SALIDA

var version_input = param.inputVersion;
var version_output = param.outputVersion;
var prefixo_out = 'filter-peru-' + param.regionId ;

/**
 * DEPENDENCIAS, RECURSOS E INSUMOS
 * ------------------------------------------------------------------------------------------------------------------
 */

var dirs = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/CollectionDirectories.js');
var paths = dirs.listpaths(param.country);

var assetClasif = paths.classification;
var dirin = paths.clasificacionFiltros
var dirout  = paths.clasificacionFiltros
var regionesclass = paths.regionVector
var AssetMosaic= [ paths.mosaics_c4_nexgen, paths.mosaics_c4_raisg, paths.mosaics_c3_v2]

var region = ee.FeatureCollection(regionesclass).filterMetadata('id_regionC', 'equals', Number(param.regionId))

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

/**
 * CARGA Y PREPARACIÓN DE CLASIFICACIONES
 * ------------------------------------------------------------------------------------------------------------------
 */

//  No modifique el código a partir de estas líneas.
//  CARGA DE CLASIFICACIÓN ORIGINAL

var Classif_Input = ee.Image(dirin + '/' + prefixo_out + '-' + version_input)

print('Imagen de entrada:',Classif_Input)

//  Obtiene la lista de nombres de bandas.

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
    2021, 2022, 2023, 2024, 2025];
    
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
      bandNames.cat(Classif_Input.bandNames()).reduce(ee.Reducer.frequencyHistogram())
  );
  
  //  print(bandsOccurrence);
  
  //  Inserta una banda enmascarada.
  var bandsDictionary = bandsOccurrence.map(
      //  Función que selecciona la banda existente o crea una banda de clase 27 con la máscara de referencia.
      function (key, value) {
          return ee.Image(
              ee.Algorithms.If(
                  ee.Number(value).eq(2),
                  Classif_Input.select([key]).byte(),
                  ee.Image(27).rename([key]).byte().updateMask(Classif_Input.select(0))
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
  Classif_Input = imageAllBands

Classif_Input =Classif_Input.select(bandNames)

//  PARÁMETROS DE VISUALIZACIÓN

var palette = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/Col4-palette.js').paletteC4;

var vis = {
      bands: 'classification_'+param.previewYears,
      min:0,
      max:72,
      palette: palette,
      format: 'png'
    };

//  FUNCIÓN PRINCIPAL: FILTRO POR FRECUENCIA

//  Calcula la frecuencia de ocurrencia de cada clase dentro de la serie temporal
//  Y mantiene únicamente las clases con persistencia superior a los umbrales
//  Definidos en `param.naturalFrequencyFilter` y `param.landUseFrequencyFilter`.

/**
 * Función que reasigna clases usando umbrales de frecuencia temporal de vegetación natural y uso del suelo.
 *
 * Dependencias externas: param.
 *
 * @param {ee.Image} mapbiomas - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
var filtrofreq = function(mapbiomas){

  var exp = '100*((b(0)+b(1)+b(2)+b(3)+b(4)+b(5)+b(6)+b(7)+b(8)+b(9)+b(10)+b(11)+b(12)+b(13)+b(14)+b(15)' +
            '+b(16)+b(17)+b(18)+b(19)+b(20)+b(21)+b(22)+b(23)+b(24)+b(25)+b(26)+b(27)+b(28)+b(29)+b(30)+b(31)+b(32)+b(33)+b(34)+b(35)+b(36)+b(37)+b(38)+b(39)+b(40))/41)';
  
    //  Naturales
    //  Obtiene la frecuencia.
    var frequency = ee.Image(0)
    //  Función que calcula y añade la frecuencia temporal de la clase.
    param.naturalFrequencyFilter.classIds.forEach(function(clas){
      var frecClas = mapbiomas.eq(clas).expression(exp).rename('class'+clas);
      frequency = frequency.addBands(frecClas)
    })
    
    //  Máscara de clases seleccionadas (freq >%)
    var vegMask = frequency.reduce('sum');
    vegMask = ee.Image(0).where(vegMask.gt(param.naturalFrequencyFilter.minNativeVegetationPercent), 1)
    
    //  Reclasificación
    var vegMap = ee.Image(0)
    //  Función que asigna la clase donde se cumplen los umbrales de frecuencia configurados.
    param.naturalFrequencyFilter.classIds.forEach(function(clas){
          vegMap = vegMap.where(vegMask.eq(1).and(frequency.select('class'+clas).gt(param.naturalFrequencyFilter.majorityPercent)), clas)
    })
  
    vegMap = vegMap.updateMask(vegMap.neq(0))
    
    //  No Naturales
    //  Obtiene la frecuencia.
    var frequency2 = ee.Image(0)
    //  Función que calcula y añade la frecuencia temporal de la clase.
    param.landUseFrequencyFilter.classIds.forEach(function(clas){
      var frecClas = mapbiomas.eq(clas).expression(exp).rename('class'+clas);
      frequency2 = frequency2.addBands(frecClas)
    })
    
    //  Máscara de clases seleccionadas (freq >%)
    var vegMask2 = frequency2.reduce('sum');
    vegMask2 = ee.Image(0).where(vegMask2.gt(param.landUseFrequencyFilter.minLandUsePercent), 1)
    
    //  Reclasificación
    var vegMap2 = ee.Image(0)
    //  Función que asigna la clase donde se cumplen los umbrales de frecuencia configurados.
    param.landUseFrequencyFilter.classIds.forEach(function(clas){
          vegMap2 = vegMap2.where(vegMask2.eq(1).and(frequency2.select('class'+clas).gt(param.landUseFrequencyFilter.majorityPercent)), clas)
    })
  
    vegMap2 = vegMap2.updateMask(vegMap2.neq(0))

  var Clasif_Filtro_Frec = mapbiomas.where(vegMap, vegMap)
                                    .where(vegMap2, vegMap2)
  
  return Clasif_Filtro_Frec;
}

var Clasif_Filtro_Frec = filtrofreq(Classif_Input)
var Class_Original = Classif_Input;
  var temp
  print('Region Apply:',REGION_APPLY);
  print((REGION_APPLY.getInfo().features.length>0))
  if (REGION_APPLY.getInfo().features.length>0){
    temp = Clasif_Filtro_Frec.clip(REGION_APPLY).selfMask()
    Clasif_Filtro_Frec = Class_Original.where(temp.gt(0),temp)
    print('Mask------')
  }

var class_col2 = Classif_Input

//  SELECCIONA LA CLASE DEL PRIMER AÑO QUE SE REPETIRÁ EN EL AÑO SIGUIENTE
var FirstYear_Select = bandNames
        .iterate(
            //  Función que acumula la continuidad temporal conservando las coincidencias con la banda
            //  anterior.
            function (bandName, previousImage) {

                var currentImage = class_col2.select(ee.String(bandName));

                previousImage = ee.Image(previousImage);
                
                currentImage = currentImage.eq(previousImage.select(0))
                                           .multiply(currentImage)  //.selfMask();

                return ee.Image(previousImage).addBands(currentImage);

            }, ee.Image(class_col2.select([bandNames.get(0)]))
        );
        
FirstYear_Select = ee.Image(FirstYear_Select).select(bandNames);

var t0 = 1985;
var t1 = 2025;
/**
 * PREPARACIÓN DE DATOS Y FUNCIONES AUXILIARES
 * ------------------------------------------------------------------------------------------------------------------
 */

//  print(FirstYear_Select)

/**
 * Función que acumula la continuidad desde el inicio y propaga los ceros de la banda anterior.
 *
 * Dependencias externas: FirstYear_Select, t0.
 *
 * @param {number|ee.Number} year - Año o límite temporal utilizado por la función.
 * @param {ee.Image} previousImage2 - Imagen acumulada de la iteración anterior.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
function FirstYearContinuityClass (year, previousImage2) {

                var currentImage = FirstYear_Select.select(ee.Number(year).subtract(t0));
                    previousImage2 = ee.Image(previousImage2)
                var num = ee.Number(year).subtract(t0)
                    currentImage = currentImage.where(previousImage2.select(num).eq(0), 0)  //.selfMask()
                
                return ee.Image(previousImage2).addBands(currentImage);

            }

var firstYear = ee.Image(ee.List.sequence(t0, t1)
                      .iterate(FirstYearContinuityClass,FirstYear_Select.select(0)))
                      .select(bandNames)

//  SELECCIONA LA CLASE DEL ÚLTIMO AÑO QUE SE REPETIRÁ EN EL AÑO SIGUIENTE
var LastYear_Select = bandNames
        .iterate(
            //  Función que acumula la continuidad temporal conservando las coincidencias con la banda
            //  anterior.
            function (bandName, previousImage) {

                var currentImage = class_col2.select(ee.String(bandName));

                previousImage = ee.Image(previousImage);
                
                currentImage = currentImage.eq(previousImage.select(0))
                                           .multiply(currentImage)  //.selfMask();

                return ee.Image(previousImage).addBands(currentImage);

            }, ee.Image(class_col2.select([bandNames.get(40)]))
        );
        
LastYear_Select = ee.Image(LastYear_Select).select(bandNames);
//  Map.addLayer(LastYear_Select, {}, 'LastYear_Select', false)

var LastYear_Select_rev= LastYear_Select.select(bandNames.reverse())
/**
 * Función que acumula la continuidad en la serie invertida y propaga los ceros de la banda anterior.
 *
 * Dependencias externas: LastYear_Select_rev, t0.
 *
 * @param {number|ee.Number} year - Año o límite temporal utilizado por la función.
 * @param {ee.Image} previousImage2 - Imagen acumulada de la iteración anterior.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
function LastYearContinuityClass (year, previousImage2) {

                var currentImage = LastYear_Select_rev.select(ee.Number(year).subtract(t0));
                    previousImage2 = ee.Image(previousImage2)
                var num = ee.Number(year).subtract(t0)
                    currentImage = currentImage.where(previousImage2.select(num).eq(0), 0)  //.selfMask()
                
                return ee.Image(previousImage2).addBands(currentImage);

            }

var lastYear = ee.Image(ee.List.sequence(t0, t1)
                      .iterate(LastYearContinuityClass,LastYear_Select_rev.select(0)))
                      .select(bandNames)
//  print(lastYear)
//  Map.addLayer(lastYear, {}, 'lastYear_identifi', false)

//  Une las bandas de continuidad de clase del primer y del último año.
var continuityFisrtLastYear = firstYear.selfMask().unmask(lastYear.selfMask())
//  Map.addLayer(continuityFisrtLastYear, {}, 'continuityFisrtLastYear', false)
if (param.temporalFilter.excludeEdgeYears){
    Clasif_Filtro_Frec = Clasif_Filtro_Frec.blend(continuityFisrtLastYear)
   }

var Class_Original = Classif_Input;
var Class_Filtrada = Clasif_Filtro_Frec;

  /**
   * FILTROS, REMAPEOS Y CORRECCIONES
   * ------------------------------------------------------------------------------------------------------------------
   */

  //  EXCLUSIÓN DE CLASES

  if(param.filterExclusions.classIds.length>0){
     var clasifi = ee.List([])
        
        //  Función que recupera los píxeles de la clase excluida a partir de la clasificación original.
        param.filterExclusions.classIds.forEach(function(clase){
          var clasif_code =Class_Original.eq(clase).selfMask()
          clasifi = clasifi.add(Class_Original.updateMask(clasif_code).selfMask())
        })
        
        clasifi = ee.ImageCollection(clasifi)
        clasifi = clasifi.max()
        Map.addLayer(clasifi,{},'clasific exclu_classe',false)
        Class_Filtrada = Class_Filtrada.blend(clasifi)
        print('Clases excluidas en el Filtro temporal', param.filterExclusions.classIds);
  }

  //  Años excluidos
  if(param.filterExclusions.years.length>0){
    var yearExlud = Class_Original.select(bandNamesExclude);         // Adición de bandas
    Class_Filtrada =  Class_Filtrada.addBands(yearExlud,null,true);  //  Remplaza las clases a no modificar
    print('Años excluidos en el Filtro temporal', param.filterExclusions.years);
  }
  
Clasif_Filtro_Frec =Class_Filtrada.select(bandNames)
                    .updateMask(regionRaster);

Clasif_Filtro_Frec = Clasif_Filtro_Frec.set('version', version_output)
                                      .set('code_region', param.regionId)
                                      .set('step', param.theme)
                                      .set('pais', param.country)
                                      .set('cover', 'land-cover-classification')

print('Imagen filtrada para exportar:',Clasif_Filtro_Frec)

//  VISUALIZACIÓN

var yearsPreview = param.previewYears
//  Función que visualiza el mosaico y las clasificaciones original y filtrada del año.
yearsPreview.forEach(function(yr) {
  
  var selector = 'classification_' + yr;
  
  var mosaic = ee.ImageCollection(AssetMosaic[0]).merge(ee.ImageCollection(AssetMosaic[1])).merge(ee.ImageCollection(AssetMosaic[2]))
            .filterMetadata('region_code', 'equals', Number(mosaicRegion))
            .select(['swir1_median', 'nir_median', 'red_median'])
            .filterMetadata('year', 'equals', yr);
            
  Map.addLayer(mosaic.mosaic().updateMask(regionRaster), {
          bands: ['swir1_median', 'nir_median', 'red_median'],
          gain: [0.08, 0.06, 0.2]
  }, 'mosaic-'+yr, false);    
  
  Map.addLayer(
    Classif_Input,
    {
      bands: [selector],
      min: 0,
      max: 72,
      palette: palette
    },
    'Clas Original ' + yr,
    false
  );

  Map.addLayer(
    Clasif_Filtro_Frec,
    {
      bands: [selector],
      min: 0,
      max: 72,
      palette: palette
    },
    'Clas Filtrada ' + yr,
    false
  );

});

/**
 * VISUALIZACIÓN, CONTROL DE CALIDAD Y ESTADÍSTICAS
 * ------------------------------------------------------------------------------------------------------------------
 */

Map.addLayer(region,{},'region',false)

/**
 * EXPORTACIÓN Y PRODUCTOS
 * ------------------------------------------------------------------------------------------------------------------
 */

Export.image.toAsset({
    'image': Clasif_Filtro_Frec,
    'description': prefixo_out + '-' + version_output,
    'assetId': dirout+'/'+prefixo_out + '-' + version_output,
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
      image: Clasif_Filtro_Frec.toInt8(),
      description: prefixo_out + '-DRIVE-'+version_output,
      folder: param.exportOptions.driveFolder,
      scale: 30,
      maxPixels: 1e13,
      region: region.geometry().bounds()
    });
  }

//  CÁLCULO DE ÁREAS POR CLASE

//  Calcula las áreas anuales por clase en km² para verificar
//  La magnitud del efecto del filtro sobre cada categoría temática.

/**
 * Función que calcula áreas por clase y año y crea una tarea de exportación CSV a Drive.
 *
 * Dependencias externas: prefixo_out, version_output.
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
  
  var classIds = ee.List.sequence(0, 34);

  //  Función que calcula estadísticas para las bandas evaluadas y crea la exportación CSV.
  bandNames.evaluate( function(bands, error) {
    
    if(error) print(error.message);
    
    var yearsAreas = [];

    //  Función que construye una fila anual con las áreas de cada clase.
    bands.forEach(function(band) {
    
      var year = ee.String(band).split('_').get(1),
          yearImage = image.select([band]);

      //  Calcular áreas para cada clase cobertura
      //  Función que suma el área en hectáreas de esta clase para la banda anual.
      var covers = classIds.map(function(classId) {
  
        classId = ee.Number(classId).int8();
      
        var yearCoverImage = yearImage.eq(classId),
            coverArea = yearCoverImage.multiply(pixelArea).divide(1e4);
        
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
      description: 'ESTADISTICAS-DE-COBERTURA-'+prefixo_out+version_output,
      fileFormat: 'CSV',
      folder: 'P12-FiltroFrecuencia-CLASSIFICATION'
    });
      
  });
  
}

//  Generar estadísticas de cobertura
if(param.exportOptions.statistics){
  getAreas(Clasif_Filtro_Frec, region)
}

//  ESTADÍSTICAS Y GRÁFICO  ---

/**
 * Función que calcula el área anual de una clase y muestra su gráfico temporal en la consola.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {ee.FeatureCollection} region - Entidades que delimitan la región de cálculo o
 * exportación.
 * @param {number|ee.Number} clase - Código de la clase que se evalúa o modifica.
 * @param {number} scale - Escala espacial del cálculo, en metros.
 * @param {string} title - Texto mostrado en el gráfico o la leyenda.
 * @param {string} tipoGrafico - Tipo de gráfico: points para dispersión; otros valores producen
 * líneas.
 * @returns {void} No devuelve un valor; aplica las acciones descritas.
 */
function plotTemporalGraph(image, region, clase, scale, title, tipoGrafico) {
  
  /*
    @author Lucy Flores
    Genera un gráfico de serie temporal de área (ha) por clase de una clase específica desde 1985–2025
    y genera un gráfico temporal. Permite elegir entre gráfico de línea
    o solo puntos (scatter).

    @param {ee.Image} image        Imagen multibanda con classification_YYYY
    @param {ee.FeatureCollection}  region  Región de análisis
    @param {number} clase          ID de clase a evaluar
    @param {number} scale          Escala en metros (ej. 30)
    @param {string} title          Título del gráfico
    @param {string} tipoGrafico    'line' o 'points'
   */
  
  var pixelAreaHa = ee.Image.pixelArea().divide(10000);

  var maskStack = image.eq(clase);
  var areaStack = maskStack.multiply(pixelAreaHa);

  var reducer = areaStack.reduceRegion({
    reducer: ee.Reducer.sum(),
    geometry: region.geometry(),
    scale: scale,
    maxPixels: 1e13
  });

  var years = ee.List.sequence(1985, 2025);

  //  Función que obtiene el área del año y usa cero si la banda no aparece en el resultado.
  var values = years.map(function (y) {
    var band = ee.String('classification_')
      .cat(ee.Number(y).int().format());

    return ee.Number(
      ee.Algorithms.If(
        reducer.contains(band),
        reducer.get(band),
        0
      )
    );
  });

  //  Tpo de gráfico dinámico
  var chartType = (tipoGrafico === 'points') ? 'ScatterChart' : 'LineChart';

  var chart = ui.Chart.array.values(values, 0, years)
    .setChartType(chartType)
    .setOptions({
      title: title,
      legend: { position: 'none' },

      hAxis: {
        title: 'Año',
        viewWindowMode: 'explicit',
        viewWindow: { min: 1985, max: 2025 },
        ticks: [1985,1990,1995,2000,2005,2010,2015,2020,2025],
        textStyle: { fontSize: 9 }
      },

      vAxis: {
        title: 'Área (ha)'
      },

      pointSize: 4,
      lineWidth: (tipoGrafico === 'points') ? 0 : 2  //  Clave
    });

  print(title, chart);
}

if(param.chartOptions.enabled) {

  plotTemporalGraph(
    Clasif_Filtro_Frec,          //  Resultado final
    region,                      //  Región
    param.chartOptions.classId,  //  Clase
    param.chartOptions.scaleMeters,
    '📈 Serie temporal FILTRADO – Clase ' + param.chartOptions.classId +
    ' | Región ' + param.regionId,
    'line'
  );

}

if(param.chartOptions.enabled && param.chartOptions.verGraficoInput ) {
  
    plotTemporalGraph(
    Classif_Input,               //  Resultado final
    region,                      //  Región
    param.chartOptions.classId,  //  Clase
    param.chartOptions.scaleMeters,
    '📈 Serie temporal INPUT – Clase ' + param.chartOptions.classId +
    ' | Región ' + param.regionId,
    'line'
  );
}
