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
 *   - theme {String}: Nombre del producto o etapa de procesamiento.
 *   - regionId {Number}: Identificador de la región de trabajo.
 *   - previewYears {Array}: Año o años seleccionados para visualizar o analizar.
 *   - inputVersion {Number}: Versión del producto de entrada.
 *   - outputVersion {Number}: Versión del producto de salida.
 *   - noDataClassId {Number}: Código utilizado para representar los píxeles sin datos.
 *   - temporalFilter {Object}: Interruptores y modalidades de las ventanas temporales.
 *       - enabled {Boolean}: Habilita la corrección de los extremos de la serie temporal.
 *       - enabled {Boolean}: Habilita la ventana de tres años al inicio de la secuencia de
 *         filtros.
 *       - enabled {Boolean}: Habilita el filtro con ventana de cuatro años.
 *       - enabled {Boolean}: Habilita el filtro con ventana de cinco años.
 *       - enabled {Boolean}: Habilita la ventana de tres años al final de la secuencia de
 *         filtros.
 *   - excludedYears {Array}: Años que se conservan sin aplicar el filtro.
 *   - excludedClassIds {Array}: Clases que se conservan sin aplicar el filtro.
 *   - exportOptions {Object}: Opciones de exportación de resultados.
 *       - DriveFolder {String}: Carpeta de Google Drive para las exportaciones.
 *       - toDrive {Boolean}: Habilita la exportación de la clasificación a Google Drive.
 *   - chartOptions {Object}: Configuración de gráficos de área por clase.
 *       - enabled {Boolean}: Habilita la visualización del gráfico.
 *       - classId {Number}: Código de la clase de interés.
 *       - scaleMeters {Number}: Escala espacial de cálculo, en metros.
 *       - verComparativo {Boolean}: Habilita la comparación gráfica de entrada y resultado.
 *       - verGraficoInput {Boolean}: Muestra el gráfico de la clasificación de entrada.
 *       - verGraficoFiltrado {Boolean}: Muestra el gráfico de la clasificación filtrada.
 *
 * @notas_adicionales
 * Al activar window3After, el gráfico puede no cargar inicialmente. El encabezado original recomienda
 * reducir las clases intermedias o ejecutar el proceso antes de visualizarlo.
 *
 * @autor
 * Milagros Miguel - Optimización del temporal clásico de Efraín Turpo.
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
  theme            : 'temporal-filter',  //  Nombre del producto o etapa de procesamiento.
  regionId         : 70202,              //  Código de la región de trabajo.
  //  Años solo para visualización en el mapa
  previewYears     : [1985,2025],
  inputVersion     : 25,                 //  Versión del producto de entrada.
  outputVersion    : 26,                 //  Versión del producto de salida.
  noDataClassId    : 27,                 //  Clase usada para rellenar vacíos o bandas faltantes dentro de la región //  Antes de aplicar el filtro temporal.
  temporalFilter   : {                   //  Opciones del filtro temporal.
    edgeFix       : {  //  Corrección de los extremos de la serie temporal.
      enabled: true  //  Activa esta opción; usa false para desactivarla.
    },
    window3Before : {  //  Primera pasada de ventana 3, antes de ventanas largas
      enabled: true  //  Activa el filtro de tres años antes de las ventanas largas.
    },
    window4       : {  //  Ventanas largas
      enabled: true  //  Activa el filtro con una ventana de cuatro años.
    },
    window5       : {  //  Filtro con una ventana de cinco años.
      enabled: true  //  Activa el filtro con una ventana de cinco años.
    },
    window3After  : {  //  Segunda pasada de ventana 3, después de ventanas largas, c
      enabled: false  //  Esta función hace el código más pesado
    }
  },
  //  Años que no serán modificados por el filtro temporal.
  excludedYears    : [],
  //  Clases que no serán modificadas por el filtro temporal.
  excludedClassIds : [   ],
  exportOptions    : {                   //  Opciones para exportar los resultados.
    driveFolder : 'DRIVE-EXPORT',  //  Nombre de la carpeta de exportación en Drive.
    toDrive     : false            //  Exporta los resultados a Google Drive.
  },
  chartOptions     : {                   //  Configuración de gráficos de área por clase.
    enabled            : false,  //  Activa esta opción; usa false para desactivarla.
    classId            : 12,     //  Código de la clase de interés.
    scaleMeters        : 30,     //  Resolución de cálculo en metros.
    verComparativo     : false,  //  Muestra el gráfico comparativo de entrada y salida.
    verGraficoInput    : false,  //  Muestra el gráfico de la clasificación de entrada.
    verGraficoFiltrado : false   //  Muestra el gráfico de la clasificación filtrada.
  }
};

