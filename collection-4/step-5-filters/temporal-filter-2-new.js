/**
 * @título
 * FILTRO TEMPORAL DE CLASIFICACIÓN (OPTIMIZADO)
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Mapa general
 *
 * @Descripción
 * Corrige inconsistencias de la serie anual mediante ventanas temporales y prioridades de clases.
 * Utiliza las opciones de filtrado y exclusión definidas en la configuración y permite comparar y
 * exportar el resultado.
 *
 * @parámetros_de_usuario {Object} param
 * Parámetros de configuración del procesamiento:
 *
 *   - regionId {Number}: Identificador de la región de trabajo.
 *   - country {String}: Nombre del país utilizado para seleccionar los insumos.
 *   - previewYears {Array}: Año o años seleccionados para visualizar o analizar.
 *   - inputVersion {Number}: Versión del producto de entrada.
 *   - outputVersion {Number}: Versión del producto de salida.
 *   - temporalFilter {Object}: Interruptores y modalidades de las ventanas temporales.
 *       - enabled {Boolean}: Habilita la corrección de los extremos de la serie temporal.
 *       - enabled {Boolean}: Habilita el filtro con ventana de tres años.
 *       - enabled {Boolean}: Habilita el filtro con ventana de cuatro años.
 *       - enabled {Boolean}: Habilita el filtro con ventana de cinco años.
 *       - mode {String}: 'clean' | 'fill' | 'hybrid'  fill (rellenar) clean (agresivo) hybrid
 *         (por defecto).
 *   - filterExclusions {Object}: Configuración de exclusiones del procesamiento.
 *       - classIds {Array}: Clases excluidas del procesamiento.
 *       - years {Array}: Años excluidos del procesamiento.
 *   - chartOptions {Object}: Configuración de gráficos de área por clase.
 *       - enabled {Boolean}: Habilita la visualización del gráfico.
 *       - classId {Number}: Código de la clase de interés.
 *       - scaleMeters {Number}: Escala espacial de cálculo, en metros.
 *       - verComparativo {Boolean}: Habilita la comparación gráfica de entrada y resultado.
 *       - verGraficoInput {Boolean}: Muestra el gráfico de la clasificación de entrada.
 *       - verGraficoFiltrado {Boolean}: Muestra el gráfico de la clasificación filtrada.
 *
 * @notas_adicionales
 * Las listas de clases y años de exclusión son criterios de filtrado; no representan geometrías
 * dibujadas.
 *
 * @autor
 * Desconocido
 *
 * @actualización
 * Valeria Llactayo - 20240201 - Actualización C3 MB Perú.
 * Lucy Flores - 20250210 - Gráficos de tendencia; adaptación del script de Marcos Rosa y corrección de
 * bordes con filtro de 2 años.
 *
 * @versión
 * Colección 4
 */

/**
 * PARÁMETROS DE USUARIO
 * ------------------------------------------------------------------------------------------------------------------
 */

var param = {
  regionId         : 70310,   //  Código de la región de trabajo.
  country          : 'peru',  //  Nombre del país utilizado para seleccionar los insumos.
  //  Años que se mostrarán en el mapa.
  previewYears     : [
    1985, 1996, 2000, 2001,2007, 2010, 2012, 2025
    ],
  inputVersion     : 19,      //  Versión del producto de entrada.
  outputVersion    : 20,      //  Versión del producto de salida.
  temporalFilter   : {        //  Opciones del filtro temporal.
    edgeFix : {  //  Corrección de los extremos de la serie temporal.
      enabled: true  //  Activa esta opción; usa false para desactivarla.
    },
    window3 : {  //  Filtro con una ventana de tres años.
      enabled: true  //  Activa el filtro con una ventana de tres años.
    },
    window4 : {  //  Filtro con una ventana de cuatro años.
      enabled: true  //  Activa el filtro con una ventana de cuatro años.
    },
    window5 : {  //  Filtro con una ventana de cinco años.
      enabled : true,    //  Activa el filtro con una ventana de cinco años.
      mode    : 'clean'  // 'clean' | 'fill' | 'hybrid'  fill (rellenar) clean (agresivo) hybrid
    }
  },
  filterExclusions : {        //  Configuración de exclusiones del procesamiento.
    //  Códigos de las clases seleccionadas.
    classIds : [33],
    //  Años que se utilizarán en el análisis.
    years    : []
  },
  chartOptions     : {        //  Configuración de gráficos de área por clase.
    enabled            : true,   //  Activa esta opción; usa false para desactivarla.
    classId            : 13,     //  Código de la clase de interés.
    scaleMeters        : 30,     //  Resolución de cálculo en metros.
    verComparativo     : true,   //  Muestra el gráfico comparativo de entrada y salida.
    verGraficoInput    : false,  //  Muestra el gráfico de la clasificación de entrada.
    verGraficoFiltrado : false   //  Muestra el gráfico de la clasificación filtrada.
  }
};

