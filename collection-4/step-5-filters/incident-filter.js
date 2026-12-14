/**
 * @título
 * FILTRO DE INCIDENCIA
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Mapa general
 *
 * @Descripción
 * Detecta cambios frecuentes de clase en la serie temporal y corrige píxeles inestables mediante la
 * moda temporal y criterios de conectividad.
 *
 * @parámetros_de_usuario {Object} param
 * Parámetros de configuración del procesamiento:
 *
 *   - theme {String}: Nombre del producto o etapa de procesamiento.
 *   - regionId {Number}: Identificador de la región de trabajo.
 *   - country {String}: Nombre del país utilizado para seleccionar los insumos.
 *   - previewYears {Number}: Año o años seleccionados para visualizar o analizar.
 *   - incidenceThreshold {Number}: Para detectar cambio temporales mayores > a.
 *   - edgePixelFilter {Object}: Umbrales de conectividad e incidencia para identificar píxeles de borde.
 *       - maxConnectedPixels {Number}: Máximo número de píxeles agrupados para ser considerado en el filtro
 *         <= a.
 *       - minIncidence {Number}: Número mínimo de incidencias o cambios en toda la serie temporal >=
 *         a.
 *   - inputVersion {Number}: Versión del producto de entrada.
 *   - outputVersion {Number}: Versión del producto de salida.
 *   - exportOptions {Object}: Opciones de exportación de resultados.
 *       - DriveFolder {String}: Carpeta de Google Drive para las exportaciones.
 *       - toDrive {Boolean}: Habilita la exportación de la clasificación a Google Drive.
 *       - statistics {Boolean}: Habilita la exportación de estadísticas de área.
 *   - chartOptions {Object}: Configuración de gráficos de área por clase.
 *       - enabled {Boolean}: Habilita la visualización del gráfico.
 *       - classId {Number}: Código de la clase de interés.
 *       - scaleMeters {Number}: Escala espacial de cálculo, en metros.
 *       - verGraficoInput {Boolean}: Muestra el gráfico de la clasificación de entrada.
 *
 * @notas_adicionales
 * No se requieren geometrías dibujadas adicionales en la configuración documentada.
 *
 * @autor
 * Desconocido
 *
 * @actualización
 * Valeria Llactayo - 20240201 - Actualización C3 MB Perú.
 * Valeria Llactayo - 20240201 - Actualización C4 MB Perú.
 *
 * @versión
 * Colección 4
 */

/**
 * PARÁMETROS DE USUARIO
 * ------------------------------------------------------------------------------------------------------------------
 */

var param = {
  theme              : 'incident-filter',  //  Nombre del producto o etapa de procesamiento.
  regionId           : 70510,              //  Región de clasificación
  country            : 'peru',             //  Nombre del país utilizado para seleccionar los insumos.
  previewYears       : 2020,               //  Solo visualización
  incidenceThreshold : 6,                  //  Para detectar cambio temporales mayores > a.
  edgePixelFilter    : {                   //  Umbrales de conectividad e incidencia para identificar píxeles de borde.
    maxConnectedPixels : 22,  //  Máximo número de píxeles agrupados para ser considerado en el filtro <= a
    minIncidence       : 8    //  Incidencia mínima utilizada por el filtro de bordes.
  },
  inputVersion       : 15,                 //  Clasificación de entrada
  outputVersion      : 16,                 //  Versión del producto de salida.
  exportOptions      : {                   //  Opciones para exportar
    driveFolder : 'DRIVE-EXPORT',  //  Carpeta a exportar archivo Drive
    toDrive     : false,           //  Exporta clasificaciones a Drive
    statistics  : false            //  Exporta las estadísticas de área.
  },
  chartOptions       : {                   //  Grafico de estadísticas por clase y por escala
    enabled         : false,  //  Usa true para visualizar //  Falso para ocultar
    classId         : 21,     //  Clase a graficas
    scaleMeters     : 30,     //  Escala en metros  30, 60, 90, 120, 250
    verGraficoInput : false   //  Usa true para visualizar gráfico de la imagen de entrada //  Falso para ocultar
  }
};

/**
 * FILTROS, REMAPEOS Y CORRECCIONES
 * ------------------------------------------------------------------------------------------------------------------
 */

//  REMAPEO DE CLASES

var classeIds =    [3,6,4,11,12,21,22,33,34]
var newClasseIds = [3,6,4,11,12,21,22,33,34]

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

/**
 * DEPENDENCIAS, RECURSOS E INSUMOS
 * ------------------------------------------------------------------------------------------------------------------
 */

//  DIRECTORIOS DE RECURSOS Y CONFIGURACIÓN DE MOSAICOS