//  PRIORIDAD POR CLASE

//  Borde inicial: 1985
var ordem_exec_first  = [4,68,66,12,11];

//  Borde final: 2025
var ordem_exec_last   = [4,68,66,12,11];

//  Años intermedios
//  Empieza reducido. Puedes ampliar si necesitas:
//  Ejemplo: [21, 21, 4, 4, 25]
var ordem_exec_middle = [4,68,66,12,11]; 

/**
 * DEPENDENCIAS, RECURSOS E INSUMOS
 * ------------------------------------------------------------------------------------------------------------------
 */

//  CARGA DE RUTAS Y RECURSOS

var dirs = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/CollectionDirectories.js');
var paths = dirs.listpaths('peru');

var assetFiltros = paths.clasificacionFiltros;
var dirout = paths.clasificacionFiltros;
var regionesclass = paths.regionVectorBuffer;

var AssetMosaic = [
  paths.mosaics_c4_nexgen,
  paths.mosaics_c4_raisg,
  paths.mosaics_c3_v2
];

var version_input = param.inputVersion;
var version_output = param.outputVersion;
var prefixo_out = 'filter-peru-' + param.regionId + '-';

var palette = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/Col4-palette.js').paletteC4;

var regioes = ee.FeatureCollection(regionesclass)
  .filterMetadata('id_regionC', 'equals', param.regionId);

