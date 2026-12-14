/**** Start of imports. If edited, may not auto-convert in the playground. ****/
var geometry = /* color: #bc00d6 */ee.Geometry.MultiPoint(
        [[-78.00642922508042, -7.8388157565438785],
         [-78.00016358482164, -7.835116993475067],
         [-78.59455980708898, -7.056517230493411]]);
/***** End of imports. If edited, may not auto-convert in the playground. *****/
/**
 * @título
 * GRÁFICOS COMPARATIVOS ENTRE COLECCIONES
 *
 * @proyecto
 * MapBiomas Perú - Cobertura y uso de suelo
 *
 * @módulo
 * Mapa general
 *
 * @Descripción
 * Compara estadísticas de área por clase entre una colección anterior y la versión seleccionada de
 * clasificación de la Colección 4.
 *
 * @parámetros_de_usuario {Object} param
 * Parámetros de configuración del procesamiento:
 *
 *   - regionId {Number}: Identificador de la región de trabajo.
 *   - previewYears {Array}: Año o años seleccionados para visualizar o analizar.
 *   - classId {Number}: Código de la clase de interés.
 *   - inputVersion {Number}: Versión del producto de entrada.
 *   - previousCollection {String}: 'collection2' 'collection3'.
 *   - chartOptions {Object}: Configuración de gráficos de área por clase.
 *       - enabled {Boolean}: Habilita la visualización del gráfico.
 *       - scaleMeters {Number}: Escala espacial de cálculo, en metros.
 *       - graphLastCol {Boolean}: Para graficar la colección anterior elegida.
 *
 * @notas_adicionales
 * Geometrías importadas sin uso en el procesamiento actual: geometry.
 *
 * @autor
 * Desconocido
 *
 * @actualización
 * Valeria Llactayo - 27/01 - Adaptación del transversal de Urbana al mapa general.
 * Lucy Flores - 03/2026 - Cambio del título del gráfico.
 *
 * @versión
 * Colección 4
 */

/**
 * PARÁMETROS DE USUARIO
 * ------------------------------------------------------------------------------------------------------------------
 */

var param = {
  regionId           : 70508,          // Región de clasificación.
  // Años a visualizar.
  previewYears       : [
    1985,1986,1987,1988,1989,
    1990,1991,1992,1993,1994,
    1995,1996,1997,1998,1999,
    2000,2001,2002,2003,2004,
    2005,2006,2007,2008,2009,
    2010,2011,2012,2013,2014,
    2015,2016,2017,2018,2019,
    2020,2021,2022,2023,2024,
    2025
      ],
  classId            : 21,             // ID de la clase trabajada.
  inputVersion       : 35,             // Versión de entrada.
  previousCollection : 'collection3',  // 'collection2' 'collection3'.
  chartOptions       : {               // Opción para activar gráfico de serie temporal.
    enabled      : true,  // Activa esta opción; usa false para desactivarla.
    scaleMeters  : 30,    // Resolución de cálculo en metros.
    graphLastCol : true   // Para graficar la colección anterior elegida.
  }
};

/*
 * @procesamiento
 * El flujo de procesamiento incluye:
 *
 * 1. Cargar la clasificación de la Colección 4 y la colección anterior seleccionada.
 * 2. Delimitar la región y seleccionar las clases y años de comparación.
 * 3. Calcular el área de las clases para cada año y colección.
 * 4. Organizar los resultados en series comparables.
 * 5. Mostrar los gráficos habilitados para revisar la evolución de las clases.
 */

/**
 * DEPENDENCIAS, RECURSOS E INSUMOS
 * ------------------------------------------------------------------------------------------------------------------
 */
var assetCollection = 'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/GENERAL/classification';
var assetOutput     = 'projects/mapbiomas-peru/assets/LAND-COVER/COLLECTION4/GENERAL/classification-ft';
var assetRegions    = 'projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/VECTOR/per-regiones-clasificacion-mbperu-3';

var palette = require('users/mapbiomasperu/mapbiomas-lulc:collection-4/modules/Col4-palette.js').paletteC4;

// Regiones

var regions = ee.FeatureCollection(assetRegions)
    .filterMetadata('id_regionC', "equals", param.regionId);

/**
 * PREPARACIÓN DE DATOS Y FUNCIONES AUXILIARES
 * ------------------------------------------------------------------------------------------------------------------
 */

