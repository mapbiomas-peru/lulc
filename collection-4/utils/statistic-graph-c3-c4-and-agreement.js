/**
 * @título
 * COMPARACIÓN DE ÁREAS Y CONCORDANCIA ENTRE COLECCIONES
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Mapa general
 *
 * @Descripción
 * Compara áreas de las clases seleccionadas entre las colecciones 3 y 4. Permite visualizar la
 * concordancia espacial y escoger la etapa de procesamiento de la Colección 4.
 *
 * @parámetros_de_usuario {Object} param
 * Parámetros de configuración del procesamiento:
 *
 *   - regionId {Number}: Identificador de la región de trabajo.
 *   - classIds {Array}: Códigos de las clases seleccionadas.
 *   - inputVersion {Number}: Versión del producto de entrada.
 *   - step {String}: Etapa o carpeta de procedencia del producto de entrada.
 *   - chartOptions {Boolean}: Habilita la visualización del gráfico.
 *   - scaleMeters {Number}: Escala espacial de cálculo, en metros.
 *   - tileScale {Number}: Factor de ajuste del tamaño de teselas en las operaciones de Earth Engine.
 *   - showComparison {Boolean}: Activar para visualizar la comparacioón entre col 3 y col 4 de la clase en el
 *     layer.
 *   - classId {Number}: Código de la clase de interés.
 *   - YearViz {Array}: Año o años seleccionados para visualizar o analizar.
 *   - ShowMosaic {Boolean}: Mostrar mosaicos opcional.
 *
 * @notas_adicionales
 * No se requieren geometrías dibujadas adicionales en la configuración documentada.
 *
 * @autor
 * Desconocido
 *
 * @actualización
 * Lucy Flores - 03/07/2025 - Concordancia espacial opcional.
 *
 * @versión
 * Colección 4
 */

/**
 * PARÁMETROS DE USUARIO
 * ------------------------------------------------------------------------------------------------------------------
 */

var param = {
  regionId      : 70406,             //  Código de la región de trabajo.
  //  Códigos de las clases seleccionadas.
  classIds      : [11],
  inputVersion  : 9,                 //  Versión del producto de entrada.
  step          : 'preIntegration',  // 'classification' , 'classification_ft' , 'preIntegration'
  chartOptions  : true,              //  Activar para visualizar gráfico
  scaleMeters   : 30,                //  Resolución de cálculo en metros.
  tileScale     : 4,                 //  Factor de ajuste del tamaño de teselas en las operaciones de Earth Engine.
  visualization : {                  //  Visualización en el layer
    showComparison : false,  //  Activar para visualizar la comparacioón entre col 3 y col 4 de la clase en el layer.
    showMosaic     : false   //  Muestra el mosaico de referencia en el mapa.
  },
  classId       : 11,                //  Clase a visualizar en el layer con el agreement.
  //  Años a visualizar en el layer.
  previewYears  : [
      1985,1986,1987,1988,1989,1990,1991,1992,1993,1994,1995,1996,1997,1998,1999,2000,
            2001,2002,2003,2004,2005,2006,2007,2008,2009,2010,
            2011,2012,2013,2014,2015,2016,2017,2018,2019,2020,2021,2022,2023,2024
            ]
};

//  RUTAS Y PREFIJOS

var paths = {
  classification: 'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/GENERAL/classification/',
  classification_ft: 'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/GENERAL/classification-ft/',
  preIntegration: 'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/integracion-region/'
};
/**
 * DEPENDENCIAS, RECURSOS E INSUMOS
 * ------------------------------------------------------------------------------------------------------------------
 */

var palette = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/Col4-palette.js').paletteC4;

//  Ajustar según corresponda
var prefixes = {
  classification: 'classif-peru-',  
  classification_ft: 'filter-peru-', 
  preIntegration: 'PERU-'
};

//  VALIDACIÓN SIMPLE DEL PASO

if (!paths[param.step]) {
  throw new Error(
    'Paso no válido: ' + param.step +
    '. Usa: classification, classification_ft o preIntegration.'
  );
}

//  REGIÓN