//  Prioridad real
var validClasses = [13, 4];

var priorityEdge  = [13,4,21];
var priorityW3    = [13,4,21,68]; 
var priorityW4    = [13,4,68];  //  Clases naturales
/**
 * DEPENDENCIAS, RECURSOS E INSUMOS
 * ------------------------------------------------------------------------------------------------------------------
 */

var priorityW5    = [13,4,68];  //  Clases naturales

var dirs = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/CollectionDirectories.js');
var paths = dirs.listpaths(param.country);

var assetFiltros   = paths.clasificacionFiltros;
var dirout         = paths.clasificacionFiltros;
var regionesclass  = paths.regionVectorBuffer;
var AssetMosaic    = [paths.mosaics_c4_nexgen, paths.mosaics_c4_raisg, paths.mosaics_c3_v2];

var version_input  = param.inputVersion;
var version_output = param.outputVersion;
var prefixo_out    = 'filter-peru-' + param.regionId + '-';

var palette = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/Col4-palette.js').paletteC4;

var regioes = ee.FeatureCollection(regionesclass)
  .filterMetadata('id_regionC', 'equals', param.regionId);

var regionRaster = regioes
  //  Función que asigna version = 1 para rasterizar la cobertura.
  .map(function(ft){
     return ft.set('version', 1); 
  })
  .reduceToImage(['version'], ee.Reducer.first());

var mosaicRegion = param.regionId.toString().slice(0, 3);
var mosaic = ee.ImageCollection(AssetMosaic[0])
  .merge(ee.ImageCollection(AssetMosaic[1]))
  .merge(ee.ImageCollection(AssetMosaic[2]))
  .filterMetadata('region_code', 'equals', Number(mosaicRegion))
  .select(['swir1_median', 'nir_median', 'red_median']);

var image_FE = ee.Image(assetFiltros + '/' + prefixo_out + version_input);
print('imagen de entrada:', image_FE);

/**
 * PREPARACIÓN DE DATOS Y FUNCIONES AUXILIARES
 * ------------------------------------------------------------------------------------------------------------------
 */

//  BANDAS
/**
 * Función que construye el nombre classification_AAAA como cadena de Earth Engine.
 *
 * @param {number|ee.Number} y - Año o límite temporal utilizado por la función.
 * @returns {ee.String} Nombre classification_AAAA.
 */
function b(y){
  return ee.String('classification_').cat(ee.Number(y).int().format('%d'));
}

var years = ee.List.sequence(1985, 2025);
//  Función que devuelve el nombre de banda de Earth Engine para el año.
var bandNames = years.map(function(y){
   return b(y); 
});

var bandNamesExclude = ee.List(
  //  Función que construye el nombre de la banda classification_AAAA.
  param.filterExclusions.years.map(function(year){
    return 'classification_' + String(year);
  })
);