// Función que asigna v = 1 para rasterizar la cobertura de la entidad.
var regionRaster = regions.map(function(f){
  return f.set('v',1)
})
                          .reduceToImage(['v'], ee.Reducer.first());

/**
 * CARGA Y PREPARACIÓN DE CLASIFICACIONES
 * ------------------------------------------------------------------------------------------------------------------
 */

// Carga de clasificación

var image;

// Si la versión < 10 → Cargar un recurso individual
if(param.inputVersion < 10){
    var path = assetCollection + '/classif-peru-' + param.regionId + '-' + param.inputVersion;
    image = ee.Image(path);
    print('Clasificación cargada:', path);

  // Si la versión >=10 → Cargar desde "classification-ft"
} else {
    var path = assetOutput + '/filter-peru-' + param.regionId + '-' + param.inputVersion;
    image = ee.Image(path);
    print('Clasificación cargada:', path);
}

print('Imagen cargada:', image);

// Lista de bandas

var years = ee.List.sequence(1985, 2025);
// Función que construye el nombre classification_AAAA como cadena de Earth Engine.
var bandNames = years.map(function(y){
   return ee.String('classification_').cat(ee.Number(y).int().format()); 
});

// Carga de clasificación pasada

var col3Asset = 'projects/mapbiomas-public/assets/peru/'+param.previousCollection+'/mapbiomas_peru_'+param.previousCollection+'_integration_v1';
var class_col3 = ee.Image(col3Asset).updateMask(regionRaster).eq(param.classId).selfMask().multiply(param.classId);

if (param.previousCollection === 'collection3'){
  Map.addLayer(class_col3.select('classification_2024'), {palette: 'blue'}, param.previousCollection + ' 2024');
}
if (param.previousCollection === 'collection2'){
  Map.addLayer(class_col3.select('classification_2022'), {palette: 'blue'}, param.previousCollection+ ' 2022');
}

// Mosaico

var mosaics_coll = ee.ImageCollection("projects/nexgenmap/MapBiomas2/LANDSAT/PANAMAZON/mosaics-2")
                     .merge(ee.ImageCollection("projects/mapbiomas-raisg/MOSAICOS/mosaics-2"))
                     .merge(ee.ImageCollection('projects/mapbiomas-peru/assets/LAND-COVER/MOSAICS/mosaics-2'))
                    .filter(ee.Filter.eq('country', 'PERU'))
                    .select(["blue_median","green_median", "red_median", "nir_median", "swir1_median", "swir2_median"]);
                    
var regionesMOS = ee.Image("projects/mapbiomas-peru/assets/LAND-COVER/AUXILIARY-DATA/RASTER/mb-peru-regiones-mosaico-2");

var mosaics = mosaics_coll
                        .map(
                            // Función que enmascara el mosaico con la región correspondiente a su propiedad
                            // Region_code.
                            function (image) {
                                return image.updateMask(
                                    regionesMOS.eq(ee.Number.parse(image.get('region_code')).toInt16()));
                            }
                        );

// Visualización

// Función que añade al mapa el mosaico y la clasificación del año.
param.previewYears.forEach(function(y){

    var mosaic_year = mosaics.filterMetadata('year', 'equals',y).mosaic().updateMask(regionRaster);

    // Muestra el mosaico en el mapa.
    Map.addLayer(mosaic_year, 
        {
            bands: 'swir1_median,nir_median,red_median',
            gain: '0.08,0.06,0.2',
            gamma: 0.75
        },
        
        'mosaic-' + y
    , false);
    
    var vis = {
      bands: ['classification_' + y],
      min: 0,
      max: 72,
      palette: palette,
      format: 'png'
    };

    Map.addLayer(image.select('classification_' + y),
                 vis,
                 'Clasificación ' + y,
                 false);
});

/**
 * VISUALIZACIÓN, CONTROL DE CALIDAD Y ESTADÍSTICAS
 * ------------------------------------------------------------------------------------------------------------------
 */

Map.addLayer(
  regions.style({color:'red', fillColor:'00000000'}),
  {},
  'Región',
  false
);

// Estadísticas y gráficos