var regions = ee.FeatureCollection(
  'projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/VECTOR/per-regiones-clasificacion-mbperu-3'
).filter(ee.Filter.eq('id_regionC', param.regionId));

var geometry = regions.geometry();

/**
 * PREPARACIÓN DE DATOS Y FUNCIONES AUXILIARES
 * ------------------------------------------------------------------------------------------------------------------
 */

//  CONSTRUCCIÓN DE ASSET C4

/**
 * Función que construye la ruta de clasificación, clasificación filtrada o preintegración según param.step.
 *
 * Dependencias externas: param, paths, prefixes.
 *
 * @returns {string|undefined} Ruta del recurso; undefined si la etapa no está contemplada.
 */
function getC4AssetId() {
  var basePath = paths[param.step];
  var prefix = prefixes[param.step];

  if (param.step === 'classification') {
    //  Ejemplo esperado:
    //  Projects/.../classification/peru-70108-2021-16
    //  OJO:
    //  En classification normalmente puede existir año en el nombre.
    //  Si tus recursos realmente llevan año, aquí necesitas definir
    //  Un año específico o cargar una imagen por año.
    //  Si en tu caso el recurso no lleva año y es multibanda, cambia esta línea.
    return basePath + prefix + param.regionId + '-' + param.inputVersion;
  }

  if (param.step === 'classification_ft') {
    //  Ejemplo:
    //  Projects/.../classification-ft/filter-peru-70108-16
    return basePath + prefix + param.regionId + '-' + param.inputVersion;
  }

  if (param.step === 'preIntegration') {
    //  Ejemplo tentativo:
    //  Projects/.../integración-region/PERU-70502-20
    //  Ajusta aquí si tu recurso usa otro patrón, por ejemplo:
    //  PERU-70502-20
    //  PERU-70502-v20
    //  P00-70502-20
    return basePath + prefix + param.regionId + '-' + param.inputVersion;
  }
}

var assetC4 = getC4AssetId();

print('Asset C4 usado:', assetC4);

//  IMÁGENES

var imgC4 = ee.Image(assetC4).select('classification_.*');

var imgC3 = ee.Image(
  'projects/mapbiomas-public/assets/peru/collection3/mapbiomas_peru_collection3_integration_v1'
).select('classification_.*');

var pixelAreaHa = ee.Image.pixelArea().divide(10000);

//  Los años se toman automáticamente desde las bandas C4.
var years = imgC4.bandNames()
  .filter(ee.Filter.stringStartsWith('item', 'classification_'))
  //  Función que extrae el año numérico del nombre classification_AAAA.
  .map(function(b) {
    return ee.Number.parse(
      ee.String(b).replace('classification_', '')
    );
  })
  .sort();

print('Años detectados en C4:', years);

//  FUNCIONES

/**
 * Función que construye el nombre classification_AAAA como cadena de Earth Engine.
 *
 * @param {number|ee.Number} year - Año o límite temporal utilizado por la función.
 * @returns {ee.String} Nombre classification_AAAA.
 */
function getBandName(year) {
  return ee.String('classification_').cat(ee.Number(year).format('%d'));
}

/**
 * Función que suma el área en hectáreas de la clase seleccionada y devuelve un diccionario por banda.
 *
 * Dependencias externas: geometry, param, pixelAreaHa.
 *
 * @param {ee.Image} image - Imagen de entrada con las bandas utilizadas por el procesamiento.
 * @param {number|ee.Number} classId - Código de la clase que se evalúa o modifica.
 * @returns {ee.Dictionary} Área en hectáreas por nombre de banda.
 */
function getAreaDict(image, classId) {
  var areaImage = image
    .eq(ee.Number(classId))
    .multiply(pixelAreaHa);

  return areaImage.reduceRegion({
    reducer: ee.Reducer.sum(),
    geometry: geometry,
    scale: param.scaleMeters,
    maxPixels: 1e13,
    tileScale: param.tileScale
  });
}

/**
 * Función que consulta una clave del diccionario y devuelve null cuando no existe.
 *
 * @param {ee.Dictionary} dict - Diccionario de resultados que se consultará.
 * @param {string|ee.String} key - Clave del elemento que se consulta.
 * @returns {ee.ComputedObject} Resultado calculado en el servidor, que puede evaluar a null.
 */