/**
 * Función que reconstruye la serie de bandas esperadas y crea las bandas ausentes según la máscara definida.
 *
 * Dependencias externas: bandNames.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
function completeBandStack(image) {
  var occ = ee.Dictionary(
    bandNames.cat(image.bandNames()).reduce(ee.Reducer.frequencyHistogram())
  );

  //  Función que recupera la banda o crea una banda vacía con la máscara de referencia.
  var bandDict = occ.map(function(key, value){
    key = ee.String(key);
    return ee.Image(
      ee.Algorithms.If(
        ee.Number(value).eq(2),
        image.select([key]).byte(),
        ee.Image().rename([key]).byte().updateMask(image.select(0))
      )
    );
  });

  return ee.Image(
    //  Función que añade al acumulador la banda preparada en el diccionario.
    bandNames.iterate(function(band, acc){
      band = ee.String(band);
      return ee.Image(acc).addBands(ee.Image(bandDict.get(band)));
    }, ee.Image().select())
  ).select(bandNames);
}

/**
 * Función que completa los vacíos con la clase 27 dentro de la región; esta variante no utiliza fillClass.
 *
 * Dependencias externas: bandNames, regionRaster.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {*} fillClass - Parámetro de la firma que esta implementación no utiliza.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
function fillMissingWithClass(image, fillClass) {
  return ee.Image(
    //  Función que completa vacíos con la clase 27 dentro de la región y acumula la banda.
    bandNames.iterate(function(band, acc){
      band = ee.String(band);
      var current = image.select([band]);
      var filled = ee.Image(27)
        .updateMask(regionRaster)
        .where(current.gte(0), current)
        .rename([band]);
      return ee.Image(acc).addBands(filled);
    }, ee.Image().select())
  ).select(bandNames);
}

/**
 * Función que enmascara los valores cero o negativos de cada banda y conserva la serie esperada.
 *
 * Dependencias externas: bandNames.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
function cleanZeroMask(image) {
  return ee.Image(
    //  Función que enmascara valores no positivos y añade la banda al acumulador.
    bandNames.iterate(function(band, acc){
      band = ee.String(band);
      var current = image.select([band]);
      var masked = current.updateMask(current.unmask(0).gt(0)).rename([band]);
      return ee.Image(acc).addBands(masked);
    }, ee.Image().select())
  ).select(bandNames);
}

image_FE = completeBandStack(image_FE);
image_FE = fillMissingWithClass(image_FE, param.noDataClassId);

//  CLASES VÁLIDAS
/**
 * Función que conserva únicamente clases válidas que no figuren en las exclusiones configuradas.
 *
 * Dependencias externas: param, validClasses.
 *
 * @param {Array<number>|ee.List} classList - Códigos de clase que se procesarán, en el orden
 * indicado.
 * @returns {Array} Lista JavaScript de años o clases seleccionados.
 */
function sanitizeClasses(classList) {
  //  Función que comprueba que la clase sea válida y no esté excluida.
  return classList.filter(function(cls){
    var isValid = validClasses.indexOf(cls) !== -1;
    var isExcluded = param.filterExclusions.classIds.indexOf(cls) !== -1;
    return isValid && !isExcluded;
  });
}

priorityEdge = sanitizeClasses(priorityEdge);
priorityW3   = sanitizeClasses(priorityW3);
priorityW4   = sanitizeClasses(priorityW4);
priorityW5   = sanitizeClasses(priorityW5);