var regionRaster = regioes
  //  Función que asigna version = 1 para rasterizar la cobertura.
  .map(function(ft) {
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

print('Imagen de entrada:', image_FE);
//  print('Parámetros de filtros:', param.temporalFilter);

/**
 * PREPARACIÓN DE DATOS Y FUNCIONES AUXILIARES
 * ------------------------------------------------------------------------------------------------------------------
 */

//  BANDAS

/**
 * Función que construye el nombre classification_AAAA como cadena de Earth Engine.
 *
 * @param {number|ee.Number} year - Año o límite temporal utilizado por la función.
 * @returns {ee.String} Nombre classification_AAAA.
 */
function bandName(year) {
  return ee.String('classification_')
    .cat(ee.Number(year).int().format());
}

var years = ee.List.sequence(1985, 2025);

//  Función que devuelve el nombre de banda de Earth Engine para el año.
var bandNames = years.map(function(year) {
  return bandName(year);
});

var bandNamesYearExclusion = ee.List(
  //  Función que construye el nombre de la banda classification_AAAA.
  param.excludedYears.map(function(year) {
    return 'classification_' + String(year);
  })
);

//  PREPARACIÓN DEL CONJUNTO DE BANDAS TEMPORALES

//  Completa bandas faltantes en caso el recurso no tenga todos los años.
/**
 * Función que reconstruye la serie de bandas esperadas y crea las bandas ausentes según la máscara definida.
 *
 * Dependencias externas: bandNames.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
function completeBandStack(image) {
  var bandsOccurrence = ee.Dictionary(
    bandNames.cat(image.bandNames()).reduce(ee.Reducer.frequencyHistogram())
  );

  //  Función que recupera la banda o crea una banda vacía con la máscara de referencia.
  var bandsDictionary = bandsOccurrence.map(function(key, value) {
    key = ee.String(key);

    return ee.Image(
      ee.Algorithms.If(
        ee.Number(value).eq(2),
        image.select([key]).byte(),
        ee.Image()
          .rename([key])
          .byte()
          .updateMask(image.select(0))
      )
    );
  });

  var fullStack = ee.Image(
    //  Función que añade al acumulador la banda preparada en el diccionario.
    bandNames.iterate(function(band, acc) {
      band = ee.String(band);

      return ee.Image(acc)
        .addBands(ee.Image(bandsDictionary.get(band)));
    }, ee.Image().select())
  );

  return fullStack.select(bandNames);
}

/**
 * Función que completa los píxeles sin información con la clase indicada dentro de la región.
 *
 * Dependencias externas: bandNames, regionRaster.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {number} fillClass - Código utilizado para completar píxeles sin información.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
function fillMissingWithClass(image, fillClass) {
  var filledStack = ee.Image(
    //  Función que completa los vacíos con fillClass dentro de la región y acumula la banda.
    bandNames.iterate(function(band, acc) {
      band = ee.String(band);

      var current = image.select([band]);

      var filled = ee.Image(fillClass)
        .updateMask(regionRaster)
        .where(current.gte(0), current)
        .rename([band]);

      return ee.Image(acc).addBands(filled);
    }, ee.Image().select())
  );

  return filledStack.select(bandNames);
}

//  Remueve píxeles 0 o no válidos al final del proceso.
/**
 * Función que enmascara los valores cero o negativos de cada banda y conserva la serie esperada.
 *
 * Dependencias externas: bandNames.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
function cleanZeroMask(image) {
  var cleaned = ee.Image(
    //  Función que enmascara valores no positivos y añade la banda al acumulador.
    bandNames.iterate(function(band, acc) {
      band = ee.String(band);

      var current = image.select([band]);

      var masked = current
        .updateMask(current.unmask(0).gt(0))
        .rename([band]);

      return ee.Image(acc).addBands(masked);
    }, ee.Image().select())
  );

  return cleaned.select(bandNames);
}

image_FE = completeBandStack(image_FE);
image_FE = fillMissingWithClass(image_FE, param.noDataClassId);

//  FUNCIONES AUXILIARES

/**
 * Función que aplica filterFunction sucesivamente a las clases, respetando su orden de prioridad.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {Array<number>} classList - Códigos de clase que se procesarán, en el orden indicado.
 * @param {Function} filterFunction - Filtro que recibe una imagen y un código de clase y devuelve
 * la imagen corregida.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
function applyClassPriority(image, classList, filterFunction) {
  //  Función que aplica el filtro a la clase actual y actualiza la imagen.
  classList.forEach(function(classId) {
    image = filterFunction(image, classId);
  });

  return image;
}

//  FILTRO DE BORDES

/**
 * Función que corrige el primer año cuando los dos años siguientes coinciden en la clase objetivo.
 * Básicamente corrige 1985 usando 1986 y 1987.
 * Dependencias externas: bandNames.
 *
 * @param {ee.Image} img - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {number|ee.Number} classId - Código de la clase que se evalúa o modifica.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
function edgeFixFirst(img, classId) {
  var y1985 = img.select('classification_1985');
  var y1986 = img.select('classification_1986');
  var y1987 = img.select('classification_1987');

  var mask1985 = y1985.neq(classId)
    .and(y1986.eq(classId))
    .and(y1987.eq(classId));

  var corrected1985 = y1985
    .where(mask1985, classId)
    .rename('classification_1985');

  return img
    .addBands(corrected1985, null, true)
    .select(bandNames);
}

/**
 * Función que corrige el último año cuando los dos años anteriores coinciden en la clase objetivo.
 * Básicamente corrige 2025 usando 2023 y 2024.
 * Dependencias externas: bandNames.
 *
 * @param {ee.Image} img - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {number|ee.Number} classId - Código de la clase que se evalúa o modifica.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
function edgeFixLast(img, classId) {
  var y2023 = img.select('classification_2023');
  var y2024 = img.select('classification_2024');
  var y2025 = img.select('classification_2025');

  var mask2025 = y2025.neq(classId)
    .and(y2024.eq(classId))
    .and(y2023.eq(classId));

  var corrected2025 = y2025
    .where(mask2025, classId)
    .rename('classification_2025');

  return img
    .addBands(corrected2025, null, true)
    .select(bandNames);
}

//  VENTANA DE 3 AÑOS

//  Patrón:
//  ClassId, diferente, classId
//  Ejemplo:
// 21, 4, 21  ->  21, 21, 21
//  Corrige huecos de 1 año.
/**
 * Función que corrige interrupciones de un año entre dos observaciones de la misma clase.
 *
 * Dependencias externas: bandName, bandNames.
 *
 * @param {ee.Image} img - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {number|ee.Number} classId - Código de la clase que se evalúa o modifica.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
function window3ByClass(img, classId) {
  var result = ee.Image(
    //  Función que corrige una interrupción de un año y reemplaza la banda en la serie acumulada.
    ee.List.sequence(1986, 2024).iterate(function(year, acc) {
      year = ee.Number(year).int();
      acc = ee.Image(acc);

      var yPrev = acc.select(bandName(year.subtract(1)));
      var y0 = acc.select(bandName(year));
      var yNext = acc.select(bandName(year.add(1)));

      var mask = yPrev.eq(classId)
        .and(y0.neq(classId))
        .and(yNext.eq(classId));

      var corrected = y0
        .where(mask, classId)
        .rename(bandName(year));

      return acc.addBands(corrected, null, true);
    }, img)
  );

  return result.select(bandNames);
}

//  VENTANA DE 4 AÑOS

//  Patrón:
//  ClassId, diferente, diferente, classId
//  Ejemplo:
// 21, 4, 4, 21  ->  21, 21, 21, 21
//  Corrige huecos de 2 años.

/**
 * Función que corrige interrupciones de dos años entre observaciones de la misma clase.
 *
 * Dependencias externas: bandName, bandNames.
 *
 * @param {ee.Image} img - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {number|ee.Number} classId - Código de la clase que se evalúa o modifica.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
function window4ByClass(img, classId) {
  var result = ee.Image(
    //  Función que corrige una interrupción de dos años y reemplaza ambas bandas en la serie.
    ee.List.sequence(1986, 2023).iterate(function(year, acc) {
      year = ee.Number(year).int();
      acc = ee.Image(acc);

      var yPrev = acc.select(bandName(year.subtract(1)));
      var y0 = acc.select(bandName(year));
      var y1 = acc.select(bandName(year.add(1)));
      var y2 = acc.select(bandName(year.add(2)));

      var mask = yPrev.eq(classId)
        .and(y0.neq(classId))
        .and(y1.neq(classId))
        .and(y2.eq(classId));

      var correctedY0 = y0
        .where(mask, classId)
        .rename(bandName(year));

      var correctedY1 = y1
        .where(mask, classId)
        .rename(bandName(year.add(1)));

      return acc
        .addBands(correctedY0, null, true)
        .addBands(correctedY1, null, true);
    }, img)
  );

  return result.select(bandNames);
}

//  VENTANA DE 5 AÑOS

//  Patrón:
//  ClassId, diferente, diferente, diferente, classId
//  Ejemplo:
// 21, 4, 4, 4, 21  ->  21, 21, 21, 21, 21
//  Corrige huecos de 3 años.
//  Esta lógica mantiene el espíritu del script madre.
/**
 * Función que corrige interrupciones de tres años entre observaciones de la misma clase.
 *
 * Dependencias externas: bandName, bandNames.
 *
 * @param {ee.Image} img - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {number|ee.Number} classId - Código de la clase que se evalúa o modifica.
 * @returns {ee.Image} Imagen resultante de las operaciones descritas.
 */
function window5ByClass(img, classId) {
  var result = ee.Image(
    //  Función que corrige una interrupción de tres años y reemplaza las bandas afectadas.
    ee.List.sequence(1986, 2022).iterate(function(year, acc) {
      year = ee.Number(year).int();
      acc = ee.Image(acc);

      var yPrev = acc.select(bandName(year.subtract(1)));
      var y0 = acc.select(bandName(year));
      var y1 = acc.select(bandName(year.add(1)));
      var y2 = acc.select(bandName(year.add(2)));
      var y3 = acc.select(bandName(year.add(3)));

      var mask = yPrev.eq(classId)
        .and(y0.neq(classId))
        .and(y1.neq(classId))
        .and(y2.neq(classId))
        .and(y3.eq(classId));

      var correctedY0 = y0
        .where(mask, classId)
        .rename(bandName(year));

      var correctedY1 = y1
        .where(mask, classId)
        .rename(bandName(year.add(1)));

      var correctedY2 = y2
        .where(mask, classId)
        .rename(bandName(year.add(2)));

      return acc
        .addBands(correctedY0, null, true)
        .addBands(correctedY1, null, true)
        .addBands(correctedY2, null, true);
    }, img)
  );

  return result.select(bandNames);
}

//  APLICACIÓN DEL FILTRO TEMPORAL
//  ORDEN: bordes → ventana de 3 años → ventana de 4 años → ventana de 5 años → ventana de 3 años

var filtered = image_FE;

//  Comparaciones estrictas para evitar que strings como 'false'
//  Activen accidentalmente una ventana.
var useEdgeFix = param.temporalFilter.edgeFix.enabled === true;
var useWindow3Before = param.temporalFilter.window3Before.enabled === true;
var useWindow4 = param.temporalFilter.window4.enabled === true;
var useWindow5 = param.temporalFilter.window5.enabled === true;
var useWindow3After = param.temporalFilter.window3After.enabled === true;

useEdgeFix       && print('▶ Correción de bordes ACTIVADO' );
useWindow3Before && print('▶ Ventana de 3 ACTIVADA' );
useWindow4       && print('▶ Ventana de 4 ACTIVADA' );
useWindow5       && print('▶ Ventana de 5 ACTIVADA' );
useWindow3After  && print('▶ Segunda pasada de ventana de 3 ACTIVADA');

/**
 * FILTROS, REMAPEOS Y CORRECCIONES
 * ------------------------------------------------------------------------------------------------------------------
 */

//  Corrección de bordes
if (useEdgeFix) {
  filtered = applyClassPriority(filtered, ordem_exec_first, edgeFixFirst);
  filtered = applyClassPriority(filtered, ordem_exec_last, edgeFixLast);
}

//  Primera pasada de ventana 3
if (useWindow3Before) {
  filtered = applyClassPriority(filtered, ordem_exec_middle, window3ByClass);
}

//  Ventana 4
if (useWindow4) {
  filtered = applyClassPriority(filtered, ordem_exec_middle, window4ByClass);
}

//  Ventana 5
if (useWindow5) {
  filtered = applyClassPriority(filtered, ordem_exec_middle, window5ByClass);
}

//  Segunda pasada de ventana 3
if (useWindow3After) {
  filtered = applyClassPriority(filtered, ordem_exec_middle, window3ByClass);
}

//  Limpieza final de máscara
filtered = cleanZeroMask(filtered);

//  EXCLUSIÓN OPCIONAL DE CLASES

//  Las clases indicadas en param.excludedClassIds se restauran desde image_FE.
//  Esto significa que, aunque hayan sido modificadas por el filtro temporal,
//  Volverán a su valor original en la imagen de entrada.

if (param.excludedClassIds.length > 0) {

  //  Función que extrae de la imagen original los píxeles de la clase excluida.
  var excludedClassImages = param.excludedClassIds.map(function(classId) {

    var classMask = image_FE
      .eq(classId)
      .selfMask();

    return image_FE
      .updateMask(classMask)
      .selfMask();

  });

  var excludedClassStack = ee.ImageCollection(excludedClassImages).max();

  Map.addLayer(
    excludedClassStack,
    {},
    'clases-excluidas-originales',
    false
  );

  filtered = filtered.blend(excludedClassStack);

  print('Clases excluidas del filtro temporal:', param.excludedClassIds);
}

//  EXCLUSIÓN OPCIONAL DE AÑOS

//  No hay exclusión.clases.
//  Esto permite que la prioridad por clase gobierne el resultado.

if (param.excludedYears.length > 0) {
  var yearExlud = image_FE.select(bandNamesYearExclusion);

  filtered = filtered.addBands(yearExlud, null, true);

  print('Años excluidos del filtro temporal:', param.excludedYears);
}

filtered = filtered
  .select(bandNames)
  .updateMask(regionRaster);

/**
 * VISUALIZACIÓN, CONTROL DE CALIDAD Y ESTADÍSTICAS
 * ------------------------------------------------------------------------------------------------------------------
 */

for (var i = 0; i < param.previewYears.length; i++) {
  var yearVis = param.previewYears[i];

  var vis = {
    bands: 'classification_' + yearVis,
    min: 0,
    max: 72,
    palette: palette
  };

  Map.addLayer(
    mosaic
      .filterMetadata('year', 'equals', yearVis)
      .mosaic()
      .updateMask(regionRaster),
    {
      bands: ['swir1_median', 'nir_median', 'red_median'],
      gain: [0.08, 0.06, 0.2]
    },
    'mosaic-' + yearVis,
    false
  );

  Map.addLayer(
    image_FE,
    vis,
    'original-' + yearVis,
    false
  );

  Map.addLayer(
    filtered,
    vis,
    'filtered-' + yearVis,
    false
  );
}

//  PROPIEDADES DEL ASSET

filtered = filtered
  .set('version', version_output)
  .set('code_region', param.regionId)
  .set('step', param.theme)
  .set('pais', 'peru')
  .set('cover', 'land-cover-classification');

print('Imagen filtrada para exportar:', filtered);

/**
 * EXPORTACIÓN Y PRODUCTOS
 * ------------------------------------------------------------------------------------------------------------------
 */

//  EXPORTACIÓN A ASSET

Export.image.toAsset({
  image: filtered,
  description: prefixo_out + version_output,
  assetId: dirout + '/' + prefixo_out + version_output,
  pyramidingPolicy: {
    '.default': 'mode'
  },
  region: regioes.geometry().bounds(),
  scale: 30,
  maxPixels: 1e13
});

//  EXPORTACIÓN A DRIVE OPCIONAL

if (param.exportOptions.toDrive === true) {
  Export.image.toDrive({
    image: filtered.toInt8(),
    description: prefixo_out + 'DRIVE-' + version_output,
    folder: param.exportOptions.driveFolder,
    scale: 30,
    maxPixels: 1e13,
    region: regioes.geometry().bounds()
  });
}

//  GRÁFICOS TEMPORALES

/**
 * Función que devuelve las áreas anuales en hectáreas de una clase; usa cero si falta una clave.
 *
 * Dependencias externas: bandName, years.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {ee.FeatureCollection} region - Entidades que delimitan la región de cálculo o
 * exportación.
 * @param {number|ee.Number} classId - Código de la clase que se evalúa o modifica.
 * @param {number} scale - Escala espacial del cálculo, en metros.
 * @returns {ee.List} Lista anual de valores, entidades o nombres de bandas según el cálculo
 * descrito.
 */
function getTemporalValues(image, region, classId, scale) {
  var pixelAreaHa = ee.Image.pixelArea().divide(10000);

  var maskStack = image.eq(classId);
  var areaStack = maskStack.multiply(pixelAreaHa);

  var reducer = areaStack.reduceRegion({
    reducer: ee.Reducer.sum(),
    geometry: region.geometry(),
    scale: scale,
    maxPixels: 1e13
  });

  //  Función que consulta el área del año y usa cero si falta la banda en el resultado.
  var values = years.map(function(year) {
    var band = bandName(year);

    return ee.Number(
      ee.Algorithms.If(
        reducer.contains(band),
        reducer.get(band),
        0
      )
    );
  });

  return values;
}

/**
 * Función que calcula el área anual de una clase y muestra su gráfico temporal en la consola.
 *
 * Dependencias externas: getTemporalValues, years.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {ee.FeatureCollection} region - Entidades que delimitan la región de cálculo o
 * exportación.
 * @param {number|ee.Number} classId - Código de la clase que se evalúa o modifica.
 * @param {number} scale - Escala espacial del cálculo, en metros.
 * @param {string} title - Texto mostrado en el gráfico o la leyenda.
 * @param {string} chartMode - Tipo de gráfico: points para dispersión; otros valores producen
 * líneas.
 * @returns {void} No devuelve un valor; aplica las acciones descritas.
 */
function plotTemporalGraph(image, region, classId, scale, title, chartMode) {
  var values = getTemporalValues(image, region, classId, scale);

  var chartType = chartMode === 'points' ? 'ScatterChart' : 'LineChart';

  var chart = ui.Chart.array.values(values, 0, years)
    .setChartType(chartType)
    .setOptions({
      title: title,
      legend: {
        position: 'none'
      },
      hAxis: {
        title: 'Año',
        viewWindowMode: 'explicit',
        viewWindow: {
          min: 1985,
          max: 2025
        },
        ticks: [
          1985, 1990, 1995, 2000,
          2005, 2010, 2015, 2020, 2025
        ],
        textStyle: {
          fontSize: 9
        }
      },
      vAxis: {
        title: 'Área (ha)',
        textStyle: {
          fontSize: 9
        }
      },
      pointSize: 4,
      lineWidth: chartMode === 'points' ? 0 : 2
    });

  print(title, chart);
}

/**
 * Función que grafica las áreas anuales de una clase antes y después del filtro.
 *
 * Dependencias externas: getTemporalValues, years.
 *
 * @param {ee.Image} imageInput - Clasificación original o imagen anterior al filtro.
 * @param {ee.Image} imageFiltered - Clasificación procesada para comparar con la original.
 * @param {ee.FeatureCollection} region - Entidades que delimitan la región de cálculo o
 * exportación.
 * @param {number|ee.Number} classId - Código de la clase que se evalúa o modifica.
 * @param {number} scale - Escala espacial del cálculo, en metros.
 * @param {string} title - Texto mostrado en el gráfico o la leyenda.
 * @returns {void} No devuelve un valor; aplica las acciones descritas.
 */
function plotComparativeGraph(imageInput, imageFiltered, region, classId, scale, title) {
  var valuesInput = getTemporalValues(imageInput, region, classId, scale);
  var valuesFiltered = getTemporalValues(imageFiltered, region, classId, scale);

  var array = ee.Array.cat([valuesInput, valuesFiltered], 1);

  var chart = ui.Chart.array.values(array, 0, years)
    .setSeriesNames(['INPUT', 'FILTRADO'])
    .setChartType('LineChart')
    .setOptions({
      title: title,
      hAxis: {
        title: 'Año',
        ticks: [
          1985, 1990, 1995, 2000,
          2005, 2010, 2015, 2020, 2025
        ],
        textStyle: {
          fontSize: 9
        }
      },
      vAxis: {
        title: 'Área (ha)',
        textStyle: {
          fontSize: 9
        }
      },
      lineWidth: 2,
      pointSize: 3
    });

  print(title, chart);
}

//  APLICACIÓN DE GRÁFICOS

if (param.chartOptions.enabled === true && param.chartOptions.verGraficoInput === true) {
  plotTemporalGraph(
    image_FE,
    regioes,
    param.chartOptions.classId,
    param.chartOptions.scaleMeters,
    '📈 Serie temporal INPUT - Clase ' +
      param.chartOptions.classId +
      ' | Región ' +
      param.regionId,
    'line'
  );
}

if (param.chartOptions.enabled === true && param.chartOptions.verGraficoFiltrado === true) {
  plotTemporalGraph(
    filtered,
    regioes,
    param.chartOptions.classId,
    param.chartOptions.scaleMeters,
    '📈 Serie temporal FILTRADO - Clase ' +
      param.chartOptions.classId +
      ' | Región ' +
      param.regionId,
    'line'
  );
}

if (param.chartOptions.enabled === true && param.chartOptions.verComparativo === true) {
  plotComparativeGraph(
    image_FE,
    filtered,
    regioes,
    param.chartOptions.classId,
    param.chartOptions.scaleMeters,
    '📈 Serie temporal COMPARATIVA INPUT vs FILTRADO - Clase ' +
      param.chartOptions.classId +
      ' | Región ' +
      param.regionId
  );
}