function safeGet(dict, key) {
  dict = ee.Dictionary(dict);

  return ee.Algorithms.If(
    dict.contains(key),
    dict.get(key),
    null
  );
}

/**
 * Función que calcula valueA menos valueB y devuelve null si falta cualquiera de los valores.
 *
 * @param {number|ee.Number|null} valueA - Valor de la operación; null indica ausencia de
 * información.
 * @param {number|ee.Number|null} valueB - Valor de la operación; null indica ausencia de
 * información.
 * @returns {ee.ComputedObject} Resultado calculado en el servidor, que puede evaluar a null.
 */
function safeDiff(valueA, valueB) {
  return ee.Algorithms.If(
    ee.Algorithms.IsEqual(valueA, null),
    null,
    ee.Algorithms.If(
      ee.Algorithms.IsEqual(valueB, null),
      null,
      ee.Number(valueA).subtract(ee.Number(valueB))
    )
  );
}

/**
 * Función que calcula 100 * diff / base; devuelve null ante valores nulos o una base igual a cero.
 *
 * @param {number|ee.Number|null} diff - Valor de la operación; null indica ausencia de
 * información.
 * @param {number|ee.Number|null} base - Valor de la operación; null indica ausencia de
 * información.
 * @returns {ee.ComputedObject} Resultado calculado en el servidor, que puede evaluar a null.
 */
function safePct(diff, base) {
  return ee.Algorithms.If(
    ee.Algorithms.IsEqual(diff, null),
    null,
    ee.Algorithms.If(
      ee.Algorithms.IsEqual(base, null),
      null,
      ee.Algorithms.If(
        ee.Number(base).eq(0),
        null,
        ee.Number(diff).divide(ee.Number(base)).multiply(100)
      )
    )
  );
}

/**
 * Función que compara las áreas anuales de C4 y C3 y calcula sus diferencias en hectáreas y porcentaje.
 *
 * Dependencias externas: getAreaDict, getBandName, imgC3, imgC4, param, safeDiff, safeGet,
 * safePct, years.
 *
 * @param {number|ee.Number} classId - Código de la clase que se evalúa o modifica.
 * @returns {ee.FeatureCollection} Colección de entidades resultante del cálculo o muestreo.
 */
function makeStatsForClass(classId) {
  var classNum = ee.Number(classId);

  var statsC4 = getAreaDict(imgC4, classNum);
  var statsC3 = getAreaDict(imgC3, classNum);

  //  Función que crea la fila anual de comparación C4-C3 con áreas y diferencias absolutas y porcentuales.
  var fc = ee.FeatureCollection(years.map(function(year) {
    year = ee.Number(year);

    var bandName = getBandName(year);

    var areaC4 = safeGet(statsC4, bandName);
    var areaC3 = safeGet(statsC3, bandName);

    var diffHa = safeDiff(areaC4, areaC3);
    var diffPct = safePct(diffHa, areaC3);

    return ee.Feature(null, {
      paso: param.step,
      region: param.regionId,
      class_id: classNum,
      year: year,
      C4_ha: areaC4,
      C3_ha: areaC3,
      diff_C4_minus_C3_ha: diffHa,
      diff_pct_vs_C3: diffPct
    });
  }));

  return fc;
}

/**
 * CÁLCULO DE ESTADÍSTICAS COMPARATIVAS
 * ------------------------------------------------------------------------------------------------------------------
 */

//  PROCESAMIENTO

var allStats = ee.FeatureCollection(
  //  Función que calcula las estadísticas comparativas de la clase seleccionada.
  param.classIds.map(function(classId) {
    return makeStatsForClass(classId);
  })
).flatten();

//  GRÁFICOS