/**
 * Función que aplica fn sucesivamente a las clases, respetando su orden de prioridad.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {Array<number>} classList - Códigos de clase que se procesarán, en el orden indicado.
 * @param {Function} fn - Filtro que recibe una imagen y un código de clase y devuelve la imagen
 * corregida.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
function applyClassPriority(image, classList, fn) {
  //  Función que aplica el filtro a la clase actual y actualiza la imagen.
  classList.forEach(function(cls){
    image = fn(image, cls);
  });
  return image;
}

//  FILTROS
/**
 * Función que corrige las bandas inicial y final cuando sus dos vecinos temporales coinciden en la clase.
 *
 * Dependencias externas: bandNames.
 *
 * @param {ee.Image} img - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {number|ee.Number} cls - Código de la clase que se evalúa o modifica.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
function edgeFix(img, cls) {
  var y1985 = img.select('classification_1985');
  var y1986 = img.select('classification_1986');
  var y1987 = img.select('classification_1987');

  var mask85 = y1985.neq(cls)
    .and(y1986.eq(cls))
    .and(y1987.eq(cls));

  y1985 = y1985.where(mask85, cls).rename('classification_1985');

  var y2025 = img.select('classification_2025');
  var y2024 = img.select('classification_2024');
  var y2023 = img.select('classification_2023');

  var mask25 = y2025.neq(cls)
    .and(y2024.eq(cls))
    .and(y2023.eq(cls));

  y2025 = y2025.where(mask25, cls).rename('classification_2025');

  return img
    .addBands(y1985, null, true)
    .addBands(y2025, null, true)
    .select(bandNames);
}

// 3 años por clase priorizada
/**
 * Función que corrige interrupciones de un año entre dos observaciones de la misma clase.
 *
 * Dependencias externas: b, bandNames.
 *
 * @param {ee.Image} img - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {number|ee.Number} cls - Código de la clase que se evalúa o modifica.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
function window3ByClass(img, cls) {
  return ee.Image(
    //  Función que corrige una interrupción de un año y reemplaza la banda en la serie acumulada.
    ee.List.sequence(1986, 2024).iterate(function(ano, acc){
      ano = ee.Number(ano).int();
      acc = ee.Image(acc);

      var yPrev = acc.select(b(ano.subtract(1)));
      var y0    = acc.select(b(ano));
      var yNext = acc.select(b(ano.add(1)));

      var mask = yPrev.eq(cls)
        .and(y0.neq(cls))
        .and(yNext.eq(cls));

      var corrected = y0.where(mask, cls).rename(b(ano));
      return acc.addBands(corrected, null, true);
    }, img)
  ).select(bandNames);
}

// 4 años por clase priorizada
/**
 * Función que corrige interrupciones de dos años entre observaciones de la misma clase.
 *
 * Dependencias externas: b, bandNames.
 *
 * @param {ee.Image} img - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {number|ee.Number} cls - Código de la clase que se evalúa o modifica.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
function window4ByClass(img, cls) {
  return ee.Image(
    //  Función que corrige una interrupción de dos años y reemplaza ambas bandas en la serie.
    ee.List.sequence(1986, 2023).iterate(function(ano, acc){
      ano = ee.Number(ano).int();
      acc = ee.Image(acc);

      var yPrev = acc.select(b(ano.subtract(1)));
      var y0    = acc.select(b(ano));
      var y1    = acc.select(b(ano.add(1)));
      var y2    = acc.select(b(ano.add(2)));

      var mask = yPrev.eq(cls)
        .and(y0.neq(cls))
        .and(y1.neq(cls))
        .and(y2.eq(cls));

      var newY0 = y0.where(mask, cls).rename(b(ano));
      var newY1 = y1.where(mask, cls).rename(b(ano.add(1)));

      return acc
        .addBands(newY0, null, true)
        .addBands(newY1, null, true);
    }, img)
  ).select(bandNames);
}

// 5 años configurable: clean / fill / hybrid
/**
 * Función que corrige el año central con mayoría de tres observaciones en cinco años, según clean, fill o
 * hybrid.
 *
 * Dependencias externas: b, bandNames.
 *
 * @param {ee.Image} img - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {number|ee.Number} cls - Código de la clase que se evalúa o modifica.
 * @param {string} mode - Modo de ventana: clean, fill o hybrid.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
function window5ByClass(img, cls, mode) {
  return ee.Image(
    //  Función que corrige el año central según el soporte de la clase en una ventana de cinco años.
    ee.List.sequence(1987, 2023).iterate(function(ano, acc){
      ano = ee.Number(ano).int();
      acc = ee.Image(acc);

      var y_2 = acc.select(b(ano.subtract(2)));
      var y_1 = acc.select(b(ano.subtract(1)));
      var y0  = acc.select(b(ano));
      var y1  = acc.select(b(ano.add(1)));
      var y2  = acc.select(b(ano.add(2)));

      var support = y_2.eq(cls)
        .add(y_1.eq(cls))
        .add(y0.eq(cls))
        .add(y1.eq(cls))
        .add(y2.eq(cls));

      var majority = support.gte(3);

      var corrected = y0;

      if (mode === 'clean') {
        corrected = y0.where(
          majority.not().and(y0.eq(cls)),
          y_1
        );
      } else if (mode === 'fill') {
        corrected = y0.where(
          majority.and(y0.neq(cls)),
          cls
        );
      } else if (mode === 'hybrid') {
        corrected = y0
          .where(majority.and(y0.neq(cls)), cls)
          .where(majority.not().and(y0.eq(cls)), y_1);
      }

      corrected = corrected.rename(b(ano));
      return acc.addBands(corrected, null, true);
    }, img)
  ).select(bandNames);
}

/**
 * APLICACIÓN DE FILTROS TEMPORALES
 * ------------------------------------------------------------------------------------------------------------------
 */