if (param.chartOptions.enabled) {

  var originalClass = image;                             // Clasificación original
  var pixelAreaHa = ee.Image.pixelArea().divide(10000);  // m² → ha

  // Máscara 1 = clase objetivo, 0 = otro
  var maskStack = originalClass.select(bandNames)
                               .eq(param.classId);

  var areaStack = maskStack.multiply(pixelAreaHa)
                           .rename(bandNames);

  // Reducir sobre la región
  var reducerResult = areaStack.reduceRegion({
    reducer: ee.Reducer.sum(),
    geometry: regions.geometry(),      
    scale: param.chartOptions.scaleMeters,
    maxPixels: 1e13
  });

  // Lista de años
  var yearList = ee.List.sequence(1985, 2025);

  // Extraer área por cada año con protección de valores faltantes
  // Función que consulta el área del año y usa cero si falta la banda en el resultado.
  var areasPorAño = yearList.map(function (a) {
    a = ee.Number(a).int();
    var bandName = ee.String('classification_')
                    .cat(a.format());

    return ee.Number(
      ee.Algorithms.If(
        reducerResult.contains(bandName),
        reducerResult.get(bandName),
        0  // <-- alternativa segura
      )
    );
  });

  // Convertir lista a Array correctamente
  var arrayAreas = ee.Array(areasPorAño);

  // Crear gráfico
  var chart = ui.Chart.array.values({
    array: arrayAreas,
    axis: 0,
    xLabels: yearList
  }).setOptions({
    title: 'Serie temporal | Evolución del área: Clase ' + param.classId+'-'+param.regionId,
    legend: { position: 'none' },
    hAxis: {
      title: 'Año',
      viewWindow: { min: 1985, max: 2025 },
      ticks: [1985, 1990, 1995,2000, 2005,2010, 2015,2020, 2025],
      textStyle: { fontSize: 7 }        
    },
    vAxis: {
      title: 'Área (ha)',
      format: 'short'
    },
    lineWidth: 2,
    pointSize: 2
  });

  if(param.chartOptions.graphLastCol){

  var sequences;
  
  if (param.previousCollection === 'collection2'){
    sequences = ee.List.sequence(1985, 2022);
  }
  else if (param.previousCollection === 'collection3'){
     sequences = ee.List.sequence(1985, 2024);
  }
  
  // Función que construye el nombre classification_AAAA como cadena de Earth Engine.
  var bandNamesLC = sequences.map(function(y){
     return ee.String('classification_').cat(ee.Number(y).int().format()); 
  });   
  
  var maskStack = class_col3.select(bandNamesLC)
                               .eq(param.classId);
  var areaStackLastColl = maskStack.multiply(pixelAreaHa)
                                    .rename(bandNamesLC);

    // Reducir sobre la región
    var reducerResultLC = areaStackLastColl.reduceRegion({
      reducer: ee.Reducer.sum(),
      geometry: regions.geometry(),      
      scale: param.chartOptions.scaleMeters,
      maxPixels: 1e13
    }); 
  
  // Lista de años
  var yearListLC = sequences;

  // Extraer área por cada año con protección de valores faltantes
  // Función que consulta el área anual y usa cero si no existe la banda.
  var areasPorAñoLC = yearListLC.map(function (a) {
    a = ee.Number(a).int();
    var bandNameLC = ee.String('classification_')
                    .cat(a.format());

    return ee.Number(
      ee.Algorithms.If(
        reducerResultLC.contains(bandNameLC),
        reducerResultLC.get(bandNameLC),
        0  // <-- alternativa segura
      )
    );
  });

  // Convertir lista a Array correctamente
  var arrayAreasLC = ee.Array(areasPorAñoLC);

  // Crear gráfico
  var chartLC = ui.Chart.array.values({
    array: arrayAreasLC,
    axis: 0,
    xLabels: yearListLC
  }).setOptions({
    title: 'Serie temporal | Evolución del área: '+param.previousCollection+'- Clase ' + param.classId+'-'+param.regionId,
    legend: { position: 'none' },
    hAxis: {
      title: 'Año',
      viewWindow: { min: 1985, max: 2024 },
      ticks: [1985, 1990, 1995,2000, 2005,2010, 2015,2020, 2024],
      textStyle: { fontSize: 7 }        
    },
    vAxis: {
      title: 'Área (ha)',
      format: 'short'
    },
    lineWidth: 2,
    pointSize: 2
  });

  print('GRÁFICO DE TENDENCIA COL ANTERIOR:', chartLC);
  }
  
  print('GRÁFICO DE TENDENCIA COL 4:', chart);

}