var dirs = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/CollectionDirectories.js');
var paths = dirs.listpaths(param.country);

var dirin = paths.clasificacionFiltros
var dirout  = paths.clasificacionFiltros
var regionesclass = paths.regionVectorBuffer
var AssetMosaic= [ paths.mosaics_c4_nexgen, paths.mosaics_c4_raisg, paths.mosaics_c3_v2]
var version_input = param.inputVersion
var version_output = param.outputVersion

var palette = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/Col4-palette.js').paletteC4;

//  Nombre del prefijo
var prefixo_out = 'filter-peru-'+ param.regionId + '-' + version_output;

//  Selección de la región
var regions = ee.FeatureCollection(regionesclass)
    .filterMetadata('id_regionC', "equals", param.regionId);

//  Selección del mosaico
var mosaicRegion = param.regionId.toString().slice(0, 3);
var mosaic = ee.ImageCollection(AssetMosaic[0]).merge(ee.ImageCollection(AssetMosaic[1])).merge(ee.ImageCollection(AssetMosaic[2]))
            .filterMetadata('region_code', 'equals', Number(mosaicRegion))
            .select(['swir1_median', 'nir_median', 'red_median']);

/**
 * CARGA Y PREPARACIÓN DE CLASIFICACIONES
 * ------------------------------------------------------------------------------------------------------------------
 */

//  CARGA DE LA CLASIFICACIÓN ORIGINAL

var classification_input = ee.ImageCollection(dirin)
                            .filterMetadata('code_region', 'equals', param.regionId)
                            .filterMetadata('version', 'equals', param.inputVersion)
                            .min(); 
print(classification_input);

//  VISUALIZACIÓN

var vis = {
      bands: 'classification_'+param.previewYears,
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
    
/**
 * VISUALIZACIÓN, CONTROL DE CALIDAD Y ESTADÍSTICAS
 * ------------------------------------------------------------------------------------------------------------------
 */

Map.addLayer(mosaic.filterMetadata('year', 'equals', param.previewYears)
                   .mosaic(), {
          bands: ['swir1_median', 'nir_median', 'red_median'],
          gain: [0.08, 0.06, 0.2]
  }, 'mosaic-'+param.previewYears, false);
  
Map.addLayer(classification_input, vis, 'class_FF_Original'+param.previewYears);

//  Map.addLayer(class4Gap, {}, 'class GAP', false)
var palette_incidence = ["#C8C8C8","#FED266","#FBA713","#cb701b", "#cb701b", "#a95512", "#a95512", "#662000",  "#662000", "#cb181d"]

  // ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
  //  Calcula la incidencia en la clasificación.
  // ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
  var colList = ee.List([])
  for (var i_year=0;i_year<years.length; i_year++){
    var yearS = years[i_year];
    var colList = colList.add(classification_input.select(['classification_'+yearS],['classification']))
  }
  var imc_carta = ee.ImageCollection(colList)
  
  var img1 =  ee.Image(imc_carta.first());
  
  var image_moda = classification_input.reduce(ee.Reducer.mode());
  
  //  Incidence
  var imagefirst = img1.addBands(ee.Image(0)).rename(["classification", "incidence"]);
  
  /**
   * Función que incrementa incidence cuando cambia la clasificación entre la imagen anterior y la actual.
   *
   * @param {ee.Image} imgActual - Imagen actual con la banda classification.
   * @param {ee.Image} imgPrevious - Imagen acumulada de la iteración anterior.
   * @returns {ee.Image} Imagen resultante de las operaciones descritas.
   */
  var incidence = function(imgActual, imgPrevious){
    
    imgActual = ee.Image(imgActual);
    imgPrevious = ee.Image(imgPrevious);
    
    var imgincidence = imgPrevious.select(["incidence"]);
    
    var classification0 = imgPrevious.select(["classification"]);
    var classification1 = imgActual.select(["classification"]);

    var change  = ee.Image(0);
    change = change.where(classification0.neq(classification1), 1);
    imgincidence = imgincidence.where(change.eq(1), imgincidence.add(1));
    
    return imgActual.addBands(imgincidence);
    
  };
  
  //  Función que agrupa las clases, excluye la clase 27 y renombra la banda como classification.
  var imc_carta4 = imc_carta.map(function(image) {
       image = image.remap(classeIds, newClasseIds, 21)
       image = image.mask(image.neq(27));
      return image.rename('classification');
  });
  print(imc_carta4)
  //  Map.addLayer(imc_carta4, vis, 'imc_carta4');
  
  var image_incidence = ee.Image(imc_carta4.iterate(incidence, imagefirst)).select(["incidence"]);

  image_incidence = image_incidence.mask(image_incidence.gt(param.incidenceThreshold))
  
  image_incidence = image_incidence.addBands(image_incidence.where(image_incidence.gt(param.incidenceThreshold),1).rename('valor1'))
  image_incidence = image_incidence.addBands(image_incidence.select('valor1').connectedPixelCount(100,false).rename('connect'))
  image_incidence = image_incidence.addBands(image_moda)

// ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
    
Map.addLayer(image_incidence.reproject('EPSG:4326', null, 30), {bands: 'incidence', palette:palette_incidence, min:8, max:20}, "Incidence_calc", false);
Map.addLayer(image_incidence.reproject('EPSG:4326', null, 30), {bands: 'connect', palette:palette_incidence, min:8, max:20}, "connect", false);

//  CORRECCIÓN DE CLASIFICACIÓN POR INCIDENCIA

var classification_corregida = classification_input

print(image_incidence)

var maskIncid_borda = image_incidence.select('connect').lte(param.edgePixelFilter.maxConnectedPixels)
                      .and(image_incidence.select('incidence').gte(param.edgePixelFilter.minIncidence))

maskIncid_borda = maskIncid_borda.mask(maskIncid_borda.eq(1))              
Map.addLayer(maskIncid_borda.reproject('EPSG:4326', null, 30), {palette:"#f49e27", min:1, max:1}, 'maskIncid_borde',false) 

var corrige_borda = image_incidence.select('mode').mask(maskIncid_borda)
//  Map.addLayer(corrige_borda.reproject('EPSG:4326', null, 30),{},'corrige_borda')

classification_corregida = classification_corregida.blend(corrige_borda)

Map.addLayer(classification_corregida.reproject('EPSG:4326', null, 30), vis, 'class_FF_corregida'+param.previewYears);

//  EXPORTACIÓN

classification_corregida =classification_corregida
          .set('version', version_output)
          .set('code_region', param.regionId)
          .set('step', param.theme)
          .set('pais', param.country)
          .set('cover', 'land-cover-classification')

print(classification_corregida, 'classification corregida')

/**
 * EXPORTACIÓN Y PRODUCTOS
 * ------------------------------------------------------------------------------------------------------------------
 */

Export.image.toAsset({
    'image': classification_corregida,
    'description': prefixo_out,
    'assetId': dirout+'/'+prefixo_out,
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
      image: classification_corregida.toInt8(),
      description: prefixo_out + '-DRIVE-'+param.outputVersion,
      folder: param.exportOptions.driveFolder,
      scale: 30,
      maxPixels: 1e13,
      region: regions.geometry().bounds()
    });
  }