if (param.chartOptions){
  //  Función que grafica las áreas anuales de C4 y C3 para la clase.
  param.classIds.forEach(function(classId) {
    var fcClass = allStats
      .filter(ee.Filter.eq('class_id', classId))
      .sort('year');
  
    var chartArea = ui.Chart.feature.byFeature(
        fcClass,
        'year',
        ['C4_ha', 'C3_ha']
      )
      .setChartType('LineChart')
      .setOptions({
        title: param.step + ' | COMPARATIVA 30M | CLASE ' + classId,
        vAxis: {
          title: 'Hectáreas'
        },
        hAxis: {
          title: 'Año',
          format: '####'
        },
        series: {
          0: {
            color: '#e31a1c',
            lineWidth: 2,
            pointSize: 2
          },
          1: {
            color: '#1f78b4',
            lineWidth: 1.5,
            lineDashStyle: [4, 4],
            pointSize: 2
          }
        },
        legend: {
          position: 'bottom'
        }
      });
  
    print('Área | ' + param.step + ' | Clase ' + classId, chartArea);

  });
}

/**
 * VISUALIZACIÓN, CONTROL DE CALIDAD Y ESTADÍSTICAS
 * ------------------------------------------------------------------------------------------------------------------
 */

//  MAPA

Map.centerObject(regions, 9);

Map.addLayer(
  regions.style({
    color: 'red',
    fillColor: '00000000',
    width: 2
  }),
  {},
  'Región ' + param.regionId, false
);

//  VISUALIZACIÓN DE LA CONCORDANCIA

//  MOSAICOS

var mosaic = ee.ImageCollection("projects/nexgenmap/MapBiomas2/LANDSAT/PANAMAZON/mosaics-2")
    .merge(
      ee.ImageCollection("projects/mapbiomas-raisg/MOSAICOS/mosaics-2")
    )
    .filter(ee.Filter.eq('country', 'PERU'))
    .select([
      'blue_median',
      'green_median',
      'red_median',
      'nir_median',
      'swir1_median',
      'swir2_median'
    ]);

var regionesMOS = ee.Image(
  "projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/RASTER/mb-peru-regiones-mosaico-2"
);

//  Función que enmascara el mosaico con la región de su propiedad region_code.
mosaic = mosaic.map(function(image) {
  return image.updateMask(
    regionesMOS.eq(
      ee.Number.parse(image.get('region_code')).toInt16()
    )
  );
});

if (param.visualization.showComparison) {

  //  Función que visualiza la concordancia espacial de la clase entre C4 y C3 para el año.
  param.YearViz.forEach(function(year) {

    var band = 'classification_' + year;

    var col4 = imgC4.select(band);
    var col3 = imgC3.select(band);

    var agreement = ee.Image(0)
      //  Coinciden
      .where(
        col4.eq(param.classId).and(col3.eq(param.classId)),
        1
      )

      //  Solo C4
      .where(
        col4.eq(param.classId).and(col3.neq(param.classId)),
        2
      )

      //  Solo C3
      .where(
        col4.neq(param.classId).and(col3.eq(param.classId)),
        3
      )
.selfMask()
.clip(regions);
     
      if (param.visualization.showMosaic) {
      
        var mosaicYear = mosaic
            .filter(ee.Filter.eq('year', year))
            .mosaic();
      
        Map.addLayer(
            mosaicYear.clip(regions),
            {
              bands: ['swir1_median','nir_median','red_median'],
              gain: [0.08,0.06,0.20],
              //  gamma: 0.75
            },
            'Mosaic ' + year,
            false
        );
      
      }

    Map.addLayer(
      agreement,
      {
        min:1,
        max:3,
        palette:[
          '808080',  //  Gris = ambas
          '0000FF',  //  Azul = solo C4
          'FF0000'   //  Rojo = solo C3
        ]
      },
      year + ' Agreement Clase ' + param.classId,
      false
    );

  });

//  Visualizar únicamente C4 para 2025
if (imgC4.bandNames().contains('classification_2025').getInfo()) {

  Map.addLayer(
    imgC4.select('classification_2025').clip(regions),
    {
      min: 0,
      max: 72,
      palette: palette,
    },
    'C4 2025',
    false
  );

}

var Mapp = require('users/joaovsiqueira1/packages:Mapp.js');
Map.setOptions({
    'styles': {
        'Dark': Mapp.getStyle('Dark')
    }
});

}