//  APLICACIÓN
var filtered = image_FE;

//  Orden sugerido: 5 -> 4 -> 3 -> bordes
if (param.temporalFilter.window5.enabled) {
  //  Función que aplica la ventana de cinco años para esta clase usando el modo configurado.
  priorityW5.forEach(function(cls){
    filtered = window5ByClass(filtered, cls, param.temporalFilter.window5.mode);
  });
}

if (param.temporalFilter.window4.enabled) {
  filtered = applyClassPriority(filtered, priorityW4, window4ByClass);
}

if (param.temporalFilter.window3.enabled) {
  filtered = applyClassPriority(filtered, priorityW3, window3ByClass);
}

if (param.temporalFilter.edgeFix.enabled) {
  filtered = applyClassPriority(filtered, priorityEdge, edgeFix);
}

filtered = cleanZeroMask(filtered);

/**
 * FILTROS, REMAPEOS Y CORRECCIONES
 * ------------------------------------------------------------------------------------------------------------------
 */

//  EXCLUSIÓN DE CLASES Y AÑOS
if (param.filterExclusions.classIds.length > 0) {
  //  Función que extrae de la imagen original los píxeles de la clase excluida.
  var excludedImgs = param.filterExclusions.classIds.map(function(clase){
    var clsMask = image_FE.eq(clase).selfMask();
    return image_FE.updateMask(clsMask).selfMask();
  });

  var excludedStack = ee.ImageCollection(excludedImgs).max();
  Map.addLayer(excludedStack, {}, 'clasific_exclu_classe', false);
  filtered = filtered.blend(excludedStack);
  print('Clases excluidas en el Filtro temporal', param.filterExclusions.classIds);
}

if (param.filterExclusions.years.length > 0) {
  var yearExlud = image_FE.select(bandNamesExclude);
  filtered = filtered.addBands(yearExlud, null, true);
  print('Años excluidos en el Filtro temporal', param.filterExclusions.years);
}

filtered = filtered
  .select(bandNames)
  .updateMask(regionRaster);

/**
 * VISUALIZACIÓN, CONTROL DE CALIDAD Y ESTADÍSTICAS
 * ------------------------------------------------------------------------------------------------------------------
 */

for (var i = 0; i < param.previewYears.length; i++) {
  var yr = param.previewYears[i];

  var vis = {
    bands: 'classification_' + yr,
    min: 0,
    max: 72,
    palette: palette
  };

  Map.addLayer(
    mosaic.filterMetadata('year', 'equals', yr)
      .mosaic()
      .updateMask(regionRaster),
    {
      bands: ['swir1_median', 'nir_median', 'red_median'],
      gain: [0.08, 0.06, 0.2]
    },
    'mosaic-' + yr,
    false
  );

  Map.addLayer(image_FE, vis, 'original-' + yr, false);
  Map.addLayer(filtered, vis, 'filtered-' + yr, false);
}

//  PROPIEDADES
filtered = filtered
  .set('version', version_output)
  .set('code_region', param.regionId)
  .set('step', 'temporal-filter')
  .set('pais', param.country)
  .set('cover', 'land-cover-classification');

print('Imagen filtrada para exportar:', filtered);

/**
 * EXPORTACIÓN Y PRODUCTOS
 * ------------------------------------------------------------------------------------------------------------------
 */

//  EXPORTACIÓN
Export.image.toAsset({
  image: filtered,
  description: prefixo_out + version_output,
  assetId: dirout + '/' + prefixo_out + version_output,
  pyramidingPolicy: { '.default': 'mode' },
  region: regioes.geometry().bounds(),
  scale: 30,
  maxPixels: 1e13
});

//  GRÁFICOS OPCIONALES
/**
 * Función que devuelve las áreas anuales en hectáreas de una clase; usa cero si falta una clave.
 *
 * Dependencias externas: b, years.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {ee.FeatureCollection} region - Entidades que delimitan la región de cálculo o
 * exportación.
 * @param {number|ee.Number} classe - Código de la clase que se evalúa o modifica.
 * @param {number} scale - Escala espacial del cálculo, en metros.
 * @returns {ee.List} Lista anual de valores, entidades o nombres de bandas según el cálculo
 * descrito.
 */