/**
 * PREPARACIÓN DE DATOS Y FUNCIONES AUXILIARES
 * ------------------------------------------------------------------------------------------------------------------
 */

//  CÁLCULO Y EXPORTACIÓN DE ÁREAS POR CLASE

/**
 * Función que calcula áreas por clase y año y crea una tarea de exportación CSV a Drive.
 *
 * Dependencias externas: param, prefixo_out.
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
      description: 'ESTADISTICAS-DE-COBERTURA-'+prefixo_out+param.outputVersion,
      fileFormat: 'CSV',
      folder: 'P13-FiltroIndicident-CLASSIFICATION'
    });
      
  });
  
}

//  Generar estadísticas de cobertura
if(param.exportOptions.statistics){
  getAreas(classification_corregida, regions)
}

//  GRAFICADO DE TENDENCIAS TEMPORALES

//  Genera gráficos de área anual (ha) para una clase específica,
//  Comparando la serie original y la filtrada.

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
      lineWidth: (tipoGrafico === 'points') ? 0 : 2  
    });

  print(title, chart);
}

//  Llamada a la función

if(param.chartOptions.enabled) {

  plotTemporalGraph(
    classification_corregida,    //  Resultado final
    regions,                     //  Región
    param.chartOptions.classId,  //  Clase
    param.chartOptions.scaleMeters,
    '📈 Serie temporal | Evolución del área:FILTRADO – Clase ' + param.chartOptions.classId +
    ' | Región ' + param.regionId,
    'line'
  );

}

if(param.chartOptions.enabled && param.chartOptions.verGraficoInput ) {
  
    plotTemporalGraph(
    classification_input,        //  Resultado final
    regions,                     //  Región
    param.chartOptions.classId,  //  Clase
    param.chartOptions.scaleMeters,
    '📈 Serie temporal | Evolución del área: INPUT – Clase ' + param.chartOptions.classId +
    ' | Región ' + param.regionId,
    'line'
  );
}