function getTemporalValues(image, region, classe, scale) {
  var pixelAreaHa = ee.Image.pixelArea().divide(10000);
  var maskStack = image.eq(classe);
  var areaStack = maskStack.multiply(pixelAreaHa);

  var reducer = areaStack.reduceRegion({
    reducer: ee.Reducer.sum(),
    geometry: region.geometry(),
    scale: scale,
    maxPixels: 1e13
  });

  //  Función que consulta el área del año y usa cero si falta la banda en el resultado.
  return years.map(function(y){
    var band = b(y);
    return ee.Number(
      ee.Algorithms.If(reducer.contains(band), reducer.get(band), 0)
    );
  });
}

/**
 * Función que calcula el área anual de una clase y muestra su gráfico temporal en la consola.
 *
 * Dependencias externas: getTemporalValues, years.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {ee.FeatureCollection} region - Entidades que delimitan la región de cálculo o
 * exportación.
 * @param {number|ee.Number} classe - Código de la clase que se evalúa o modifica.
 * @param {number} scale - Escala espacial del cálculo, en metros.
 * @param {string} title - Texto mostrado en el gráfico o la leyenda.
 * @returns {void} No devuelve un valor; aplica las acciones descritas.
 */
function plotTemporalGraph(image, region, classe, scale, title) {
  var values = getTemporalValues(image, region, classe, scale);

  var chart = ui.Chart.array.values(ee.Array(values), 0, years)
    .setChartType('LineChart')
    .setOptions({
      title: title,
      legend: { position: 'none' },
      hAxis: { title: 'Año' },
      vAxis: { title: 'Área (ha)' },
      pointSize: 3,
      lineWidth: 2
    });

  print(chart);
}

/**
 * Función que grafica las áreas anuales de una clase antes y después del filtro.
 *
 * Dependencias externas: getTemporalValues, years.
 *
 * @param {ee.Image} image1 - Clasificación original o imagen anterior al filtro.
 * @param {ee.Image} image2 - Clasificación procesada para comparar con la original.
 * @param {ee.FeatureCollection} region - Entidades que delimitan la región de cálculo o
 * exportación.
 * @param {number|ee.Number} classe - Código de la clase que se evalúa o modifica.
 * @param {number} scale - Escala espacial del cálculo, en metros.
 * @param {string} title - Texto mostrado en el gráfico o la leyenda.
 * @returns {void} No devuelve un valor; aplica las acciones descritas.
 */
function plotComparativeGraph(image1, image2, region, classe, scale, title) {
  var values1 = getTemporalValues(image1, region, classe, scale);
  var values2 = getTemporalValues(image2, region, classe, scale);

  var array = ee.Array.cat([values1, values2], 1);

  var chart = ui.Chart.array.values(array, 0, years)
    .setSeriesNames(['INPUT', 'FILTRADO'])
    .setChartType('LineChart')
    .setOptions({
      title: title,
      hAxis: { title: 'Año' },
      vAxis: { title: 'Área (ha)' },
      pointSize: 3,
      lineWidth: 2
    });

  print(chart);
}

if (param.chartOptions.enabled && param.chartOptions.verGraficoFiltrado) {
  plotTemporalGraph(
    filtered,
    regioes,
    param.chartOptions.classId,
    param.chartOptions.scaleMeters,
    'Serie temporal FILTRADO - Clase ' + param.chartOptions.classId + ' | Región ' + param.regionId
  );
}

if (param.chartOptions.enabled && param.chartOptions.verGraficoInput) {
  plotTemporalGraph(
    image_FE,
    regioes,
    param.chartOptions.classId,
    param.chartOptions.scaleMeters,
    'Serie temporal INPUT - Clase ' + param.chartOptions.classId + ' | Región ' + param.regionId
  );
}

if (param.chartOptions.enabled && param.chartOptions.verComparativo) {
  plotComparativeGraph(
    image_FE,
    filtered,
    regioes,
    param.chartOptions.classId,
    param.chartOptions.scaleMeters,
    'Serie temporal COMPARATIVA - Clase ' + param.chartOptions.classId + ' | Región ' + param.regionId
  );
}